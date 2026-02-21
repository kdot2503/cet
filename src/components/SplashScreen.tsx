import React from 'react';
import { motion } from 'motion/react';
import { Activity, Shield, HeartPulse } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-[#141414] flex flex-col items-center justify-center text-[#E4E3E0] overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#E4E3E0 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="w-24 h-24 border-2 border-[#E4E3E0] rounded-full flex items-center justify-center relative">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Activity className="w-12 h-12" />
            </motion.div>
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute inset-[-10px] border border-dashed border-[#E4E3E0]/30 rounded-full"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-center"
        >
          <h1 className="text-5xl font-bold tracking-tighter uppercase italic mb-2">CarePulse++</h1>
          <p className="text-xs font-mono uppercase tracking-[0.3em] opacity-50">Deterministic Health Intelligence</p>
        </motion.div>

        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: 200 }}
          transition={{ delay: 1.2, duration: 1.5, ease: "easeInOut" }}
          onAnimationComplete={onComplete}
          className="h-[1px] bg-[#E4E3E0] mt-12 relative"
        >
          <motion.div 
            animate={{ x: [0, 200, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute top-[-2px] w-1 h-1 bg-[#E4E3E0] rounded-full shadow-[0_0_8px_#E4E3E0]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.5 }}
          className="mt-8 flex gap-6 opacity-30"
        >
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase">
            <Shield className="w-3 h-3" />
            <span>Secure</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase">
            <HeartPulse className="w-3 h-3" />
            <span>Real-time</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase">
            <Activity className="w-3 h-3" />
            <span>Deterministic</span>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-12 font-mono text-[9px] uppercase tracking-widest opacity-20">
        System Initialization Sequence v2.4.0
      </div>
    </motion.div>
  );
};
