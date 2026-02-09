
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, RotateCw, Volume2, Maximize2, Minimize2 } from 'lucide-react';
import { Track, UserSettings } from '../types';

interface MusicPlayerProps {
  currentTrack: Track | null;
  onNext: () => void;
  onPrev: () => void;
  globalSettings: UserSettings;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ currentTrack, onNext, onPrev, globalSettings }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTimeDisplay, setCurrentTimeDisplay] = useState("00:00");
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const SKIP_TIME = 10; // Số giây tua mỗi lần

  // Đồng bộ âm lượng từ Settings
  useEffect(() => {
    const media = currentTrack?.type === 'video' ? videoRef.current : audioRef.current;
    if (media) {
      media.volume = globalSettings.volume / 100;
    }
  }, [globalSettings.volume, currentTrack]);

  useEffect(() => {
    if (currentTrack) {
      setIsPlaying(true);
      setIsCinemaMode(currentTrack.type === 'video');
    }
  }, [currentTrack]);

  const togglePlay = () => {
    const media = currentTrack?.type === 'video' ? videoRef.current : audioRef.current;
    if (!media) return;
    isPlaying ? media.pause() : media.play();
    setIsPlaying(!isPlaying);
  };

  const skipForward = () => {
    const media = currentTrack?.type === 'video' ? videoRef.current : audioRef.current;
    if (media) {
      media.currentTime = Math.min(media.duration, media.currentTime + SKIP_TIME);
    }
  };

  const skipBackward = () => {
    const media = currentTrack?.type === 'video' ? videoRef.current : audioRef.current;
    if (media) {
      media.currentTime = Math.max(0, media.currentTime - SKIP_TIME);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTimeUpdate = (e: any) => {
    const { currentTime, duration } = e.target;
    if (duration) {
      setProgress((currentTime / duration) * 100);
      setCurrentTimeDisplay(formatTime(currentTime));
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const media = currentTrack?.type === 'video' ? videoRef.current : audioRef.current;
    if (media) {
      media.currentTime = (parseFloat(e.target.value) / 100) * media.duration;
      setProgress(parseFloat(e.target.value));
    }
  };

  if (!currentTrack) return null;

  return (
    <>
      {isCinemaMode && currentTrack.type === 'video' && (
        <div className="fixed inset-0 z-[1000] bg-black/98 flex flex-col items-center justify-center animate-in fade-in duration-500">
          <button onClick={() => setIsCinemaMode(false)} className="absolute top-8 right-8 p-3 bg-zinc-900 rounded-full hover:bg-zinc-800 transition-colors">
            <Minimize2 size={24}/>
          </button>
          <div className="w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden border border-zinc-800 shadow-[0_0_100px_rgba(220,38,38,0.15)] relative">
            <video 
              ref={videoRef}
              src={currentTrack.videoUrl || currentTrack.audioUrl}
              className="w-full h-full object-contain"
              autoPlay={isPlaying}
              onTimeUpdate={handleTimeUpdate}
              onClick={togglePlay}
            />
          </div>
          <div className="mt-8 text-center space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-widest">{currentTrack.title}</h2>
            <p className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">{currentTrack.artist}</p>
            
            {/* Desktop Controls in Cinema Mode */}
            <div className="flex items-center justify-center gap-8 mt-6">
              <button onClick={skipBackward} className="text-zinc-500 hover:text-white transition-all active:scale-90" title="Lùi 10s">
                <RotateCcw size={28} />
              </button>
              <button onClick={togglePlay} className="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl shadow-red-900/20">
                {isPlaying ? <Pause size={32} fill="currentColor"/> : <Play size={32} fill="currentColor" className="ml-1" />}
              </button>
              <button onClick={skipForward} className="text-zinc-500 hover:text-white transition-all active:scale-90" title="Tiến 10s">
                <RotateCw size={28} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`fixed bottom-0 left-0 right-0 h-24 bg-black/95 backdrop-blur-3xl border-t border-zinc-900 px-6 flex items-center justify-between z-[100] transition-transform duration-500 ${isCinemaMode ? 'translate-y-full' : 'translate-y-0'}`}>
        <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onEnded={onNext} autoPlay={isPlaying} />
        
        <div className="flex items-center gap-4 w-1/4 min-w-0">
          <img src={currentTrack.coverUrl} className="w-14 h-14 rounded-lg shadow-xl shrink-0 object-cover border border-zinc-800" alt="cover" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-black text-white truncate uppercase tracking-tighter">{currentTrack.title}</span>
            <span className="text-[10px] text-zinc-500 font-bold uppercase truncate">{currentTrack.artist}</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 flex-1 max-w-2xl px-8">
          <div className="flex items-center gap-6 md:gap-8">
            <button onClick={onPrev} className="text-zinc-500 hover:text-white transition-colors active:scale-90"><SkipBack size={20} fill="currentColor"/></button>
            
            <button onClick={skipBackward} className="text-zinc-500 hover:text-white transition-colors active:scale-90" title="Lùi 10s">
              <RotateCcw size={20} />
            </button>
            
            <button onClick={togglePlay} className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg">
              {isPlaying ? <Pause size={24} fill="currentColor"/> : <Play size={24} className="ml-1" fill="currentColor"/>}
            </button>
            
            <button onClick={skipForward} className="text-zinc-500 hover:text-white transition-colors active:scale-90" title="Tiến 10s">
              <RotateCw size={20} />
            </button>

            <button onClick={onNext} className="text-zinc-500 hover:text-white transition-colors active:scale-90"><SkipForward size={20} fill="currentColor"/></button>
          </div>
          
          <div className="w-full flex items-center gap-3 group">
            <span className="text-[10px] font-mono text-zinc-500 w-10 text-right">{currentTimeDisplay}</span>
            <input 
              type="range" 
              value={progress} 
              onChange={handleProgressChange} 
              className="flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600 hover:accent-red-500 transition-all" 
            />
            <span className="text-[10px] font-mono text-zinc-500 w-10">{currentTrack.duration}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-6 w-1/4">
           <div className="hidden lg:flex items-center gap-3 text-zinc-500">
             <Volume2 size={18} />
             <div className="w-20 h-1 bg-zinc-800 rounded-full relative overflow-hidden">
                <div className="absolute left-0 top-0 h-full bg-red-600" style={{ width: `${globalSettings.volume}%` }} />
             </div>
             <span className="text-[10px] font-black w-6 text-zinc-400">{globalSettings.volume}%</span>
           </div>
           {currentTrack.type === 'video' && (
             <button onClick={() => setIsCinemaMode(true)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors">
               <Maximize2 size={20}/>
             </button>
           )}
        </div>
      </div>
    </>
  );
};

export default MusicPlayer;
