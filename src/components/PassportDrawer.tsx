import React from 'react';
import { Trash2, X } from 'lucide-react';
import { getRankTitle, VIBE_META } from '../data/quests';
import { CompletedQuest, SideQuest } from '../types/quest';

interface PassportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  totalXp: number;
  completedQuests: CompletedQuest[];
  onSelectQuest: (quest: SideQuest) => void;
  onClearHistory: () => void;
}

export const PassportDrawer: React.FC<PassportDrawerProps> = ({
  isOpen,
  onClose,
  totalXp,
  completedQuests,
  onSelectQuest,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const rank = getRankTitle(totalXp);
  const progressPct = Math.min(100, Math.round((totalXp / rank.nextXp) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-sq-bg/75 backdrop-blur-sm">
      <div className="w-full max-w-md bg-sq-mist text-sq-ink border-l border-white/30 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-sq-ink/15 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-sq-wine font-semibold">
              // Member Passport
            </div>
            <h3 className="font-display font-extrabold text-3xl uppercase text-sq-ink">
              Offline Log
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close passport"
            className="p-1.5 rounded-full text-sq-ink-muted hover:text-sq-ink hover:bg-sq-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Rank Summary */}
        <div className="p-6 border-b border-sq-ink/15 bg-sq-white/70">
          <div className="flex items-center justify-between mb-2.5 font-mono text-xs">
            <span className="text-sq-plum font-semibold">{rank.title}</span>
            <span className="text-sq-ink font-bold">{totalXp} XP</span>
          </div>
          <div className="w-full h-2 rounded-full bg-sq-ink/15 overflow-hidden mb-2.5">
            <div
              className="h-full bg-sq-wine transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-sq-ink-muted">
            <span>{completedQuests.length} completed</span>
            <span>Next: {rank.nextTitle} ({rank.nextXp} XP)</span>
          </div>
        </div>

        {/* Completed List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {completedQuests.length === 0 ? (
            <div className="text-center py-14 text-sq-ink-muted font-mono text-xs leading-relaxed">
              No quests logged yet.
              <br />
              Complete a quest offline to record your proof of life.
            </div>
          ) : (
            completedQuests.map((item, idx) => {
              const vibe = VIBE_META[item.quest.vibe];
              return (
                <button
                  key={`${item.quest.id}-${idx}`}
                  onClick={() => {
                    onSelectQuest(item.quest);
                    onClose();
                  }}
                  className="w-full text-left p-4 rounded-2xl bg-sq-white border border-sq-ink/10 hover:border-sq-wine transition-colors"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                    <span className="text-sq-ink-muted">
                      {vibe.label} • {item.quest.id}
                    </span>
                    <span className="text-sq-wine font-semibold">+{item.quest.xp} XP</span>
                  </div>
                  <div className="font-semibold text-sm text-sq-ink">
                    {item.quest.title}
                  </div>
                  {item.note && (
                    <div className="text-xs text-sq-ink-muted mt-1 truncate">
                      “{item.note}”
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {completedQuests.length > 0 && (
          <div className="p-4 border-t border-sq-ink/15">
            <button
              onClick={onClearHistory}
              className="w-full py-2.5 rounded-full border border-sq-ink/25 hover:border-sq-wine text-sq-ink-muted hover:text-sq-wine font-mono text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
