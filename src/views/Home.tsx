import { Settings } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { motion } from 'motion/react';

export default function Home() {
  const { config, setView, setCurrentSession } = useStore();

  return (
    <div className="flex flex-col items-center justify-center h-full w-full relative bg-cover bg-center" style={{ backgroundColor: '#090909', backgroundImage: config.backgroundUrl ? `url(${config.backgroundUrl})` : 'none' }}>
      {/* Dark overlay if we have a bg, to make text readable */}
      {config.backgroundUrl && <div className="absolute inset-0 bg-black/60 pointer-events-none" />}

      <button 
        onClick={() => setView('admin')}
        className="absolute top-6 left-6 p-4 rounded-full bg-white/5 hover:bg-white/10 transition-colors z-10"
      >
        <Settings className="w-8 h-8 text-white/50" />
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center gap-12 z-10"
      >
        {config.logoUrl ? (
           <img src={config.logoUrl} alt="Logo" className="max-w-[200px] max-h-[200px] object-contain drop-shadow-2xl" />
        ) : (
           <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.3)]">
             <span className="text-4xl font-bold text-white">360</span>
           </div>
        )}
        
        <h1 className="text-6xl md:text-8xl font-black text-center tracking-tighter w-full max-w-4xl px-8" 
            style={{ 
              background: `linear-gradient(to right, #fff, ${config.themeColor})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'white' // fallback
            }}>
          {config.eventName}
        </h1>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setCurrentSession({ email: '', agreedGdpr: false }); // Reset session
            if (config.requireGdpr) {
              setView('gdpr_form');
            } else if (config.defaultCamera === 'ask') {
              setView('camera_select');
            } else {
               setView('countdown');
            }
          }}
          className="mt-12 px-16 py-6 rounded-full text-2xl font-bold bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] transition-shadow"
        >
          Touchez pour commencer
        </motion.button>
      </motion.div>
    </div>
  );
}
