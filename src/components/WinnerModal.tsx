import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCw, Trash2, X } from 'lucide-react';

interface WinnerModalProps {
  isOpen: boolean;
  winnerName: string | null;
  onClose: () => void;
  onRemoveWinner: () => void;
  onSpinAgain: () => void;
}

export default function WinnerModal({
  isOpen,
  winnerName,
  onClose,
  onRemoveWinner,
  onSpinAgain,
}: WinnerModalProps) {
  
  // Fire high-fidelity side and center confetti bursts once the winner panel displays
  useEffect(() => {
    if (isOpen && winnerName) {
      // First instantaneous center burst
      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ff0055', '#00ffcc', '#9900ff', '#3366ff', '#ffff00'],
      });

      // Left-canon burst after 250ms delay
      const timerLeft = setTimeout(() => {
        confetti({
          particleCount: 75,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.8 },
          colors: ['#ff0055', '#00ffcc', '#9900ff'],
        });
      }, 250);

      // Right-canon burst after 450ms delay
      const timerRight = setTimeout(() => {
        confetti({
          particleCount: 75,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.8 },
          colors: ['#00ffcc', '#3366ff', '#ff00aa'],
        });
      }, 450);

      return () => {
        clearTimeout(timerLeft);
        clearTimeout(timerRight);
      };
    }
  }, [isOpen, winnerName]);

  // Stagger Container Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15,
      },
    },
  };

  // Stagger Child Character Variants
  const charVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.4,
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        damping: 10,
        stiffness: 140,
      },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && winnerName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop Blur glass overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md pointer-events-auto"
          />

          {/* Premium Winner Card Frame Container */}
          <motion.div
            initial={{ scale: 0.85, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border border-purple-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(153,0,255,0.35)] relative overflow-hidden text-center z-10"
          >
            {/* Ambient neon backdrop light inside popup card */}
            <div className="absolute -top-12 left-[50%] translate-x-[-50%] w-48 h-48 rounded-full bg-cyan-400/10 blur-[50px] pointer-events-none" />

            {/* Quick absolute close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Top crown trophy illustration with stellar styling */}
            <motion.div
              initial={{ rotate: -15, scale: 0.5 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.15, type: 'spring' }}
              className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-yellow-400 to-amber-500 flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(234,179,8,0.3)] mb-5"
            >
              <Trophy size={32} />
            </motion.div>

            <span className="text-xs uppercase tracking-[0.25em] text-[#00ffcc] font-bold pb-2 block">
              We Have A Winner!
            </span>

            {/* Winner Text with Neon Glow and Spring Scale Letter-by-Letter stagger animation */}
            <motion.h3
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="mt-2 text-4xl lg:text-5xl font-black text-white tracking-wide break-words px-2 leading-tight font-sans flex flex-wrap justify-center items-center gap-x-2 pb-2 min-h-[50px]"
            >
              {winnerName.split(' ').map((word, wordIdx) => (
                <span key={wordIdx} className="inline-flex whitespace-nowrap">
                  {word.split('').map((char, charIdx) => (
                    <motion.span
                      key={charIdx}
                      variants={charVariants}
                      className="inline-block animate-neon-flicker hover:scale-110 active:scale-95 transition-transform duration-100 cursor-default select-none pt-1"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h3>

            <p className="mt-4 text-sm text-slate-400 leading-relaxed font-sans max-w-[280px] mx-auto">
              Congratulations! Your entry was chosen at random by physical draw.
            </p>

            {/* Actions list */}
            <div className="mt-8 flex flex-col gap-3">
              
              {/* Spin Again button */}
              <button
                id="modal-btn-spin-again"
                onClick={onSpinAgain}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold tracking-wide flex items-center justify-center gap-2 hover:shadow-[0_0_25px_rgba(153,0,255,0.4)] transition-all duration-300 transform active:scale-[0.98] cursor-pointer"
              >
                <RotateCw size={18} className="animate-spin-slow" />
                <span>Spin Again</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                {/* Remove Winner from List Button */}
                <button
                  id="modal-btn-remove-winner"
                  onClick={onRemoveWinner}
                  className="py-3.5 rounded-xl bg-slate-900 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 font-semibold text-xs py-2 flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer"
                  title="Remove this name from the wheel list"
                >
                  <Trash2 size={14} />
                  <span>Remove Name</span>
                </button>

                {/* Just Close Modal Button */}
                <button
                  onClick={onClose}
                  className="py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-400 hover:text-white font-semibold text-xs py-2 transition-all duration-300 cursor-pointer"
                >
                  <span>Close</span>
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
