import { useEffect, useState } from 'react';
import { useStore } from '../stores/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { esp32 } from '../services/esp32';

export default function Countdown() {
  const { setView, config } = useStore();
  const [count, setCount] = useState(config.countdownSec);
  const [startedEngine, setStartedEngine] = useState(false);

  useEffect(() => {
    // Start engine a bit early to sync
    const startEngineIfTime = () => {
       if (!startedEngine && count === 1) { // e.g. 1 second before capture
         esp32.sendCommand(`SPEED:${config.motorSpeed}`);
         esp32.sendCommand(`DIR:${config.motorDirection}`);
         esp32.sendCommand('START');
         setStartedEngine(true);
       }
    };
    startEngineIfTime();

    if (count > 0) {
      const timer = setTimeout(() => setCount(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      // Offset logic: delay actual capture if motorOffsetMs is positive
      // For simplicity we just wait the offset and switch to capture
      const timer = setTimeout(() => {
        setView('capture');
      }, Math.max(0, config.motorOffsetMs));
      return () => clearTimeout(timer);
    }
  }, [count, setView, config, startedEngine]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909]">
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.5 }}
          transition={{ duration: 0.5, ease: "backOut" }}
          className="text-[20rem] md:text-[30rem] font-black text-white leading-none"
        >
          {count > 0 ? count : (
            <span className="text-8xl md:text-9xl text-green-400">C'EST PARTI</span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
