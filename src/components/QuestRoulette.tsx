import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Camera, Check, Clock, Pause, Play, RotateCw, Square } from 'lucide-react';
import { getDailyQuest, SIDE_QUESTS } from '../data/quests';
import { SideQuest } from '../types/quest';
import { sound } from '../utils/sound';

interface QuestRouletteProps {
  currentQuest: SideQuest;
  isCompleted: boolean;
  onSelectQuest: (quest: SideQuest) => void;
  onSelectDaily: () => void;
  onToggleComplete: () => void;
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M', cx, cy,
    'L', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
    'Z',
  ].join(' ');
}

function shortLabel(title: string): string {
  const cleaned = title.replace(/^THE\s+/i, '');
  const words = cleaned.split(' ');
  return words.slice(0, 2).join(' ');
}

export const QuestRoulette: React.FC<QuestRouletteProps> = ({
  currentQuest,
  isCompleted,
  onSelectQuest,
  onSelectDaily,
  onToggleComplete,
}) => {
  // 8 offline activities loaded into the roulette cylinder
  const wheelQuests = useMemo(() => SIDE_QUESTS.slice(0, 8), []);
  const sliceAngle = 360 / wheelQuests.length; // 45 deg

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [revealed, setRevealed] = useState(true);
  const [revealKey, setRevealKey] = useState(0);

  const [sessionActive, setSessionActive] = useState(false);
  const [sessionPaused, setSessionPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const spinTimeoutRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);

  const dailyId = getDailyQuest().id;
  const isDaily = currentQuest.id === dailyId;

  useEffect(() => {
    setSessionActive(false);
    setSessionPaused(false);
    setElapsedSec(0);
  }, [currentQuest.id]);

  useEffect(() => {
    if (!sessionActive || sessionPaused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionActive, sessionPaused]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
      if (tickIntervalRef.current) window.clearInterval(tickIntervalRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (isSpinning) return;

    // Pick a winning chamber (avoid repeating the exact same one)
    const currentIdx = wheelQuests.findIndex((q) => q.id === currentQuest.id);
    let winIdx = Math.floor(Math.random() * wheelQuests.length);
    if (winIdx === currentIdx) {
      winIdx = (winIdx + 1 + Math.floor(Math.random() * (wheelQuests.length - 1))) % wheelQuests.length;
    }

    const winner = wheelQuests[winIdx];
    const targetMod = (360 - winIdx * sliceAngle) % 360;
    const currentMod = rotation % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + 1440 + delta; // 4 full spins + exact landing

    setIsSpinning(true);
    setRevealed(false);
    setRotation(nextRotation);

    // Mechanical roulette ticks while spinning
    let tickCount = 0;
    tickIntervalRef.current = window.setInterval(() => {
      tickCount += 1;
      sound.playTick(520 + (tickCount % 4) * 55);
      if (tickCount >= 14 && tickIntervalRef.current) {
        window.clearInterval(tickIntervalRef.current);
      }
    }, 145);

    spinTimeoutRef.current = window.setTimeout(() => {
      if (tickIntervalRef.current) window.clearInterval(tickIntervalRef.current);
      setIsSpinning(false);
      onSelectQuest(winner);
      setRevealed(true);
      setRevealKey((k) => k + 1);
      sound.playDrop();
    }, 2350);
  };

  const handleFinishSession = () => {
    setSessionActive(false);
    setSessionPaused(false);
    if (!isCompleted) {
      onToggleComplete();
    }
  };

  return (
    <div className="rounded-3xl bg-sq-mist text-sq-ink p-5 sm:p-8 flex flex-col justify-between h-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-xs font-mono uppercase tracking-wider text-sq-ink-muted font-semibold">
          Offline Roulette
        </span>
        <button
          onClick={() => {
            onSelectDaily();
            setRevealed(true);
            setRevealKey((k) => k + 1);
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors ${
            isDaily
              ? 'bg-sq-wine text-sq-white border-sq-wine font-semibold'
              : 'bg-sq-white text-sq-wine border-sq-wine/30 hover:bg-sq-wine hover:text-sq-white'
          }`}
        >
          <Calendar className="w-3 h-3" />
          {isDaily ? "Today's Quest" : 'Daily Drop'}
        </button>
      </div>

      {/* Interactive Russian Roulette Wheel */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-[250px] h-[250px] sm:w-[280px] sm:h-[280px] flex items-center justify-center">
          {/* Top Pointer */}
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
            <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-sq-wine drop-shadow-md" />
          </div>

          {/* Spinning SVG Cylinder */}
          <div
            onClick={handleSpin}
            role="button"
            tabIndex={0}
            aria-label="Spin the offline activity roulette"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSpin();
              }
            }}
            className="w-full h-full cursor-pointer select-none rounded-full shadow-xl border-4 border-sq-bg"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? 'transform 2.35s cubic-bezier(0.12, 0.85, 0.15, 1)'
                : 'none',
            }}
          >
            <svg viewBox="0 0 300 300" className="w-full h-full rounded-full">
              {wheelQuests.map((q, idx) => {
                const startAngle = idx * sliceAngle - sliceAngle / 2;
                const endAngle = startAngle + sliceAngle;
                const fill =
                  idx % 3 === 0 ? '#44142C' : idx % 3 === 1 ? '#6A2444' : '#0C0C10';
                const midAngle = idx * sliceAngle;
                const labelPos = polarToCartesian(150, 150, 96, midAngle);

                return (
                  <g key={q.id}>
                    <path
                      d={describeWedge(150, 150, 150, startAngle, endAngle)}
                      fill={fill}
                      stroke="#E4E6EB"
                      strokeWidth="1.5"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill="#FFFFFF"
                      fontSize="8.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle - 90}, ${labelPos.x}, ${labelPos.y})`}
                    >
                      {shortLabel(q.title)}
                    </text>
                  </g>
                );
              })}
              <circle cx="150" cy="150" r="38" fill="#E4E6EB" stroke="#0C0C10" strokeWidth="3" />
            </svg>
          </div>

          {/* Center Trigger Button */}
          <button
            onClick={handleSpin}
            disabled={isSpinning}
            className="absolute z-10 w-[68px] h-[68px] rounded-full bg-sq-white hover:bg-sq-mist text-sq-ink font-display font-extrabold text-lg uppercase tracking-wide flex items-center justify-center shadow-lg border-2 border-sq-bg transition-transform active:scale-95 disabled:opacity-80"
          >
            {isSpinning ? '...' : 'PULL'}
          </button>
        </div>

        <p className="text-[11px] font-mono text-sq-ink-muted mt-3">
          {isSpinning ? 'Spinning the chamber...' : 'Tap the wheel or PULL to lock an offline activity'}
        </p>
      </div>

      {/* Animated Full Quest Reveal */}
      {revealed ? (
        <div
          key={revealKey}
          className="animate-quest-reveal mt-4 pt-5 border-t border-sq-ink/15"
        >
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-sq-ink mb-2.5 leading-[0.98]">
            {currentQuest.title}
          </h2>
          <p className="text-sm text-sq-ink-muted leading-relaxed mb-5">
            {currentQuest.prompt}
          </p>

          {/* Live Offline Session Bar (when active) */}
          {sessionActive && (
            <div className="mb-4 rounded-2xl bg-sq-plum text-sq-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-sq-white animate-pulse" />
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-sq-mist">
                    Offline Session Active — Put Phone Down
                  </div>
                  <div className="font-mono font-bold text-2xl tracking-wider">
                    {formatElapsed(elapsedSec)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSessionPaused((p) => !p)}
                  className="p-2 rounded-full bg-sq-bg/60 hover:bg-sq-wine text-sq-white transition-colors"
                  aria-label={sessionPaused ? 'Resume timer' : 'Pause timer'}
                >
                  {sessionPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleFinishSession}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sq-white text-sq-plum font-mono font-semibold text-xs uppercase hover:bg-sq-mist transition-colors"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Finish &amp; Verify
                </button>
              </div>
            </div>
          )}

          {/* Pill Stats */}
          <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sq-white text-sq-ink font-medium">
              <Clock className="w-3.5 h-3.5 text-sq-wine" />
              {currentQuest.timeEstimate} OFFLINE
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sq-plum text-sq-white font-medium">
              +{currentQuest.xp} XP
            </span>
          </div>

          {/* Proof Suggestion */}
          <div className="flex items-start gap-2 text-xs text-sq-ink-muted mb-5">
            <Camera className="w-4 h-4 text-sq-wine shrink-0 mt-0.5" />
            <span>
              <strong className="text-sq-ink font-semibold">Proof of life:</strong>{' '}
              {currentQuest.proofIdea}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleSpin}
              disabled={isSpinning}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-sq-bg hover:bg-sq-plum text-sq-white font-mono font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
              Spin Again
            </button>

            {!sessionActive && !isCompleted && (
              <button
                onClick={() => setSessionActive(true)}
                className="px-4 py-3 rounded-full bg-sq-wine hover:bg-sq-plum text-sq-white font-mono font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start Timer
              </button>
            )}

            <button
              onClick={onToggleComplete}
              className={`px-4 py-3 rounded-full font-mono font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-colors ${
                isCompleted
                  ? 'bg-sq-wine border-sq-wine text-sq-white'
                  : 'bg-sq-white border-sq-ink/25 hover:border-sq-ink text-sq-ink'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isCompleted ? 'Verified IRL' : 'Mark Done'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 pt-6 pb-4 border-t border-sq-ink/15 text-center font-mono text-xs text-sq-ink-muted">
          Locking in your next offline activity...
        </div>
      )}
    </div>
  );
};
