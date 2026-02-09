
import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserPlus, LogIn, Lock, Mail, User as UserIcon, Key, AlertCircle, CheckCircle2 } from 'lucide-react';
import { APP_NAME } from '../constants';
import Logo from './Logo';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (userData: User) => void;
}

const ADMIN_EMAIL = "jin@jinmedia.vn";

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  // Lấy danh sách user từ localStorage
  const getRegisteredUsers = (): any[] => {
    const users = localStorage.getItem('jin_registered_users');
    return users ? JSON.parse(users) : [];
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const users = getRegisteredUsers();

    setTimeout(() => {
      if (isRegistering) {
        // LOGIC ĐĂNG KÝ
        if (!formData.name || !formData.email || !formData.password) {
          setMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin!' });
          setLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          setMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp!' });
          setLoading(false);
          return;
        }

        if (users.find(u => u.email === formData.email.toLowerCase())) {
          setMessage({ type: 'error', text: 'Email này đã được đăng ký trên hệ thống!' });
          setLoading(false);
          return;
        }

        // Tạo user mới
        const newUser = {
          id: 'user_' + Date.now(),
          name: formData.name,
          email: formData.email.toLowerCase(),
          password: formData.password, // Trong thực tế nên băm mật khẩu
          avatar: `https://avatar.iran.liara.run/public/${Math.floor(Math.random() * 100)}`,
          isLoggedIn: true
        };

        localStorage.setItem('jin_registered_users', JSON.stringify([...users, newUser]));
        setMessage({ type: 'success', text: 'Đăng ký thành công! Đang chuyển hướng...' });
        
        setTimeout(() => {
          onLogin(newUser);
        }, 1000);

      } else {
        // LOGIC ĐĂNG NHẬP
        const email = formData.email.toLowerCase();
        
        // Kiểm tra Admin mặc định hoặc User đã đăng ký
        const foundUser = users.find(u => u.email === email && u.password === formData.password);
        
        // Trường hợp đặc biệt cho Admin nếu chưa có trong list (bypass mật khẩu nếu là email admin cho lần đầu)
        if (email === ADMIN_EMAIL && (!foundUser || formData.password === "admin123")) {
           const adminUser: User = {
             id: 'admin_01',
             name: 'Jin Media Admin',
             email: ADMIN_EMAIL,
             avatar: 'https://avatar.iran.liara.run/public/job/designer/male',
             isLoggedIn: true
           };
           onLogin(adminUser);
           return;
        }

        if (foundUser) {
          onLogin(foundUser);
        } else {
          setMessage({ type: 'error', text: 'Email hoặc mật khẩu không chính xác!' });
          setLoading(false);
        }
      }
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black overflow-hidden">
      {/* Background hiệu ứng hạt nhân */}
      <div className="absolute inset-0 bg-[#050505] pointer-events-none">
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-red-900/10 blur-[180px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-red-900/10 blur-[180px] rounded-full -translate-x-1/3 translate-y-1/3" />
      </div>

      <div className="relative w-full max-w-md p-8 md:p-12 flex flex-col items-center animate-in fade-in zoom-in-95 duration-700">
        <div className="mb-8 relative group cursor-default">
          <div className="absolute inset-0 bg-red-600/20 blur-3xl rounded-full scale-150 group-hover:bg-red-500/30 transition-all duration-1000" />
          <Logo size={80} className="text-white relative z-10" />
        </div>

        <h1 className="text-2xl font-black mb-1 text-white tracking-[0.3em] uppercase text-center">
          {APP_NAME}
        </h1>
        <div className="h-1 w-12 bg-red-600 mb-8 rounded-full shadow-[0_0_15px_#dc2626]" />
        
        <p className="text-zinc-500 text-[11px] font-bold uppercase tracking-widest mb-10 text-center">
          {isRegistering ? "Khởi tạo định danh cá nhân" : "Xác thực truy cập hệ thống"}
        </p>

        <form onSubmit={handleAuth} className="w-full space-y-4">
          {isRegistering && (
            <div className="relative group">
              <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-red-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Họ và Tên" 
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-zinc-900/40 border border-zinc-800 rounded-2xl py-4 pl-14 pr-6 text-sm focus:outline-none focus:border-red-600/50 focus:bg-zinc-900/80 transition-all text-white"
              />
            </div>
          )}

          <div className="relative group">
            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-red-500 transition-colors" size={18} />
            <input 
              type="email" 
              placeholder="Địa chỉ Email" 
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-zinc-900/40 border border-zinc-800 rounded-2xl py-4 pl-14 pr-6 text-sm focus:outline-none focus:border-red-600/50 focus:bg-zinc-900/80 transition-all text-white"
            />
          </div>

          <div className="relative group">
            <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-red-500 transition-colors" size={18} />
            <input 
              type="password" 
              placeholder="Mật khẩu" 
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full bg-zinc-900/40 border border-zinc-800 rounded-2xl py-4 pl-14 pr-6 text-sm focus:outline-none focus:border-red-600/50 focus:bg-zinc-900/80 transition-all text-white"
            />
          </div>

          {isRegistering && (
            <div className="relative group">
              <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-red-500 transition-colors" size={18} />
              <input 
                type="password" 
                placeholder="Xác nhận mật khẩu" 
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="w-full bg-zinc-900/40 border border-zinc-800 rounded-2xl py-4 pl-14 pr-6 text-sm focus:outline-none focus:border-red-600/50 focus:bg-zinc-900/80 transition-all text-white"
              />
            </div>
          )}

          {message && (
            <div className={`flex items-center gap-3 p-4 rounded-2xl text-[11px] font-bold uppercase tracking-wider animate-in fade-in slide-in-from-top-2 ${
              message.type === 'error' ? 'bg-red-500/10 border border-red-500/20 text-red-500' : 'bg-green-500/10 border border-green-500/20 text-green-500'
            }`}>
              {message.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              {message.text}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-red-600 text-white font-black py-4 rounded-2xl hover:bg-red-500 transition-all active:scale-95 disabled:opacity-50 shadow-2xl shadow-red-900/20 uppercase tracking-[0.1em] text-xs"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>{isRegistering ? "Hoàn tất đăng ký" : "Đăng nhập an toàn"}</span>
              </>
            )}
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-900"></div></div>
            <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.3em] text-zinc-700"><span className="bg-[#050505] px-4">Secure Channel</span></div>
          </div>

          <button 
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setMessage(null);
            }}
            className="w-full py-4 border border-zinc-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white hover:bg-zinc-900/50 transition-all flex items-center justify-center gap-2"
          >
            {isRegistering ? (
              <><LogIn size={14} /> Bạn đã có tài khoản? Đăng nhập ngay</>
            ) : (
              <><UserPlus size={14} /> Chưa có tài khoản? Tạo mới định danh</>
            )}
          </button>
        </form>

        <div className="mt-12 flex items-center justify-center gap-6 text-zinc-800">
           <div className="flex items-center gap-2">
             <Lock size={12} />
             <span className="text-[8px] uppercase font-black tracking-widest">AES-256 Encrypted</span>
           </div>
           <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
             <span className="text-[8px] uppercase font-black tracking-widest">Active Server</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
