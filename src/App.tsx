import { useEffect } from 'react';
import { useStore } from './stores/useStore';
import { AnimatePresence, motion } from 'motion/react';

import Home from './views/Home';
import CameraSelect from './views/CameraSelect';
import Countdown from './views/Countdown';
import Capture from './views/Capture';
import Processing from './views/Processing';
import Result from './views/Result';
import Admin from './views/Admin';

export default function App() {
  const { currentView, config, loadConfig, loadGallery } = useStore();

  useEffect(() => {
    // Initial load
    loadConfig();
    loadGallery();
  }, [loadConfig, loadGallery]);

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
          {currentView === 'countdown' && <Countdown />}
          {currentView === 'capture' && <Capture />}
          {currentView === 'processing' && <Processing />}
          {currentView === 'result' && <Result />}
          {currentView === 'admin' && <Admin />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

