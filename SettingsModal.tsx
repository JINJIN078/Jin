
import React, { useState, useEffect } from 'react';
import { X, Shield, User, Monitor, Volume2, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { User as UserType, UserSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType | null;
  isAdmin: boolean;
  settings: UserSettings;
  onSettingsChange: (newSettings: UserSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, user, isAdmin, settings, onSettingsChange }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'media'>('profile');
  const [passwordForm, setPasswordForm] = useState({ old: '', new: '', confirm: '' });
  const [passStatus, setPassStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  if (!isOpen) return null;

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({ ...settings, volume: parseInt(e.target.value) });
  };

  const handleQualityChange = (val: 'hd' | 'sd' | 'low') => {
    onSettingsChange({ ...settings, imageQuality: val });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
      setPassStatus({ type: 'error', msg: 'Mật khẩu xác nhận không khớp!' });
      return;
    }
    if (passwordForm.new.length < 6) {
      setPassStatus({ type: 'error', msg: 'Mật khẩu phải ít nhất 6 ký tự.' });
      return;
    }
    
    // Giả lập lưu mật khẩu vào localStorage cho User này
    const userPasswords = JSON.parse(localStorage.getItem('jin_user_passwords') || '{}');
    userPasswords[user?.email || 'guest'] = passwordForm.new;
    localStorage.setItem('jin_user_passwords', JSON.stringify(userPasswords));

    setPassStatus({ type: 'success', msg: 'Đổi mật khẩu thành công!' });
    setPasswordForm({ old: '', new: '', confirm: '' });
    setTimeout(() => setPassStatus(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300">
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] flex flex-col md:flex-row h-[85vh] md:h-[600px]">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-zinc-900/30 p-6 border-r border-zinc-800 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible shrink-0">
          <h2 className="text-xl font-black mb-6 uppercase tracking-tighter hidden md:block">Trung tâm Cài đặt</h2>
          <SettingsTab icon={<User size={18}/>} label="Hồ sơ" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
          <SettingsTab icon={<Volume2 size={18}/>} label="Âm thanh & Ảnh" active={activeTab === 'media'} onClick={() => setActiveTab('media')} />
          <SettingsTab icon={<Lock size={18}/>} label="Bảo mật" active={activeTab === 'security'} onClick={() => setActiveTab('security')} />
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-white transition-colors z-10">
            <X size={24} />
          </button>

          <div className="flex-1 overflow-y-auto p-8 space-y-10">
            {activeTab === 'profile' && (
              <section className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="flex items-center gap-6">
                  <div className="relative group">
                    <img src={user?.avatar} className="w-24 h-24 rounded-full border-4 border-zinc-800" alt="avatar" />
                    <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      <span className="text-[10px] font-black uppercase">Đổi ảnh</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tighter uppercase">{user?.name}</h3>
                    <p className="text-zinc-500 text-sm">{user?.email}</p>
                    <span className={`inline-block mt-2 text-[9px] font-black px-2 py-0.5 rounded border ${isAdmin ? 'border-red-600 text-red-600' : 'border-zinc-700 text-zinc-500'} uppercase tracking-widest`}>
                      {isAdmin ? 'Quản trị viên hệ thống' : 'Thành viên chính thức'}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Tên người dùng</label>
                    <input type="text" defaultValue={user?.name} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-red-600" />
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'media' && (
              <section className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Volume2 size={14} className="text-red-600" /> Cấu hình Âm thanh
                  </h4>
                  <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold uppercase tracking-tighter">Âm lượng hệ thống</span>
                      <span className="text-red-500 font-black">{settings.volume}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={settings.volume} 
                      onChange={handleVolumeChange}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Monitor size={14} className="text-red-600" /> Chất lượng hiển thị
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    {(['low', 'sd', 'hd'] as const).map((q) => (
                      <button 
                        key={q}
                        onClick={() => handleQualityChange(q)}
                        className={`py-4 rounded-2xl border font-black text-[10px] uppercase tracking-widest transition-all
                          ${settings.imageQuality === q ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-900/20' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}
                        `}
                      >
                        {q === 'hd' ? 'Chất lượng cao' : q === 'sd' ? 'Tiêu chuẩn' : 'Tiết kiệm'}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'security' && (
              <section className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Shield size={14} className="text-red-600" /> Đổi mật khẩu
                  </h4>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <input 
                      type="password" 
                      placeholder="Mật khẩu cũ" 
                      required
                      value={passwordForm.old}
                      onChange={e => setPasswordForm({...passwordForm, old: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-red-600 outline-none" 
                    />
                    <input 
                      type="password" 
                      placeholder="Mật khẩu mới" 
                      required
                      value={passwordForm.new}
                      onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-red-600 outline-none" 
                    />
                    <input 
                      type="password" 
                      placeholder="Xác nhận mật khẩu mới" 
                      required
                      value={passwordForm.confirm}
                      onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-red-600 outline-none" 
                    />
                    
                    {passStatus && (
                      <div className={`flex items-center gap-2 text-xs p-3 rounded-xl border ${passStatus.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                        {passStatus.type === 'success' ? <CheckCircle2 size={14}/> : <AlertCircle size={14}/>}
                        {passStatus.msg}
                      </div>
                    )}

                    <button type="submit" className="w-full bg-white text-black font-black py-4 rounded-xl uppercase tracking-widest text-[10px] hover:bg-zinc-200 transition-all">
                      Cập nhật bảo mật
                    </button>
                  </form>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SettingsTab: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs uppercase tracking-widest shrink-0
      ${active ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-zinc-500 hover:text-white hover:bg-zinc-900'}
    `}
  >
    {icon}
    <span className="hidden md:inline">{label}</span>
  </button>
);

export default SettingsModal;
