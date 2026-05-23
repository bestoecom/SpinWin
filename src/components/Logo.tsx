import React from 'react';
import { motion } from 'motion/react';

export default function Logo() {
  return (
    <div className="flex flex-row items-center justify-center gap-6 select-none relative py-2 px-4 pointer-events-none text-left">
      
      {/* Small decorative ambient glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[180px] h-[180px] rounded-full bg-cyan-500/10 blur-[50px] pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[180px] h-[180px] rounded-full bg-purple-500/10 blur-[50px] pointer-events-none -z-10 animate-pulse" />

      {/* LEFT SIDE: Extremely polished, scaled-down rotating spin-wheel */}
      <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
        
        {/* Tiny Golden Pointer Arrow at the top */}
        <div className="absolute -top-1.5 z-30 drop-shadow-[0_2px_6px_rgba(234,179,8,0.5)]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="rotate-180">
            <path
              d="M12 21L3 8C2.5 7.2 3.1 6 4.1 6H19.9C20.9 6 21.5 7.2 21 8L12 21H12Z"
              fill="url(#goldGradMini)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="11" r="2.5" fill="#ffffff" />
            <defs>
              <linearGradient id="goldGradMini" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Outer Rotating Glowing Bezel */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
          className="absolute inset-0 w-full h-full rounded-full p-[2px] bg-gradient-to-tr from-[#3b82f6] via-[#ec4899] to-[#fbbf24] shadow-[0_0_20px_rgba(236,72,153,0.18)] flex items-center justify-center"
        >
          {/* Inner Well */}
          <div className="w-full h-full rounded-full bg-slate-950/90 relative overflow-hidden flex items-center justify-center border border-white/5">
            
            {/* SVG Sectors */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              <path d="M50,50 L50,0 A50,50 0 0,1 100,50 Z" fill="url(#secPurp)" className="opacity-95" />
              <path d="M50,50 L100,50 A50,50 0 0,1 50,100 Z" fill="url(#secPink)" className="opacity-95" />
              <path d="M50,50 L50,100 A50,50 0 0,1 0,50 Z" fill="url(#secGold)" className="opacity-95" />
              <path d="M50,50 L0,50 A50,50 0 0,1 50,0 Z" fill="url(#secCyan)" className="opacity-95" />

              <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

              <defs>
                <radialGradient id="secPurp" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#6b21a8" />
                </radialGradient>
                <radialGradient id="secPink" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f472b6" />
                  <stop offset="100%" stopColor="#be185d" />
                </radialGradient>
                <radialGradient id="secGold" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="100%" stopColor="#ca8a04" />
                </radialGradient>
                <radialGradient id="secCyan" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#0369a1" />
                </radialGradient>
              </defs>
            </svg>

            {/* Little emojis in sectors */}
            <div className="absolute top-[28%] left-[28%] -translate-x-1/2 -translate-y-1/2 text-[9px] filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">🎁</div>
            <div className="absolute top-[28%] right-[28%] translate-x-1/2 -translate-y-1/2 text-[9px] filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">🏆</div>
            <div className="absolute bottom-[28%] right-[28%] translate-x-1/2 translate-y-1/2 text-[9px] filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">⭐</div>
            <div className="absolute bottom-[28%] left-[28%] -translate-x-1/2 translate-y-1/2 text-[9px] filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">💎</div>
          </div>
        </motion.div>

        {/* Small Golden Crown centerpiece */}
        <div className="absolute w-[42px] h-[42px] rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 flex items-center justify-center z-20 shadow-[0_0_8px_rgba(0,0,0,0.8)]">
          <div className="absolute inset-0 bg-yellow-400/5 rounded-full animate-pulse" />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M2 17.5V19.5H22V17.5H2Z"
              fill="url(#crGold)"
              stroke="#ffffff"
              strokeWidth="0.4"
            />
            <path
              d="M4 16L3 9L8 13L12 6L16 13L21 9L20 16H4Z"
              fill="url(#crGold)"
              stroke="#ffffff"
              strokeWidth="0.5"
              strokeLinejoin="round"
            />
            <circle cx="3" cy="9" r="0.7" fill="#ec4899" stroke="#ffffff" strokeWidth="0.3" />
            <circle cx="12" cy="6" r="0.9" fill="#a855f7" stroke="#ffffff" strokeWidth="0.3" />
            <circle cx="21" cy="9" r="0.7" fill="#ec4899" stroke="#ffffff" strokeWidth="0.3" />
            <defs>
              <linearGradient id="crGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* RIGHT SIDE: Compact, high-end branding information */}
      <div className="flex flex-col justify-center items-start gap-1">
        
        {/* Brand name and tag line row */}
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-3 gap-y-0.5">
          <h1 className="text-3xl lg:text-4xl font-black tracking-[0.1em] drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] font-montserrat flex items-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-black drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
              SPIN
            </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] to-[#ca8a04] font-black drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]">
              WIN
            </span>
          </h1>

          {/* Slogan pill badge */}
          <div className="px-3 py-0.5 rounded-full bg-slate-950/80 border border-pink-500/20 shadow-[0_2px_6px_rgba(236,72,153,0.1)] shrink-0">
            <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-slate-300">
              Spin <span className="text-pink-400">•</span> Win <span className="text-cyan-400">•</span> Celebrate
            </span>
          </div>
        </div>

        {/* Minimal Signature Sign Off row */}
        <div className="flex items-center gap-1.5 opacity-80 pl-0.5">
          <span className="text-[8px] uppercase tracking-[0.15em] text-slate-500 font-semibold font-sans">
            Created By
          </span>
          <span className="text-lg font-signature font-normal text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-400 to-indigo-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
            Deepak Verma
          </span>
        </div>

      </div>

    </div>
  );
}
