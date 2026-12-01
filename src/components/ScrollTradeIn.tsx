import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SIDE_QUESTS } from '../data/quests';
import { SideQuest } from '../types/quest';
import { sound } from '../utils/sound';

interface ScrollTradeInProps {
  onSelectMatchedQuest: (quest: SideQuest) => void;
}

const SCROLL_TIERS = [
  { label: '15m', maxMin: 20, message: 'Trade 15m of autopilot for a quiet real-world ritual.' },
  { label: '30m', maxMin: 35, message: 'Trade 30m of scrolling for a story you will remember.' },
  { label: '1h', maxMin: 60, message: 'An hour offline is enough for a local expedition.' },
  { label: '2h+', maxMin: 999, message: 'Step away from the screen. Full-length reset.' },
];

export const ScrollTradeIn: React.FC<ScrollTradeInProps> = ({ onSelectMatchedQuest }) => {
  const [activeTier, setActiveTier] = useState<string | null>(null);

  const handleTradeIn = (tier: (typeof SCROLL_TIERS)[number]) => {
    sound.playDrop();
    setActiveTier(tier.label);
    const matching = SIDE_QUESTS.filter((q) =>
      tier.maxMin >= 60 ? q.minutesReclaimed >= 35 : q.minutesReclaimed <= tier.maxMin
    );
    const pool = matching.length > 0 ? matching : SIDE_QUESTS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelectMatchedQuest(picked);
  };

  const currentMsg =
    SCROLL_TIERS.find((t) => t.label === activeTier)?.message ||
    'Trade wasted scroll time for a matched offline quest.';

  return (
    <div
      id="trade-in"
      className="rounded-3xl bg-sq-plum border border-sq-wine/50 p-6 flex flex-col justify-between h-full text-sq-white"
    >
      <div>
        <div className="font-display font-extrabold text-4xl uppercase tracking-tight text-sq-white mb-1.5">
          Trade-In
        </div>
        <p className="text-xs text-sq-mist/90 leading-relaxed mb-4">
          {currentMsg}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SCROLL_TIERS.map((tier) => (
          <button
            key={tier.label}
            onClick={() => handleTradeIn(tier)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono transition-colors ${
              activeTier === tier.label
                ? 'bg-sq-white text-sq-plum font-semibold'
                : 'bg-sq-bg/60 text-sq-white border border-white/20 hover:bg-sq-wine'
            }`}
          >
            {tier.label}
            <ArrowRight className="w-3 h-3 opacity-80" />
          </button>
        ))}
      </div>
    </div>
  );
};
