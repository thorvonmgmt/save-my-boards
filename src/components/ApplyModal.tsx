import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { sound } from '../utils/sound';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultHandle: string;
  totalXp: number;
  onSubmitted: () => void;
}

const INTERESTS = [
  'Group Activities IRL',
  'Movie Nights & Screenings',
  'Live Events & Gigs',
  'Deep Discussions',
];

export const ApplyModal: React.FC<ApplyModalProps> = ({
  isOpen,
  onClose,
  defaultHandle,
  totalXp,
  onSubmitted,
}) => {
  const [handle, setHandle] = useState(defaultHandle);
  const [city, setCity] = useState('');
  const [selectedInterest, setSelectedInterest] = useState(INTERESTS[0]);
  const [why, setWhy] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle.trim() || !city.trim()) return;
    sound.playComplete();
    setSubmitted(true);
    onSubmitted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sq-bg/85 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-sq-mist text-sq-ink p-6 sm:p-7 relative shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close application"
          className="absolute top-5 right-5 p-1.5 rounded-full text-sq-ink-muted hover:text-sq-ink hover:bg-sq-white"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-sq-plum text-sq-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-3xl uppercase text-sq-ink">
              You&apos;re On The List
            </h3>
            <p className="text-sm text-sq-ink-muted leading-relaxed">
              Your {totalXp} XP offline pass for <strong>{handle}</strong> ({city}) is logged.
              Share your IG Story Memo so your friends can unlock 500 XP and join too.
            </p>
            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-full bg-sq-bg text-sq-white font-mono font-semibold text-xs uppercase tracking-wider"
            >
              Back to Club
            </button>
          </div>
        ) : (
          <>
            <div className="text-[11px] font-mono uppercase tracking-wider text-sq-wine font-semibold mb-1">
              500+ XP Verified ({totalXp} XP)
            </div>
            <h3 className="font-display font-extrabold text-3xl uppercase text-sq-ink mb-4">
              Apply to the Closed Club
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-mono text-sq-ink-muted mb-1">
                    Instagram / Handle
                  </label>
                  <input
                    type="text"
                    required
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@you"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-sm text-sq-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-sq-ink-muted mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Mumbai / NYC"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-sm text-sq-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-sq-ink-muted mb-1.5">
                  Most Excited For
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {INTERESTS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSelectedInterest(item)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition-colors ${
                        selectedInterest === item
                          ? 'bg-sq-plum text-sq-white border-sq-plum'
                          : 'bg-sq-white text-sq-ink border-sq-ink/15 hover:border-sq-ink'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-sq-ink-muted mb-1">
                  Why leave the scroll?
                </label>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  placeholder="One line on what you want to do offline..."
                  className="w-full px-3.5 py-2 rounded-xl bg-sq-white border border-sq-ink/15 focus:border-sq-wine outline-none text-sm text-sq-ink resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-sq-plum hover:bg-sq-wine text-sq-white font-mono font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                Submit Application →
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
