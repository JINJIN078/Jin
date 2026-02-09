
import React from 'react';
import { Play, Video, Trash2 } from 'lucide-react';
import { Track } from '../types';

interface TrackCardProps {
  track: Track;
  isCurrent: boolean;
  onPlay: (track: Track) => void;
  quality: 'hd' | 'sd' | 'low';
  isAdmin?: boolean;
  onDelete?: (id: string, e: React.MouseEvent) => void;
}

const TrackCard: React.FC<TrackCardProps> = ({ track, isCurrent, onPlay, quality, isAdmin, onDelete }) => {
  // Tối ưu URL ảnh dựa trên chất lượng
  const optimizedUrl = track.coverUrl.includes('unsplash.com') 
    ? `${track.coverUrl}&w=${quality === 'hd' ? 800 : quality === 'sd' ? 400 : 200}&q=${quality === 'hd' ? 80 : 60}`
    : track.coverUrl;

  return (
    <div 
      className={`group relative p-3 rounded-[2rem] transition-all duration-500 hover:bg-zinc-900/50 cursor-pointer ${isCurrent ? 'bg-zinc-900 border border-red-600/30 ring-4 ring-red-600/5' : 'bg-transparent border border-transparent'}`}
      onClick={() => onPlay(track)}
    >
      <div className="relative aspect-square mb-4 overflow-hidden rounded-[1.5rem] shadow-2xl bg-zinc-900">
        <img 
          src={optimizedUrl} 
          alt={track.title} 
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${quality === 'low' ? 'blur-[1px]' : ''}`} 
          loading="lazy"
        />
        
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {track.type === 'video' ? (
            <div className="bg-red-600 text-[8px] font-black px-2 py-1 rounded-lg uppercase tracking-[0.1em] flex items-center gap-1 shadow-lg">
              <Video size={10} /> Video
            </div>
          ) : (
            <div className="bg-black/60 backdrop-blur-md text-[8px] font-black px-2 py-1 rounded-lg uppercase tracking-[0.1em]">Audio</div>
          )}
        </div>

        {/* Nút xóa dành cho Admin */}
        {isAdmin && onDelete && (
          <button 
            onClick={(e) => onDelete(track.id, e)}
            className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-red-600 text-white rounded-xl backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all z-20 hover:scale-110 active:scale-90"
            title="Xóa Media"
          >
            <Trash2 size={14} />
          </button>
        )}

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white shadow-xl scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play size={24} fill="currentColor" className="ml-1" />
          </div>
        </div>
      </div>

      <div className="px-1">
        <h3 className="text-[13px] font-black text-white truncate uppercase tracking-tighter group-hover:text-red-500 transition-colors">{track.title}</h3>
        <div className="flex justify-between items-center mt-1">
          <p className="text-[10px] text-zinc-500 font-bold truncate uppercase max-w-[70%]">{track.artist}</p>
          <span className="text-[9px] font-mono text-zinc-600">{track.duration}</span>
        </div>
      </div>
    </div>
  );
};

export default TrackCard;
