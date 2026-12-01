import React, { useState } from 'react';
import { Check, ThumbsDown, ThumbsUp } from 'lucide-react';
import { submitFeedbackCloud } from '../lib/supabase';

interface FeedbackPromptProps {
  context: string;
  username?: string;
}

export default function FeedbackPrompt({ context, username }: FeedbackPromptProps) {
  const [choice, setChoice] = useState<'yes' | 'no' | null>(null);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const handleVote = (helpful: boolean) => {
    setChoice(helpful ? 'yes' : 'no');
    void submitFeedbackCloud({ helpful, context, username }).catch(() => {});
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setSent(true);
      return;
    }
    void submitFeedbackCloud({
      helpful: choice === 'yes',
      note: note.trim(),
      context,
      username,
    }).catch(() => {});
    setSent(true);
  };

  if (sent) {
    return (
      <div className="no-print rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-xs font-semibold text-emerald-800">
        <Check className="w-4 h-4" />
        <span>Thanks for your feedback!</span>
      </div>
    );
  }

  return (
    <div className="no-print rounded-2xl bg-white border border-slate-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="text-xs sm:text-sm font-semibold text-slate-700">
          Was this helpful?
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleVote(true)}
            className={`p-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
              choice === 'yes'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            aria-label="Helpful"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleVote(false)}
            className={`p-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
              choice === 'no'
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            aria-label="Not helpful"
          >
            <ThumbsDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {choice && (
        <form onSubmit={handleNoteSubmit} className="flex items-center gap-2 flex-1 max-w-sm">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Quick note (optional)..."
            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
}
