import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SpinningWheel, { SpinningWheelRef } from './components/SpinningWheel';
import Sidebar from './components/Sidebar';
import WinnerModal from './components/WinnerModal';
import BackgroundParticles from './components/BackgroundParticles';
import Logo from './components/Logo';
import { DEFAULT_NAMES } from './types';
import { Sparkles, Trophy, Shuffle, RotateCw, Trash2, Github, HelpCircle, Laptop } from 'lucide-react';

export default function App() {
  const wheelRef = useRef<SpinningWheelRef>(null);

  // App loading state on startup
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Names text (one per line) with localStorage hydration
  const [namesText, setNamesText] = useState<string>(() => {
    const saved = localStorage.getItem('spinwin_names_text');
    if (saved !== null) return saved;
    return DEFAULT_NAMES.join('\n');
  });

  // Spin counter with localStorage hydration
  const [spinCounter, setSpinCounter] = useState<number>(() => {
    const saved = localStorage.getItem('spinwin_spin_counter');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Current spin state
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  
  // Selected winner states
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const [lastWinner, setLastWinner] = useState<string | null>(() => {
    return localStorage.getItem('spinwin_last_winner');
  });
  const [isWinnerModalOpen, setIsWinnerModalOpen] = useState<boolean>(false);

  // Winners chronological rankings history
  const [winnersHistory, setWinnersHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('spinwin_winners_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Dynamic Indicator Arrow Color State which syncs with passing slices
  const [arrowColor, setArrowColor] = useState<string>('#ffffff');

  // Rule configuration specifying whether First Draw or Last Draw is the Grand Champion crown holder
  const [championRule, setChampionRule] = useState<'first' | 'last'>(() => {
    return (localStorage.getItem('spinwin_champion_rule') as 'first' | 'last') || 'first';
  });

  // Save Rule Configuration to localStorage
  useEffect(() => {
    localStorage.setItem('spinwin_champion_rule', championRule);
  }, [championRule]);

  // Auto-save names to localStorage when changed
  useEffect(() => {
    localStorage.setItem('spinwin_names_text', namesText);
  }, [namesText]);

  // Auto-save spin counter to localStorage when incremented
  useEffect(() => {
    localStorage.setItem('spinwin_spin_counter', spinCounter.toString());
  }, [spinCounter]);

  // Auto transition from first load loader
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1400); // 1.4 seconds of premium presentation preloader
    return () => clearTimeout(timer);
  }, []);

  // Compute array of participants from multi-line text
  const names = useMemo(() => {
    return namesText
      .split('\n')
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
  }, [namesText]);

  // Compute Winners List with Ranks depending on chosen Grand Champion Rule
  const rankedWinners = useMemo(() => {
    if (winnersHistory.length === 0) return [];

    if (championRule === 'first') {
      // 1st drawn winner holds Grand Champion (Rank 1 is chronological index 0)
      return winnersHistory.map((winner, index) => ({
        winner,
        rank: index + 1,
        isGrand: index === 0,
        isSecond: index === 1,
        isThird: index === 2,
        originalIndex: index,
        key: `${index}-${winner}`
      }));
    } else {
      // Last/latest drawn winner holds Grand Champion (Rank 1 is chronological index N-1)
      const reversed = [...winnersHistory].reverse();
      return reversed.map((winner, index) => ({
        winner,
        rank: index + 1,
        isGrand: index === 0,
        isSecond: index === 1,
        isThird: index === 2,
        originalIndex: winnersHistory.length - 1 - index,
        key: `${winnersHistory.length - 1 - index}-${winner}`
      }));
    }
  }, [winnersHistory, championRule]);

  // Callback: Wheel started spinning
  const handleSpinStart = () => {
    setIsSpinning(true);
    setWinnerName(null);
    setIsWinnerModalOpen(false);
  };

  // Callback: Wheel finished spinning with a result
  const handleSpinEnd = (winner: string) => {
    setIsSpinning(false);
    setWinnerName(winner);
    setLastWinner(winner);
    localStorage.setItem('spinwin_last_winner', winner);

    // Add to chronological winners history
    setWinnersHistory((prev) => {
      const updated = [...prev, winner];
      localStorage.setItem('spinwin_winners_history', JSON.stringify(updated));
      return updated;
    });

    // Automatically remove the winner's name from list of participants
    setNamesText((prev) => {
      const items = prev
        .split('\n')
        .map((n) => n.trim())
        .filter((n) => n.length > 0);
      const updated = items.filter((n) => n.toLowerCase() !== winner.toLowerCase());
      return updated.join('\n');
    });

    setIsWinnerModalOpen(true);
    setSpinCounter((prev) => prev + 1);
  };

  // Operation: Randomly shuffle names
  const handleShuffle = () => {
    if (isSpinning || names.length <= 1) return;
    
    const shuffled = [...names];
    // Fisher-Yates shuffle physics
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setNamesText(shuffled.join('\n'));
  };

  // Operation: Remove selected winner name from listing
  const handleRemoveWinner = () => {
    const target = winnerName || lastWinner;
    if (!target) return;
    
    // Split, trim, exclude EXACT matches parsed safely
    const updatedNames = names.filter((n) => n.toLowerCase() !== target.toLowerCase());
    setNamesText(updatedNames.join('\n'));
    setWinnerName(null);
    setLastWinner(null);
    localStorage.removeItem('spinwin_last_winner');
    setIsWinnerModalOpen(false);
  };

  // Operation: Clear all participants
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all names and reset winner history?')) {
      setNamesText('');
      setWinnerName(null);
      setLastWinner(null);
      setWinnersHistory([]);
      localStorage.removeItem('spinwin_last_winner');
      localStorage.removeItem('spinwin_winners_history');
      setIsWinnerModalOpen(false);
    }
  };

  // Operation: Clear winner history specifically
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear the winner ranking list?')) {
      setWinnersHistory([]);
      localStorage.removeItem('spinwin_winners_history');
      setLastWinner(null);
      localStorage.removeItem('spinwin_last_winner');
    }
  };

  // Operation: Trigger core spin sequence
  const triggerSpin = () => {
    if (wheelRef.current) {
      wheelRef.current.spin();
    }
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative overflow-hidden font-sans select-none antialiased bg-gradient-to-br from-[#020617] via-[#050b1d] to-[#0a192f]">
      {/* Dynamic Background Particle System */}
      <BackgroundParticles />

      {/* Global Decorative Glowing Elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-900/5 blur-[130px] pointer-events-none -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-cyan-950/5 blur-[130px] pointer-events-none -z-10 animate-pulse" />

      {/* Startup Animated Preloader Cover Screen */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center gap-4 text-center"
          >
            <div className="relative">
              {/* Spinning Loader Outer Ring */}
              <div className="w-20 h-20 rounded-full border-t-2 border-b-2 border-r-2 border-transparent border-t-[#a855f7] border-r-[#06b6d4] animate-spin" />
              {/* Inner Circle Glow */}
              <div className="absolute inset-2 bg-gradient-to-tr from-[#a855f7]/20 to-[#06b6d4]/20 rounded-full blur-[4px]" />
              <div className="absolute inset-5 bg-slate-950 rounded-full flex items-center justify-center">
                <Sparkles size={20} className="text-[#06b6d4] animate-pulse" />
              </div>
            </div>

            <h1 className="text-4xl font-black tracking-[0.2em] bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-cyan-450 to-pink-400 mt-2 font-montserrat">
              SPINWIN
            </h1>
            <p className="text-[#00ffcc] text-xs uppercase tracking-[0.4em] font-medium animate-pulse">
              Spin • Win • Celebrate
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Application Header Navigation Bar featuring the Custom Interactive Vector Logo */}
      <header className="pt-8 pb-2 flex flex-col items-center z-25">
        <Logo />
      </header>

      {/* Main Container Content arranged in 12-column grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-10 pb-16 grid grid-cols-12 gap-8 items-center relative z-10 my-auto">
        
        {/* Column 1: Glassmorphism Participants Sidebar (3 out of 12 cols on desktop) */}
        <div className="col-span-12 lg:col-span-3 h-full flex flex-col justify-center">
          <Sidebar
            namesText={namesText}
            onNamesChange={setNamesText}
            onShuffle={handleShuffle}
            onRemoveWinner={handleRemoveWinner}
            onClear={handleClearAll}
            isSpinning={isSpinning}
            hasWinner={lastWinner !== null}
            winnerName={lastWinner}
          />
        </div>

        {/* Column 2: Spinning Wheel Canvas Area (6 out of 12 cols on desktop) */}
        <div className="col-span-12 lg:col-span-6 flex flex-col items-center justify-center relative my-4 lg:my-0">
          
          {/* Top pointing Solid Arrow Indicator (Dynamically colorized and scaled up) */}
          <div 
            className="pointer absolute -top-4 rotate-180 z-20 hover:scale-110 transition-all select-none pointer-events-none"
            style={{
              color: arrowColor,
              fill: arrowColor,
              filter: `drop-shadow(0 0 16px ${arrowColor}) drop-shadow(0 0 6px ${arrowColor})`,
              transition: 'color 0.1s ease, fill 0.1s ease, filter 0.1s ease'
            }}
          >
            <svg width="56" height="56" viewBox="0 0 24 24">
              <path d="M12 21l-12-18h24z" />
            </svg>
          </div>

          <div className="relative p-4 rounded-full border border-white/5 shadow-[0_0_80px_rgba(59,130,246,0.15)] bg-slate-900/10">
            <SpinningWheel
              ref={wheelRef}
              names={names}
              onSpinStart={handleSpinStart}
              onSpinEnd={handleSpinEnd}
              isSpinning={isSpinning}
              spinCounter={spinCounter}
              onActiveColorChange={setArrowColor}
            />

            {/* Inner Gold/Purple Pulse Bezel Axle Cap centered on top of Canvas */}
            <div className="absolute inset-0 m-auto w-16 h-16 bg-slate-950/80 rounded-full flex items-center justify-center z-20 shadow-[0_0_20px_rgba(0,0,0,0.6)] border-4 border-white/5 pointer-events-none">
              <div className="w-3.5 h-3.5 bg-gradient-to-tr from-purple-600 to-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_#38bdf8]" />
            </div>
          </div>

          {/* Central responsive glowing Spin Button placed underneath wheel */}
          <div className="mt-8">
            <button
              id="spinBtn"
              onClick={triggerSpin}
              disabled={isSpinning || names.length === 0}
              className="spin-btn px-12 py-4 rounded-full font-bold text-lg tracking-widest uppercase shadow-xl text-white cursor-pointer transition-all active:scale-95 disabled:opacity-45 disabled:pointer-events-none disabled:scale-100 select-none bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)] font-display"
            >
              {isSpinning ? 'SPINNING...' : 'Spin Now'}
            </button>
          </div>

        </div>

        {/* Column 3: Stat summaries & Winner Chronological Rankings (3 out of 12 cols on desktop) */}
        <div className="col-span-12 lg:col-span-3 h-full flex flex-col justify-start gap-4">
          
          {/* Compact Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Active Entries Block */}
            <div className="glass p-4 rounded-2xl relative overflow-hidden flex flex-col justify-center">
              <div className="text-[10px] opacity-60 uppercase tracking-widest mb-0.5 font-bold text-cyan-400 font-display">
                Active Entries
              </div>
              <div className="text-2xl font-black font-display text-white">
                {names.length.toString().padStart(2, '0')}
              </div>
            </div>

            {/* Current Session Spins Block */}
            <div className="glass p-4 rounded-2xl relative overflow-hidden flex flex-col justify-center">
              <div className="text-[10px] opacity-60 uppercase tracking-widest mb-0.5 font-bold text-purple-400 font-display">
                Total Spins
              </div>
              <div className="text-2xl font-black font-display text-white">
                {spinCounter.toString().padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Chronological Winner Rankings History Card */}
          <div className="glass p-5 rounded-3xl flex-1 flex flex-col min-h-[300px] lg:max-h-[360px] relative overflow-hidden transition-all duration-300">
            {/* Soft backdrop lighting accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-[40px] pointer-events-none" />

            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-pink-400 animate-pulse" />
                <h3 className="text-xs font-bold text-pink-400 tracking-wider uppercase font-display">
                  Winners History
                </h3>
              </div>
              
              {winnersHistory.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-white/5 transition-colors cursor-pointer"
                  title="Reset winners history"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>

            {/* Grand Champion Rule Selector pill segment */}
            <div className="mb-3 px-1.5 py-1.5 rounded-xl bg-slate-950/70 border border-white/5 flex gap-1 items-center justify-between text-xs select-none">
              <span className="text-[9px] pl-1 font-extrabold tracking-wider uppercase text-slate-400">
                Podium crown:
              </span>
              <div className="flex gap-1 h-6 shrink-0">
                <button
                  type="button"
                  onClick={() => setChampionRule('first')}
                  className={`px-3 focus:outline-none rounded-lg text-[9px] font-black tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center ${
                    championRule === 'first'
                      ? 'bg-amber-500 font-extrabold text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                  title="First drawn participant gets Grand Champion prize"
                >
                  First Draw
                </button>
                <button
                  type="button"
                  onClick={() => setChampionRule('last')}
                  className={`px-3 focus:outline-none rounded-lg text-[9px] font-black tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center ${
                    championRule === 'last'
                      ? 'bg-amber-500 font-extrabold text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                  title="Last/latest drawn participant gets Grand Champion prize"
                >
                  Last Draw
                </button>
              </div>
            </div>

            {/* Winners Ranked list */}
            <div className="flex-1 overflow-y-auto pr-1 custom-scroll max-h-[220px] lg:max-h-[280px]">
              {winnersHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <span className="text-3xl mb-2 filter drop-shadow-[0_0_8px_rgba(244,63,94,0.3)]">👑</span>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed font-sans">
                    No winners drawn yet.
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1 font-sans">
                    Spin the wheel to crown a champion!
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <AnimatePresence initial={false}>
                    {rankedWinners.map((item) => {
                      const rank = item.rank;
                      const isFirst = item.isGrand;
                      const isSecond = item.isSecond;
                      const isThird = item.isThird;

                      // Inline helper for English ordinals description
                      const num = rank;
                      const s = ["th", "st", "nd", "rd"];
                      const v = num % 100;
                      const suffix = (s[(v - 20) % 10] || s[v] || s[0]);
                      const ordinalText = `${num}${suffix}`;

                      return (
                        <motion.div
                          key={item.key}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ type: 'spring', damping: 15, stiffness: 150 }}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                            isFirst
                              ? 'bg-gradient-to-r from-amber-500/10 to-transparent border-amber-500/30'
                              : isSecond
                              ? 'bg-gradient-to-r from-slate-400/10 to-transparent border-slate-400/20'
                              : isThird
                              ? 'bg-gradient-to-r from-amber-700/10 to-transparent border-amber-700/20'
                              : 'bg-black/20 border-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3 truncate">
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs font-mono shadow-inner ${
                                isFirst
                                  ? 'bg-gradient-to-tr from-yellow-400 to-amber-500 text-slate-950 font-bold'
                                  : isSecond
                                  ? 'bg-slate-300 text-slate-900 font-bold'
                                  : isThird
                                  ? 'bg-amber-700 text-white font-bold'
                                  : 'bg-white/5 text-slate-400 border border-white/5'
                              }`}
                            >
                              {rank}
                            </span>
                            
                            <div className="flex flex-col truncate flex-1">
                              <span
                                className={`text-xs font-bold truncate block ${
                                  isFirst ? 'text-amber-400' : 'text-slate-200'
                                }`}
                              >
                                {item.winner}
                              </span>
                              <span className="text-[9px] opacity-40 font-semibold uppercase tracking-wider block">
                                {isFirst ? '🏆 Grand Champion' : `${ordinalText} Winner`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center shrink-0">
                            {isFirst && <span className="text-sm select-none animate-bounce ml-1">👑</span>}
                            {isSecond && <span className="text-xs select-none ml-1">⭐️</span>}
                            {isThird && <span className="text-xs select-none ml-1">✨</span>}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

        </div>

      </main>

      {/* Footer view */}
      <footer className="pb-8 text-center z-20 mt-auto">
        <p className="text-[10px] font-medium tracking-[0.3em] opacity-35 uppercase">
          Created &amp; Developed By <span className="text-white hover:text-cyan-400 hover:neon-text-cyan cursor-pointer transition-colors duration-200">Deepak Verma</span>
        </p>
      </footer>

      {/* Celebrate announcement modal popups */}
      <WinnerModal
        isOpen={isWinnerModalOpen}
        winnerName={winnerName}
        onClose={() => setIsWinnerModalOpen(false)}
        onRemoveWinner={handleRemoveWinner}
        onSpinAgain={() => {
          setIsWinnerModalOpen(false);
          // Small micro-delay for smooth modal exit animation before spin restarts
          setTimeout(triggerSpin, 350);
        }}
      />
    </div>
  );
}
