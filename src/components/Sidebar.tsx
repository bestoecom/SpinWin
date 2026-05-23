import React from 'react';
import { List, Shuffle, Trash, UserX } from 'lucide-react';

interface SidebarProps {
  namesText: string;
  onNamesChange: (text: string) => void;
  onShuffle: () => void;
  onRemoveWinner: () => void;
  onClear: () => void;
  isSpinning: boolean;
  hasWinner: boolean;
  winnerName: string | null;
}

export default function Sidebar({
  namesText,
  onNamesChange,
  onShuffle,
  onRemoveWinner,
  onClear,
  isSpinning,
  hasWinner,
  winnerName,
}: SidebarProps) {
  
  const totalCount = namesText
    .split('\n')
    .map(n => n.trim())
    .filter(n => n.length > 0).length;

  return (
    <div className="w-full h-full lg:h-[520px] glass rounded-3xl p-6 flex flex-col shadow-2xl relative overflow-hidden group">
      {/* Background soft lighting highlight */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
      
      <h3 className="text-xs font-bold text-cyan-400 mb-4 tracking-widest uppercase flex items-center gap-2">
        <List size={14} className="text-cyan-400" />
        Participants
      </h3>

      <textarea
        id="names-input-textarea"
        className="flex-1 bg-black/30 rounded-xl p-4 text-sm font-mono leading-relaxed outline-none focus:ring-1 focus:ring-cyan-500/40 resize-none custom-scroll mb-6 border border-white/5 text-slate-100 placeholder:text-slate-600 transition-all"
        placeholder="Aman&#10;Siya&#10;Ravi&#10;Karan..."
        value={namesText}
        onChange={(e) => onNamesChange(e.target.value)}
        disabled={isSpinning}
      />

      <div className="grid grid-cols-2 gap-3 relative z-10">
        <button
          id="btn-shuffle"
          disabled={isSpinning || totalCount <= 1}
          onClick={onShuffle}
          className="sidebar-btn py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/30 text-white transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none"
        >
          <Shuffle size={11} />
          Shuffle
        </button>

        <button
          id="btn-clear-all"
          disabled={isSpinning || totalCount === 0}
          onClick={onClear}
          className="sidebar-btn py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/30 text-white transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none"
        >
          <Trash size={11} />
          Clear All
        </button>

        <button
          id="btn-remove-winner"
          disabled={isSpinning || !hasWinner || !winnerName}
          onClick={onRemoveWinner}
          className="sidebar-btn py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider col-span-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/30 text-white transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-30 disabled:pointer-events-none"
          title={winnerName ? `Remove last winner: ${winnerName}` : 'No winner chosen yet'}
        >
          <UserX size={12} />
          Remove Last Winner
        </button>
      </div>
    </div>
  );
}
