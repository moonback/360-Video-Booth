export type ViewState = 
  | 'home' 
  | 'camera_select' 
  | 'countdown' 
  | 'capture' 
  | 'processing' 
  | 'result' 
  | 'admin'
  | 'attract'
  | 'gdpr_form';

export interface AppConfig {
  eventName: string;
  themeColor: string; // Tailwind hex or class
  durationSec: number;
  quality: '720p' | '1080p' | '2k';
  fps: 30 | 60;
  audioEnabled: boolean;
  defaultCamera: 'front' | 'back' | 'ask';
  pin: string;
  countdownSec: number;
  motorSpeed: number;
  motorDirection: 'CW' | 'CCW';
  motorOffsetMs: number; // to sync start
  attractModeEnabled: boolean;
  attractModeTimeoutSec: number;
  requireGdpr: boolean;
  boomerang: boolean;
  logoUrl: string;
  backgroundUrl: string;
}

export interface CaptureItem {
  id: string;
  timestamp: number;
  durationSec: number;
  videoBlobUrl?: string; // transient
  videoBlob?: Blob; // raw data, to be stored in IndexedDB
  status: 'offline' | 'synced' | 'failed';
  publicUrl?: string; // Once uploaded
  email?: string;
  agreedGdpr?: boolean;
}

export interface ESP32Status {
  connected: boolean;
  mode: 'serial' | 'bluetooth' | 'none';
  deviceName?: string;
}
