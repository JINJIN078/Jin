
import React, { useState, useRef } from 'react';
import { X, Upload, Music, Video, CheckCircle2, ShieldCheck, AlertCircle, HardDrive } from 'lucide-react';
import { Track } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (track: Track, file: File) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const [step, setStep] = useState<'form' | 'loading' | 'success'>('form');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    genre: 'Personal'
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!formData.title) {
        setFormData(prev => ({ ...prev, title: file.name.split('.').slice(0, -1).join('.') }));
      }
      setError('');
    }
  };

  const getMediaDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const isVideo = file.type.startsWith('video');
      const element = document.createElement(isVideo ? 'video' : 'audio');
      element.preload = 'metadata';
      element.onloadedmetadata = () => {
        window.URL.revokeObjectURL(element.src);
        resolve(formatDuration(element.duration));
      };
      element.onerror = () => resolve("00:00");
      element.src = URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Vui lòng chọn tệp media thực tế.');
      return;
    }
    
    setStep('loading');
    
    const isVideo = selectedFile.type.startsWith('video');
    const actualDuration = await getMediaDuration(selectedFile);
    const objectUrl = URL.createObjectURL(selectedFile);

    setTimeout(() => {
      const trackId = 'jin_' + Math.random().toString(36).substr(2, 9);
      const newTrack: Track = {
        id: trackId,
        title: formData.title || selectedFile.name,
        artist: formData.artist || "Cá nhân",
        duration: actualDuration,
        coverUrl: isVideo 
          ? `https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=800&auto=format&fit=crop`
          : `https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop`,
        audioUrl: isVideo ? "" : objectUrl,
        videoUrl: isVideo ? objectUrl : undefined,
        genre: formData.genre,
        type: isVideo ? 'video' : 'audio',
        fileBlob: selectedFile
      };
      
      onUpload(newTrack, selectedFile);
      setStep('success');
    }, isVideo ? 2000 : 1000);
  };

  const resetAndClose = () => {
    setStep('form');
    setFormData({ title: '', artist: '', genre: 'Personal' });
    setSelectedFile(null);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-[0_0_80px_rgba(220,38,38,0.2)]">
        <div className="p-6 border-b border-zinc-900 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <HardDrive size={18} className="text-red-600" />
            <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400">Hệ thống nạp Media</h2>
          </div>
          <button onClick={resetAndClose} className="p-2 hover:bg-zinc-900 rounded-full transition-colors text-zinc-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-2">Tên hiển thị</label>
                  <input 
                    type="text" 
                    required
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-1 focus:ring-red-600/50 transition-all text-white"
                  />
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative bg-black rounded-3xl p-12 border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-4 group
                    ${selectedFile ? 'border-green-500/30 bg-green-500/5' : 'border-zinc-800 hover:border-red-600/30'}
                  `}
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="audio/*,video/*" className="hidden" />
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all
                    ${selectedFile ? 'bg-green-500/20 text-green-500' : 'bg-zinc-900 text-zinc-600 group-hover:text-red-600 group-hover:scale-110'}
                  `}>
                    {selectedFile?.type.startsWith('video') ? <Video size={36} /> : selectedFile ? <Music size={36} /> : <Upload size={36} />}
                  </div>
                  <div className="text-center">
                    <p className="font-black uppercase tracking-tighter text-sm truncate max-w-[250px]">
                      {selectedFile ? selectedFile.name : 'Chọn File Media'}
                    </p>
                    <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-widest font-bold">
                      Gốc 100% - Không nén
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-500 text-xs bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-5 rounded-2xl shadow-2xl shadow-red-600/20 transition-all active:scale-95 uppercase tracking-widest text-xs flex items-center justify-center gap-3">
                <ShieldCheck size={20} /> Xử lý & Nạp Thư viện
              </button>
            </form>
          )}

          {step === 'loading' && (
            <div className="flex flex-col items-center justify-center py-16 space-y-8">
              <div className="relative">
                 <div className="w-24 h-24 border-[4px] border-zinc-900 border-t-red-600 rounded-full animate-spin" />
                 <div className="absolute inset-0 flex items-center justify-center text-red-600">
                   <ShieldCheck size={32} className="animate-pulse" />
                 </div>
              </div>
              <p className="text-zinc-500 text-[10px] uppercase tracking-widest animate-pulse font-black">Đang đồng bộ hóa dữ liệu gốc...</p>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-6 space-y-8 animate-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-green-500 text-black rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter text-center">Hoàn tất nạp Media!</h3>
              <button onClick={resetAndClose} className="w-full py-5 bg-white text-black font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-zinc-200 transition-all">
                Vào nghe ngay
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
