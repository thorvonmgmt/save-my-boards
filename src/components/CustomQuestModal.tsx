import React, { useState } from 'react';
import { X } from 'lucide-react';
import { VIBE_META } from '../data/quests';
import { QuestRarity, QuestVibe, SideQuest } from '../types/quest';
import { sound } from '../utils/sound';

interface CustomQuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (quest: SideQuest) => void;
}

const RARITIES: QuestRarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'];

export const CustomQuestModal: React.FC<CustomQuestModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vibe, setVibe] = useState<QuestVibe>('cozy');
  const [rarity, setRarity] = useState<QuestRarity>('RARE');
  const [chaosLevel, setChaosLevel] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [timeEstimate, setTimeEstimate] = useState('20 MIN');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) return;

    sound.playDrop();
    const xpMap: Record<QuestRarity, number> = {
      COMMON: 150,
      RARE: 280,
      EPIC: 420,
      LEGENDARY: 600,
      UNHINGED: 600,
    };

    const customQuest: SideQuest = {
      id: `SQ-${Math.floor(100 + Math.random() * 900)}`,
      title: title.trim().toUpperCase(),
      prompt: prompt.trim(),
      vibe,
      rarity,
      xp: xpMap[rarity],
      timeEstimate: timeEstimate.trim().toUpperCase() || '20 MIN',
      minutesReclaimed: 20,
      chaosLevel,
      proofIdea: 'Share a brief field note or photo after completing',
      isCustom: true,
    };

    onCreate(customQuest);
    setTitle('');
    setPrompt('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sq-bg/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-sq-mist text-sq-ink p-6 sm:p-7 relative shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-1.5 rounded-full text-sq-ink-muted hover:text-sq-ink hover:bg-sq-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-[11px] font-mono uppercase tracking-wider text-sq-wine font-semibold mb-1">
          // Propose a Quest
        </div>
        <h3 className="font-display font-extrabold text-3xl uppercase text-sq-ink mb-5">
          Create an Offline Invite
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-sq-ink-muted mb-1">Title</label>
            <input
              type="text"
              required
              maxLength={48}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. MORNING ESPRESSO WALK"
              className="w-full px-3.5 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-sm text-sq-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-sq-ink-muted mb-1">Prompt</label>
            <textarea
              required
              rows={3}
              maxLength={220}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the real-world activity..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-sm text-sq-ink resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-sq-ink-muted mb-1">Category</label>
              <select
                value={vibe}
                onChange={(e) => setVibe(e.target.value as QuestVibe)}
                className="w-full px-3 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-xs font-mono text-sq-ink"
              >
                {(Object.keys(VIBE_META) as QuestVibe[]).map((v) => (
                  <option key={v} value={v}>
                    {VIBE_META[v].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-sq-ink-muted mb-1">Tier</label>
              <select
                value={rarity}
                onChange={(e) => setRarity(e.target.value as QuestRarity)}
                className="w-full px-3 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-xs font-mono text-sq-ink"
              >
                {RARITIES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-sq-ink-muted mb-1">Time Offline</label>
              <input
                type="text"
                maxLength={12}
                value={timeEstimate}
                onChange={(e) => setTimeEstimate(e.target.value)}
                placeholder="20 MIN"
                className="w-full px-3 py-2 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-xs font-mono text-sq-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-sq-ink-muted mb-1">
                Intensity ({chaosLevel}/5)
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setChaosLevel(lvl)}
                    className={`w-7 h-7 rounded-full text-xs font-mono border transition-colors ${
                      lvl <= chaosLevel
                        ? 'bg-sq-plum text-sq-white border-sq-plum font-semibold'
                        : 'bg-sq-white border-sq-ink/15 text-sq-ink-muted'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-sq-plum hover:bg-sq-wine text-sq-white font-mono font-semibold text-xs uppercase tracking-wider transition-colors"
          >
            Create Shareable Quest →
          </button>
        </form>
      </div>
    </div>
  );
};
