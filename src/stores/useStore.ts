import { create } from 'zustand';
import { ViewState, AppConfig, CaptureItem, ESP32Status } from '../types';
import { get, set } from 'idb-keyval';

interface StoreState {
  // Navigation
  currentView: ViewState;
  setView: (view: ViewState) => void;

  // Config
  config: AppConfig;
  updateConfig: (partial: Partial<AppConfig>) => void;
  loadConfig: () => Promise<void>;

  // Session State
  selectedCameraId?: string;
  setSelectedCameraId: (id: string | undefined) => void;
  currentCaptureId?: string;
  setCurrentCaptureId: (id: string | undefined) => void;
  currentSession: { email?: string; agreedGdpr?: boolean };
  setCurrentSession: (session: Partial<{ email: string; agreedGdpr: boolean }>) => void;

  // Gallery
  gallery: CaptureItem[];
  addCapture: (capture: CaptureItem) => void;
  removeCapture: (id: string) => void;
  updateCapture: (id: string, updates: Partial<CaptureItem>) => void;
  loadGallery: () => Promise<void>;

  // ESP32
  esp32Status: ESP32Status;
  setESP32Status: (status: Partial<ESP32Status>) => void;
  
  // Media Devices
  videoDevices: MediaDeviceInfo[];
  setVideoDevices: (devices: MediaDeviceInfo[]) => void;
}

const DEFAULT_CONFIG: AppConfig = {
  eventName: 'SOIRÉE ENTREPRISE 2026',
  themeColor: '#8b5cf6', // violet-500
  durationSec: 10,
  quality: '1080p',
  fps: 30,
  audioEnabled: false,
  defaultCamera: 'ask',
  pin: '1234',
  countdownSec: 3,
  motorSpeed: 120,
  motorDirection: 'CW',
  motorOffsetMs: 250,
  attractModeEnabled: true,
  attractModeTimeoutSec: 60,
  requireGdpr: false,
  boomerang: false,
  logoUrl: '',
  backgroundUrl: '',
};

export const useStore = create<StoreState>((setStore, getStore) => ({
  currentView: 'home',
  setView: (view) => setStore({ currentView: view }),

  config: DEFAULT_CONFIG,
  updateConfig: async (partial) => {
    const newConfig = { ...getStore().config, ...partial };
    setStore({ config: newConfig });
    await set('booth_config', newConfig);
  },
  loadConfig: async () => {
    const saved = await get('booth_config');
    if (saved) {
      setStore({ config: { ...DEFAULT_CONFIG, ...saved } });
    }
  },

  selectedCameraId: undefined,
  setSelectedCameraId: (id) => setStore({ selectedCameraId: id }),
  
  currentCaptureId: undefined,
  setCurrentCaptureId: (id) => setStore({ currentCaptureId: id }),
  
  currentSession: {},
  setCurrentSession: (session) => setStore({ currentSession: { ...getStore().currentSession, ...session } }),

  gallery: [],
  addCapture: async (capture) => {
    const newGallery = [capture, ...getStore().gallery];
    setStore({ gallery: newGallery });
    // Save metadata locally (excluding blobs for performance in primary array if we want, but storing directly is ok for simple cases)
    await set('booth_gallery', newGallery);
  },
  removeCapture: async (id) => {
    const newGallery = getStore().gallery.filter(c => c.id !== id);
    setStore({ gallery: newGallery });
    await set('booth_gallery', newGallery);
  },
  updateCapture: async (id, updates) => {
    const newGallery = getStore().gallery.map(c => c.id === id ? { ...c, ...updates } : c);
    setStore({ gallery: newGallery });
    await set('booth_gallery', newGallery);
  },
  loadGallery: async () => {
    const saved = await get('booth_gallery');
    if (saved) {
      setStore({ gallery: saved });
    }
  },

  esp32Status: { connected: false, mode: 'none' },
  setESP32Status: (status) => setStore({ esp32Status: { ...getStore().esp32Status, ...status } }),

  videoDevices: [],
  setVideoDevices: (devices) => setStore({ videoDevices: devices }),
}));
