
import React from 'react';
import { Home, Search, Library, PlusSquare, Heart, Mic2, LogOut, Upload, Shield, ChevronLeft, Settings, User as UserIcon } from 'lucide-react';
import { APP_NAME } from '../constants';
import { User } from '../types';
import Logo from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  isAdmin: boolean;
  onLogout: () => void;
  onUploadClick: () => void;
  onSettingsClick: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, isAdmin, onLogout, onUploadClick, onSettingsClick }) => {
  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-950 flex flex-col border-r border-zinc-800 hidden md:flex">
        <div className="p-6 flex items-center gap-3">
          <Logo size={32} className="text-white" />
          <h1 className="text-lg font-black tracking-tighter text-white uppercase leading-none">
            {APP_NAME}
          </h1>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-4">
          <div className="space-y-1">
            <NavItem icon={<Home size={22} />} label="Trang chủ" active />
            <NavItem icon={<Search size={22} />} label="Tìm kiếm" />
            <NavItem icon={<Library size={22} />} label="Thư viện" />
          </div>

          <div className="pt-4 space-y-1">
            {isAdmin && (
              <button 
                onClick={onUploadClick}
                className="w-full flex items-center gap-4 px-3 py-2.5 rounded-md transition-all duration-200 text-zinc-400 hover:text-red-400 hover:bg-zinc-900 font-semibold text-sm"
              >
                <Upload size={22} />
                Tải nhạc lên
              </button>
            )}
            <NavItem icon={<PlusSquare size={22} />} label="Tạo Playlist" />
            <NavItem icon={<Heart size={22} />} label="Bài hát yêu thích" />
            <NavItem icon={<Mic2 size={22} />} label="Nghệ sĩ" />
          </div>
        </nav>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950/50">
          {user && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img src={user.avatar} alt={user.name} className={`w-10 h-10 rounded-full border-2 ${isAdmin ? 'border-red-600 shadow-[0_0_10px_rgba(220,38,38,0.3)]' : 'border-zinc-700'}`} />
                    <div className="absolute -bottom-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-zinc-950"></div>
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-black truncate w-24 text-white uppercase tracking-tighter">{user.name}</span>
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${isAdmin ? 'text-red-500' : 'text-zinc-500'}`}>
                      {isAdmin ? 'QUẢN TRỊ' : 'Thành viên'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <button 
                    onClick={onSettingsClick} 
                    className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                    title="Cài đặt tài khoản"
                  >
                    <Settings size={18} />
                  </button>
                </div>
              </div>
              
              <button 
                onClick={onLogout} 
                className="w-full flex items-center justify-center gap-2 py-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/5 border border-zinc-800 hover:border-red-500/20 rounded-xl transition-all text-xs font-bold uppercase tracking-widest"
              >
                <LogOut size={14} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-y-auto bg-gradient-to-b from-zinc-900 to-black">
        {/* Universal Header with Back Button */}
        <header className="p-4 md:p-6 flex items-center justify-between sticky top-0 z-50 bg-black/40 backdrop-blur-xl border-b border-white/5">
           <div className="flex items-center gap-4">
             <button 
               onClick={handleBack}
               className="p-2 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-full transition-all active:scale-90"
               title="Quay lại"
             >
               <ChevronLeft size={24} />
             </button>
             <div className="md:hidden flex items-center gap-2">
               <Logo size={24} className="text-red-600" />
               <span className="font-black text-lg uppercase tracking-tighter">{APP_NAME}</span>
             </div>
           </div>

           <div className="flex items-center gap-3">
             {isAdmin && (
               <button 
                 onClick={onUploadClick} 
                 className="hidden sm:flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-red-900/20 active:scale-95"
               >
                 <Upload size={14} />
                 Nạp Media
               </button>
             )}
             <div className="md:hidden flex items-center gap-2">
                <button onClick={onSettingsClick} className="p-2 text-zinc-400">
                  <Settings size={20} />
                </button>
                {user && <img src={user.avatar} className={`w-8 h-8 rounded-full border ${isAdmin ? 'border-red-600' : 'border-zinc-700'}`} alt="avatar" />}
             </div>
           </div>
        </header>

        <div className="flex-1 pb-32">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean }> = ({ icon, label, active }) => (
  <a href="#" className={`flex items-center gap-4 px-3 py-2.5 rounded-md transition-all duration-200 group ${active ? 'bg-zinc-800 text-white shadow-inner' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}>
    <span className={`${active ? 'text-red-500' : 'group-hover:text-red-400'}`}>{icon}</span>
    <span className="text-sm font-semibold">{label}</span>
  </a>
);

export default Layout;
