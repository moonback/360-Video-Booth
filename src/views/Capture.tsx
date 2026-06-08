import { useEffect, useRef, useState } from 'react';
import { useStore } from '../stores/useStore';
import { esp32 } from '../services/esp32';

export default function Capture() {
  const { config, setView, selectedCameraId, setCurrentCaptureId, addCapture, currentSession } = useStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  
  const [timeLeft, setTimeLeft] = useState(config.durationSec);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: any;

    const startRecording = async () => {
      try {
        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: selectedCameraId ? { exact: selectedCameraId } : undefined,
            width: config.quality === '1080p' ? 1920 : config.quality === '2k' ? 2560 : 1280,
            height: config.quality === '1080p' ? 1080 : config.quality === '2k' ? 1440 : 720,
            frameRate: { ideal: config.fps }
          },
          audio: config.audioEnabled
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const options = { mimeType: 'video/webm;codecs=vp9' };
        let recorder: MediaRecorder;
        
        try {
          recorder = new MediaRecorder(stream, options);
        } catch (e) {
          // fallback if vp9 not supported
          recorder = new MediaRecorder(stream);
        }

        mediaRecorderRef.current = recorder;
        chunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          esp32.sendCommand('STOP');
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const captureId = crypto.randomUUID();
          
          addCapture({
            id: captureId,
            timestamp: Date.now(),
            durationSec: config.durationSec,
            videoBlobUrl: url,
            videoBlob: blob,
            status: 'offline',
            email: currentSession.email,
            agreedGdpr: currentSession.agreedGdpr
          });
          
          setCurrentCaptureId(captureId);
          setView('processing');
        };

        recorder.start(100); // gather chunks slightly periodically
        setIsRecording(true);

        timer = setInterval(() => {
          setTimeLeft(t => {
            if (t <= 1) {
              clearInterval(timer);
              recorder.stop();
              return 0;
            }
            return t - 1;
          });
        }, 1000);

      } catch (err) {
        console.error("Failed to start capture", err);
        setView('home'); // abort essentially
      }
    };

    startRecording();

    return () => {
      if (timer) clearInterval(timer);
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [selectedCameraId, config.durationSec, config.quality, config.fps, config.audioEnabled, setView, setCurrentCaptureId, addCapture, currentSession]);

  const progress = ((config.durationSec - timeLeft) / config.durationSec) * 100;

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909] relative overflow-hidden">
      <video 
        ref={videoRef}
        autoPlay 
        playsInline 
        muted 
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: config.defaultCamera === 'front' ? 'scaleX(-1)' : 'none' }}
      />
      
      <div className="absolute top-12 left-0 right-0 flex flex-col items-center z-10 gap-6">
        <div className="w-full max-w-3xl px-8 flex flex-col gap-4">
           {/* Progress bar structure */}
           <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden backdrop-blur-md">
             <div 
               className="h-full bg-red-500 transition-all duration-1000 ease-linear rounded-full" 
               style={{ width: `${progress}%` }} 
             />
           </div>
           
           <div className="flex items-center justify-between">
             <div className="flex items-center gap-3 bg-red-500/20 text-red-500 px-6 py-2 rounded-full backdrop-blur-md border border-red-500/30">
               <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
               <span className="font-bold tracking-widest">REC</span>
             </div>
             
             <div className="font-mono text-4xl text-white font-medium drop-shadow-md">
                00:{timeLeft.toString().padStart(2, '0')}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
