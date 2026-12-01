import React from 'react';
import { ArrowRight, CheckCircle2, Film, Lock, MessageSquare, Sparkles, Users } from 'lucide-react';

interface ApplySectionProps {
  totalXp: number;
  hasApplied: boolean;
  onOpenApply: () => void;
}

const XP_THRESHOLD = 500;

export const ApplySection: React.FC<ApplySectionProps> = ({
  totalXp,
  hasApplied,
  onOpenApply,
}) => {
  const unlocked = totalXp >= XP_THRESHOLD;
  const remaining = Math.max(0, XP_THRESHOLD - totalXp);
  const progressPct = Math.min(100, Math.round((totalXp / XP_THRESHOLD) * 100));

  return (
    <section id="closed-club" className="rounded-3xl bg-sq-plum border border-sq-wine/60 p-6 sm:p-10 text-sq-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Closed Community Pitch */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sq-bg/60 border border-white/15 text-[11px] font-mono uppercase tracking-wider text-sq-mist">
            {unlocked ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-sq-white" />
                500+ XP Unlocked — Applications Open
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-sq-mist" />
                Closed Community • 500+ XP Required
              </>
            )}
          </div>

          <h2 className="font-display font-extrabold text-4xl sm:text-5xl uppercase tracking-tight leading-[0.95] text-sq-white">
            The Closed Offline Club.
          </h2>

          <p className="text-sm sm:text-base text-sq-mist leading-relaxed max-w-xl">
            Not a public feed. An invite-only circle for people who actually show up—doing real
            activities together, catching movies and live events, and having real conversations.
          </p>

          {/* 3 Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-2xl bg-sq-bg/50 border border-white/10 p-4">
              <Users className="w-4 h-4 text-sq-mist mb-2" />
              <div className="font-semibold text-sm text-sq-white mb-0.5">Group Quests</div>
              <div className="text-xs text-sq-mist/80">Fun IRL activities done together.</div>
            </div>

            <div className="rounded-2xl bg-sq-bg/50 border border-white/10 p-4">
              <Film className="w-4 h-4 text-sq-mist mb-2" />
              <div className="font-semibold text-sm text-sq-white mb-0.5">Movies &amp; Events</div>
              <div className="text-xs text-sq-mist/80">Screenings, gigs &amp; live nights.</div>
            </div>

            <div className="rounded-2xl bg-sq-bg/50 border border-white/10 p-4">
              <MessageSquare className="w-4 h-4 text-sq-mist mb-2" />
              <div className="font-semibold text-sm text-sq-white mb-0.5">Real Discussions</div>
              <div className="text-xs text-sq-mist/80">Debriefs in a closed circle.</div>
            </div>
          </div>
        </div>

        {/* Right: 500 XP Gate + Big Apply Now */}
        <div className="lg:col-span-5 rounded-3xl bg-sq-bg/80 border border-white/15 p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-sq-mist">YOUR SIDEQUEST XP</span>
              <span className="font-bold text-sq-white">
                {totalXp} / {XP_THRESHOLD} XP
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-sq-plum overflow-hidden mb-3">
              <div
                className="h-full bg-sq-white transition-all duration-500 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs font-mono text-sq-mist/85">
              {unlocked
                ? 'You have proven you touch grass. Your application pass is unlocked.'
                : `Earn ${remaining} more XP by completing side quests above to unlock Apply Now.`}
            </p>
          </div>

          {hasApplied ? (
            <div className="w-full py-4 px-5 rounded-full bg-sq-wine border border-white/20 text-sq-white font-mono font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Application Submitted
            </div>
          ) : (
            <button
              onClick={onOpenApply}
              disabled={!unlocked}
              className={`w-full py-4 px-6 rounded-full font-display font-extrabold text-2xl uppercase tracking-wide flex items-center justify-center gap-2.5 transition-all ${
                unlocked
                  ? 'bg-sq-white hover:bg-sq-mist text-sq-ink shadow-xl active:scale-[0.99]'
                  : 'bg-sq-plum/60 text-sq-mist/60 border border-white/10 cursor-not-allowed'
              }`}
            >
              {unlocked ? (
                <>
                  Apply Now
                  <ArrowRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Apply Now ({remaining} XP left)
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
