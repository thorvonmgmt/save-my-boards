import React from 'react';
import { BookOpen, Plus, Volume2, VolumeX } from 'lucide-react';
import { Logo } from './Logo';

interface NavbarProps {
  totalXp: number;
  completedCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPassport: () => void;
  onOpenCustom: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalXp,
  completedCount,
  muted,
  onToggleMute,
  onOpenPassport,
  onOpenCustom,
}) => {
  return (
    <div className="sticky top-2.5 z-40 px-3 sm:px-6 flex justify-center">
      <header className="w-full max-w-5xl rounded-full bg-sq-mist border border-white/40 px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2 shadow-xl">
        <Logo />

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-sq-ink-muted">
          <a
            href="#quest-studio"
            className="px-3.5 py-1.5 rounded-full bg-sq-bg text-sq-white font-semibold"
          >
            Quests
          </a>
          <a
            href="#story-memo"
            className="px-3 py-1.5 rounded-full hover:bg-sq-white text-sq-ink transition-colors"
          >
            Story Memo
          </a>
          <a
            href="#closed-club"
            className="px-3 py-1.5 rounded-full hover:bg-sq-white text-sq-ink transition-colors"
          >
            Apply
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          <a
            href="#closed-club"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-sq-white text-[11px] font-mono text-sq-ink hover:bg-sq-white/80 transition-colors"
            title="500 XP unlocks Apply Now"
          >
            <span className="font-bold text-sq-wine">{totalXp}</span>
            <span className="text-sq-ink-muted">/ 500 XP</span>
          </a>

          <button
            onClick={onOpenCustom}
            aria-label="Propose Quest"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full border border-sq-ink/25 hover:bg-sq-white text-xs font-medium text-sq-ink transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-sq-wine" />
            <span className="hidden sm:inline">Propose</span>
          </button>

          <button
            onClick={onOpenPassport}
            aria-label="Passport"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sq-plum hover:bg-sq-wine text-xs font-medium text-sq-white transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Passport</span>
            {completedCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-mono rounded-full bg-sq-white text-sq-plum font-bold">
                {completedCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="p-1.5 sm:p-2 rounded-full hover:bg-sq-white text-sq-ink transition-colors"
            title={muted ? 'Unmute SFX' : 'Mute SFX'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>
    </div>
  );
};
