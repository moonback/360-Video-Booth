import { useEffect, useRef } from 'react';
import { useStore } from './stores/useStore';
import { AnimatePresence, motion } from 'motion/react';

import Home from './views/Home';
import CameraSelect from './views/CameraSelect';
import Countdown from './views/Countdown';
import Capture from './views/Capture';
import Processing from './views/Processing';
import Result from './views/Result';
import Admin from './views/Admin';
import Attract from './views/Attract';
import GdprForm from './views/GdprForm';

export default function App() {
  const { currentView, setView, config, loadConfig, loadGallery } = useStore();
  const idleTimerRef = useRef<any>(null);

  useEffect(() => {
    // Initial load
    loadConfig();
    loadGallery();
  }, [loadConfig, loadGallery]);

  useEffect(() => {
    if (!config.attractModeEnabled) {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      return;
    }

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      
      // Only transition from home to attract mode
      if (currentView === 'home') {
        idleTimerRef.current = setTimeout(() => {
          setView('attract');
        }, config.attractModeTimeoutSec * 1000);
      }
    };

    const handleInteraction = () => {
      if (currentView === 'attract') {
        // If we touched the screen while in attract mode, we go to home.
        // Handled by Attract click, but this guarantees it
        setView('home');
      }
      resetIdleTimer();
    };

    window.addEventListener('pointerdown', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    
    resetIdleTimer(); // Start timer on mount/view change

    return () => {
      window.removeEventListener('pointerdown', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [currentView, config.attractModeEnabled, config.attractModeTimeoutSec, setView]);

  return (
    <div className="w-full h-full bg-[#090909] overflow-hidden select-none" style={{ color: "white" }}>
      <AnimatePresence mode="wait">
        <motion.div
           key={currentView}
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.3 }}
           className="w-full h-full"
        >
          {currentView === 'home' && <Home />}
          {currentView === 'camera_select' && <CameraSelect />}
          {currentView === 'gdpr_form' && <GdprForm />}
          {currentView === 'countdown' && <Countdown />}
          {currentView === 'capture' && <Capture />}
          {currentView === 'processing' && <Processing />}
          {currentView === 'result' && <Result />}
          {currentView === 'admin' && <Admin />}
          {currentView === 'attract' && <Attract />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

