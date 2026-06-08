import { useEffect, useState } from 'react';
import { useStore } from '../stores/useStore';
import { motion } from 'motion/react';

export default function Processing() {
  const { setView, config } = useStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate processing/upload
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(() => setView('result'), 500); // short delay after reaching 100%
          return 100;
        }
        return p + Math.floor(Math.random() * 15) + 5;
      });
    }, 200);

    return () => clearInterval(timer);
  }, [setView]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909]">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-12 w-full max-w-2xl px-8"
      >
        <h2 className="text-4xl md:text-5xl font-bold text-white text-center">
          {config.boomerang ? "Application de l'effet boomerang..." : "Création de votre vidéo..."}
        </h2>

        <div className="w-full h-8 bg-white/10 rounded-full overflow-hidden border border-white/5">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="text-white/50 text-xl font-mono">
          {Math.min(100, progress)}%
        </p>
      </motion.div>
    </div>
  );
}
