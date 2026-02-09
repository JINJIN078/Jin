
export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  coverUrl: string;
  audioUrl: string;
  videoUrl?: string;
  genre: string;
  type: 'audio' | 'video';
  fileBlob?: Blob;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isLoggedIn: boolean;
  password?: string; // Dùng cho giả lập đổi mật khẩu
}

export interface UserSettings {
  volume: number;
  imageQuality: 'hd' | 'sd' | 'low';
  audioQuality: 'high' | 'normal' | 'data-saver';
  isMuted: boolean;
}

export enum PlayerStatus {
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  STOPPED = 'STOPPED'
}
