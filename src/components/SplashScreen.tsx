import React from 'react';
import { motion } from 'motion/react';
import { Cross } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
  isDarkMode: boolean;
}

export default function SplashScreen({ onFinish, isDarkMode }: SplashScreenProps) {
  return (
    <motion.div 
      id="splash-container"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className={`absolute inset-0 z-50 flex flex-col items-center justify-between py-16 px-6 ${
        isDarkMode 
          ? 'bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950 text-white' 
          : 'bg-gradient-to-b from-[#0f2027] via-[#203a43] to-[#2c5364] text-white'
      }`}
    >
      {/* Background elegant graphical highlights */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-400 via-transparent to-transparent pointer-events-none"></div>

      {/* Decorative Cross light glow effect */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-400/20 rounded-full blur-[60px] pointer-events-none animate-pulse"></div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Animated Cross Emblem */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.1, 1], opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="relative flex items-center justify-center w-24 h-24 rounded-full bg-amber-500/10 border-2 border-amber-500/30 shadow-2xl shadow-amber-500/10 mb-8 gold-glow"
        >
          {/* Vertical bar */}
          <div className="absolute w-2 h-14 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 rounded"></div>
          {/* Horizontal bar */}
          <div className="absolute h-2 w-10 bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600 rounded"></div>
          
          {/* Floating tiny halo */}
          <div className="absolute -top-1 w-8 h-2 border-t border-amber-300/40 rounded-full"></div>
        </motion.div>

        {/* Church Name */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-center"
        >
          <h1 className="font-display font-extrabold text-3xl tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 uppercase drop-shadow-md">
            Witness Church
          </h1>
          <p className="text-[10px] tracking-[0.4em] font-medium text-slate-300/80 uppercase mt-2">
            Vikarabad, Telangana
          </p>
        </motion.div>
      </div>

      {/* Scripture Motto */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 1.2 }}
        className="text-center max-w-sm"
      >
        <span className="text-[10px] uppercase tracking-widest font-bold text-amber-400 mb-2 block">
          Daily Creed
        </span>
        <blockquote className="font-serif italic text-base text-slate-100/90 leading-relaxed px-4">
          &ldquo;Jesus Christ is the Same Yesterday, Today and Forever&rdquo;
        </blockquote>
        <span className="text-xs text-amber-500 font-mono tracking-widest block mt-2">
          Hebrews 13:8
        </span>

        {/* Loading Spinner */}
        <div className="flex justify-center items-center gap-1 mt-8">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
        
        {/* Skip Button */}
        <button 
          onClick={onFinish}
          className="mt-6 text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400 hover:text-white transition-colors py-1 px-3 border border-slate-700 hover:border-slate-500 rounded-full cursor-pointer bg-slate-900/30 backdrop-blur-sm"
        >
          Skip & Enter App
        </button>
      </motion.div>
    </motion.div>
  );
}
