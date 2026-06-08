import { useEffect, useState } from 'lucide-react'; // wrong, let's fix
import { useStore } from '../stores/useStore';
import { Camera, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect as reactUseEffect, useState as reactUseState } from 'react';

export default function CameraSelect() {
  const { setView, setSelectedCameraId, videoDevices, setVideoDevices } = useStore();
  const [loading, setLoading] = reactUseState(true);

  reactUseEffect(() => {
    async function loadCameras() {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true }); // Ask permission
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter(d => d.kind === 'videoinput');
        setVideoDevices(videoInputs);
      } catch (err) {
        console.error("Camera access failed", err);
      } finally {
        setLoading(false);
      }
    }
    loadCameras();
  }, [setVideoDevices]);

  const selectDevice = (deviceId: string) => {
    setSelectedCameraId(deviceId);
    setView('countdown');
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909] px-6">
      <motion.h2 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-bold mb-16 text-white text-center"
      >
        Choisissez une caméra
      </motion.h2>

      {loading ? (
        <RefreshCw className="w-12 h-12 text-white/50 animate-spin" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
          {videoDevices.map((device, index) => (
            <motion.button
              key={device.deviceId}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => selectDevice(device.deviceId)}
              className="flex flex-col items-center gap-6 p-10 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
            >
              <Camera className="w-16 h-16 text-white/80" />
              <span className="text-2xl font-medium text-white/90">
                {device.label || `Caméra ${index + 1}`}
              </span>
            </motion.button>
          ))}
          {videoDevices.length === 0 && (
            <div className="col-span-full text-center text-red-400 text-xl">
              Aucune caméra détectée. Veuillez vérifier les permissions.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
