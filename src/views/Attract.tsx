import { useEffect, useState } from 'react';
import { useStore } from '../stores/useStore';
import { motion } from 'motion/react';

export default function Attract() {
  const { setView, config } = useStore();
  const [showText, setShowText] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowText((show) => !show);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="flex flex-col items-center justify-center h-full w-full bg-[#090909] relative overflow-hidden cursor-pointer bg-cover bg-center"
      onClick={() => setView('home')}
      style={{ backgroundImage: config.backgroundUrl ? `url(${config.backgroundUrl})` : 'none' }}
    >
      {config.backgroundUrl && <div className="absolute inset-0 bg-black/60 z-0 pointer-events-none" />}

      {/* Cool background animation */}
      {!config.backgroundUrl && (
        <div className="absolute inset-0 opacity-20">
          <motion.div
             animate={{ rotate: 360 }}
             transition={{ ease: "linear", duration: 20, repeat: Infinity }}
             className="w-[150vw] h-[150vw] absolute -top-[25vw] -left-[25vw]"
             style={{
               background: 'conic-gradient(from 0deg, transparent 0deg, #8b5cf6 90deg, transparent 180deg, #cyan-400 270deg, transparent 360deg)'
             }}
          />
        </div>
      )}

      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="z-10 flex flex-col items-center"
      >
        {config.logoUrl ? (
          <img src={config.logoUrl} alt="Logo" className="max-w-[300px] max-h-[300px] object-contain drop-shadow-2xl mb-12" />
        ) : (
          <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center mb-12 shadow-[0_0_80px_rgba(139,92,246,0.5)]">
            <span className="text-6xl font-bold text-white">360</span>
          </div>
        )}

        <motion.h1 
          animate={{ opacity: showText ? 1 : 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-black text-center tracking-tight"
          style={{ color: config.backgroundUrl ? 'white' : 'white' }}
        >
          Touchez l'écran pour commencer
        </motion.h1>
      </motion.div>
    </div>
  );
}
