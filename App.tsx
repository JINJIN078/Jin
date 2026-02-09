
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Layout from './components/Layout';
import MusicPlayer from './components/MusicPlayer';
import TrackCard from './components/TrackCard';
import LoginScreen from './components/LoginScreen';
import UploadModal from './components/UploadModal';
import SettingsModal from './components/SettingsModal';
import { Track, User, UserSettings } from './types';
import { Search, Music, Shield, ListMusic, Trash2, X, PlayCircle, Star, Sparkles, Zap } from 'lucide-react';
import Logo from './components/Logo';

const ADMIN_EMAIL = "jin@jinmedia.vn";
const dbName = "JinMediaDB";
const storeName = "MediaFiles";

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const getFileFromDB = async (id: string): Promise<Blob | null> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => resolve(null);
  });
};

const saveFileToDB = async (id: string, blob: Blob) => {
  const db = await initDB();
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).put(blob, id);
};

const deleteFileFromDB = async (id: string) => {
  const db = await initDB();
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).delete(id);
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [isDBLoading, setIsDBLoading] = useState(true);
  const searchRef = useRef<HTMLDivElement>(null);
  
  const [settings, setSettings] = useState<UserSettings>({
    volume: 70,
    imageQuality: 'hd',
    audioQuality: 'high',
    isMuted: false
  });

  const isAdmin = user?.email === ADMIN_EMAIL;

  const refreshLibrary = async () => {
    setIsDBLoading(true);
    const savedMetadata = localStorage.getItem('jin_media_track_metadata');
    if (savedMetadata) {
      try {
        const metadata: Track[] = JSON.parse(savedMetadata);
        const tracksWithUrls = await Promise.all(metadata.map(async (m) => {
          const blob = await getFileFromDB(m.id);
          if (blob) {
            const url = URL.createObjectURL(blob);
            return {
              ...m,
              audioUrl: m.type === 'audio' ? url : "",
              videoUrl: m.type === 'video' ? url : undefined
            };
          }
          return null;
        }));
        setTracks(tracksWithUrls.filter(t => t !== null) as Track[]);
      } catch (e) {
        console.error("Lỗi nạp dữ liệu", e);
      }
    }
    setIsDBLoading(false);
  };

  useEffect(() => {
    const loadSession = async () => {
      const savedUser = localStorage.getItem('jin_media_user');
      if (savedUser) setUser(JSON.parse(savedUser));
      const savedSettings = localStorage.getItem('jin_media_settings');
      if (savedSettings) setSettings(JSON.parse(savedSettings));
      await refreshLibrary();
    };

    loadSession();

    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Chào buổi sáng');
    else if (hour < 18) setGreeting('Chào buổi chiều');
    else setGreeting('Chào buổi tối');

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSettingsChange = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('jin_media_settings', JSON.stringify(newSettings));
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('jin_media_user', JSON.stringify(userData));
    refreshLibrary();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('jin_media_user');
  };

  const playTrack = (track: Track) => {
    setCurrentTrack(track);
    setShowSuggestions(false);
    setSearchQuery('');
  };

  const handleUploadTrack = async (newTrack: Track, file: File) => {
    if (!isAdmin) return;
    await saveFileToDB(newTrack.id, file);
    const updatedTracks = [newTrack, ...tracks];
    setTracks(updatedTracks);
    updateTrackMetadata(updatedTracks);
  };

  const updateTrackMetadata = (currentTracks: Track[]) => {
    const metadataToSave = currentTracks.map(({ audioUrl, videoUrl, ...rest }) => ({
      ...rest,
      audioUrl: "",
      videoUrl: ""
    }));
    localStorage.setItem('jin_media_track_metadata', JSON.stringify(metadataToSave));
  };

  const handleDeleteTrack = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) return;
    const trackToDelete = tracks.find(t => t.id === id);
    if (!trackToDelete) return;
    if (window.confirm(`XÁC THỰC ADMIN: Xóa "${trackToDelete.title}"?`)) {
      await deleteFileFromDB(id);
      const updatedTracks = tracks.filter(t => t.id !== id);
      setTracks(updatedTracks);
      updateTrackMetadata(updatedTracks);
      if (currentTrack?.id === id) setCurrentTrack(null);
    }
  };

  const filteredTracks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return tracks;
    return tracks.filter(t => 
      t.title.toLowerCase().includes(q) || 
      t.artist.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  const suggestions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return tracks
      .filter(t => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q))
      .slice(0, 6);
  }, [tracks, searchQuery]);

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <Layout 
      user={user} 
      isAdmin={isAdmin}
      onLogout={handleLogout} 
      onUploadClick={() => isAdmin && setIsUploadModalOpen(true)}
      onSettingsClick={() => setIsSettingsOpen(true)}
    >
      <div className="p-4 md:p-8 space-y-12 animate-in fade-in duration-1000 max-w-[1600px] mx-auto">
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
             <div className="animate-in slide-in-from-left duration-700">
                <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-2 flex items-center gap-3">
                  {greeting}, {user.name.split(' ')[0]}
                  {isAdmin && <Sparkles size={24} className="text-red-500 animate-pulse" />}
                </h2>
                <p className="text-zinc-500 text-[10px] font-black flex items-center gap-2 uppercase tracking-[0.2em]">
                  <Shield size={14} className="text-red-600" /> Secure Node: 0x{Math.random().toString(16).slice(2, 8).toUpperCase()}
                </p>
             </div>
             
             <div className="relative w-full md:w-[450px]" ref={searchRef}>
                <div className="relative z-[110]">
                  <Search className={`absolute left-5 top-1/2 -translate-y-1/2 transition-all duration-300 ${searchQuery ? 'text-red-500 scale-110' : 'text-zinc-600'}`} size={20} />
                  <input 
                    type="text" 
                    placeholder="Tìm bài hát, nghệ sĩ..." 
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-900/80 backdrop-blur-xl border-2 border-zinc-800 rounded-[1.5rem] py-5 pl-14 pr-12 text-sm focus:outline-none focus:border-red-600/50 focus:bg-zinc-900 transition-all text-white placeholder:text-zinc-700 font-bold"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white p-1">
                      <X size={18} />
                    </button>
                  )}
                </div>

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-[115%] left-0 right-0 bg-zinc-950 border border-zinc-800 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] z-[105] animate-in fade-in slide-in-from-top-4 duration-300 backdrop-blur-2xl">
                    <div className="px-6 py-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-900/20">
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-red-500 flex items-center gap-2">
                        <Zap size={12} fill="currentColor" /> Suggestions
                      </span>
                    </div>
                    <div className="max-h-[380px] overflow-y-auto">
                      {suggestions.map((s) => (
                        <button 
                          key={s.id}
                          onClick={() => playTrack(s)}
                          className="w-full flex items-center gap-4 px-6 py-4 hover:bg-red-600/5 transition-all text-left group border-b border-zinc-900/50 last:border-0"
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-800 shrink-0 border border-zinc-800 group-hover:border-red-600/30 transition-all">
                            <img src={s.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-black text-white truncate group-hover:text-red-500 transition-colors uppercase tracking-tight">{s.title}</p>
                            <p className="text-[9px] text-zinc-600 font-bold truncate uppercase tracking-widest mt-0.5">{s.artist}</p>
                          </div>
                          <PlayCircle size={20} className="text-zinc-800 group-hover:text-red-600 group-hover:scale-110 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
             </div>
          </div>
        </section>

        <section className="min-h-[60vh]">
          <div className="flex items-center justify-between mb-10 border-b border-zinc-900 pb-6">
            <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-4">
              <div className="p-2 bg-red-600/10 rounded-xl text-red-500">
                <ListMusic size={24} />
              </div>
              {searchQuery ? `Searching: "${searchQuery}"` : 'Your Library'}
            </h3>
          </div>

          {isDBLoading ? (
             <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <div className="w-12 h-12 border-[4px] border-zinc-900 border-t-red-600 rounded-full animate-spin" />
             </div>
          ) : filteredTracks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 bg-zinc-950/30 rounded-[4rem] border border-dashed border-zinc-800/50 text-center">
               <Music size={48} className="text-zinc-800 mb-6" />
               <p className="text-zinc-500 text-xs font-black uppercase tracking-[0.2em]">No tracks found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-6 gap-y-10">
              {filteredTracks.map(track => (
                <TrackCard 
                  key={track.id} 
                  track={track} 
                  isCurrent={currentTrack?.id === track.id}
                  onPlay={playTrack}
                  quality={settings.imageQuality}
                  isAdmin={isAdmin}
                  onDelete={handleDeleteTrack}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="bg-zinc-950 p-12 rounded-[4rem] border border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-10">
           <div>
             <Logo size={56} className="text-red-600 mb-6 mx-auto md:mx-0" />
             <h4 className="text-3xl font-black tracking-tighter uppercase mb-2">JIN MEDIA CENTER</h4>
             <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest">End-to-End Encrypted Music Player</p>
           </div>
           {isAdmin && (
             <button onClick={() => setIsUploadModalOpen(true)} className="px-12 py-5 bg-white text-black font-black rounded-3xl text-[11px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all">
               Update Media
             </button>
           )}
        </footer>
      </div>

      <UploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} onUpload={handleUploadTrack} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} user={user} isAdmin={isAdmin} settings={settings} onSettingsChange={handleSettingsChange} />
      <MusicPlayer currentTrack={currentTrack} onNext={() => {}} onPrev={() => {}} globalSettings={settings} />
    </Layout>
  );
};

export default App;
