import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Download,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Square,
  Timer,
  X,
} from 'lucide-react';
import { SubjectData } from '../types/board';
import { drawBoardBuddyOnCanvas } from '../utils/drawBoardBuddy';
import { MiniBoardBuddy } from './BoardMascot';

export interface StudySession {
  id: string;
  subject: string;
  activity: 'Sample Paper' | 'Lecture' | 'Revision' | 'Practical File';
  durationSec: number;
  date: string;
}

interface StudyTimerViewProps {
  username: string;
  classLevel: '12' | '10';
  daysToFirstExam: number;
  streak: number;
  userSubjects: SubjectData[];
  userEmail: string;
}

const ACTIVITIES = [
  'Sample Paper',
  'Lecture',
  'Revision',
  'Practical File',
] as const;

function formatDuration(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

function formatReadableDuration(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function StudyTimerView({
  username,
  classLevel,
  daysToFirstExam,
  streak,
  userSubjects,
  userEmail,
}: StudyTimerViewProps) {
  const storageKey = `save_my_boards_sessions_${userEmail}`;
  const [mode, setMode] = useState<'stopwatch' | 'timer'>('stopwatch');
  const [subject, setSubject] = useState(userSubjects[0]?.name || 'Physics');
  const [activity, setActivity] =
    useState<(typeof ACTIVITIES)[number]>('Sample Paper');

  const [timerPresetMin, setTimerPresetMin] = useState(45);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [remainingSec, setRemainingSec] = useState(45 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [sessions, setSessions] = useState<StudySession[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [shareSession, setShareSession] = useState<StudySession | null>(null);
  const [storyDataUrl, setStoryDataUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(sessions));
    } catch {
      // ignore
    }
  }, [sessions, storageKey]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      if (mode === 'stopwatch') {
        setElapsedSec((s) => s + 1);
      } else {
        setRemainingSec((s) => {
          if (s <= 1) {
            setIsRunning(false);
            return 0;
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode]);

  const handleModeSwitch = (nextMode: 'stopwatch' | 'timer') => {
    setIsRunning(false);
    setMode(nextMode);
    setElapsedSec(0);
    setRemainingSec(timerPresetMin * 60);
  };

  const handlePresetChange = (mins: number) => {
    setIsRunning(false);
    setTimerPresetMin(mins);
    setRemainingSec(mins * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSec(0);
    setRemainingSec(timerPresetMin * 60);
  };

  const handleFinishSession = () => {
    setIsRunning(false);
    const recordedSec =
      mode === 'stopwatch'
        ? Math.max(1, elapsedSec)
        : Math.max(1, timerPresetMin * 60 - remainingSec);

    const newSession: StudySession = {
      id: `${Date.now()}`,
      subject,
      activity,
      durationSec: recordedSec,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setSessions((prev) => [newSession, ...prev]);
    setShareSession(newSession);
    setElapsedSec(0);
    setRemainingSec(timerPresetMin * 60);
  };

  // Render 9:16 Instagram Story Strava-style Card PNG on canvas
  useEffect(() => {
    if (!shareSession || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1920;
    canvas.width = w;
    canvas.height = h;

    // Deep Slate-Ink Background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    // Inner Card Frame
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(64, 110, w - 128, h - 220, 56);
    ctx.fill();

    // Top Prominent Save My Boards Logo
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(128, 190, 96, 96, 26);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(154, 211, 44, 54, 7);
    ctx.fill();

    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(164, 240);
    ctx.lineTo(173, 250);
    ctx.lineTo(190, 230);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 48px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Save My Boards', 252, 252);

    // Activity Tag Pill
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(128, 370, 460, 68, 34);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(shareSession.activity.toUpperCase(), 168, 415);

    // Date & Subject
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Class ${classLevel}  ·  ${shareSession.date}`, 128, 535);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 92px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(shareSession.subject, 128, 645);

    // Strava Hero Stat: STUDY TIME
    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('STUDY TIME', 128, 800);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 154px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(formatReadableDuration(shareSession.durationSec), 122, 955);

    // Insightful 3-Metric Strava Grid
    const metrics = [
      { label: 'BOARDS IN', val: `${daysToFirstExam}d` },
      { label: 'STREAK', val: `${streak}d` },
      { label: 'SESSIONS', val: `${sessions.length}` },
    ];
    metrics.forEach((m, idx) => {
      const boxW = 260;
      const x = 128 + idx * (boxW + 22);
      const y = 1055;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, 175, 28);
      ctx.fill();

      ctx.fillStyle = '#94A3B8';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.label, x + 28, y + 58);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 62px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.val, x + 28, y + 135);
    });

    // Strava-style Focus Pace Waveform Bars
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FOCUS PACE', 128, 1325);

    const barHeights = [42, 68, 54, 92, 110, 84, 120, 96, 108, 76, 115, 98];
    barHeights.forEach((bh, i) => {
      const bx = 128 + i * 70;
      const by = 1485 - bh;
      ctx.fillStyle = i % 2 === 0 ? '#2563EB' : '#60A5FA';
      ctx.beginPath();
      ctx.roundRect(bx, by, 44, bh, 12);
      ctx.fill();
    });

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 1555);
    ctx.lineTo(w - 128, 1555);
    ctx.stroke();

    // Footer Username & URL
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`@${username}`, 128, 1645);

    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('savemyboards.vercel.app', 128, 1720);

    // Draw Board Buddy on Story Card
    drawBoardBuddyOnCanvas(ctx, 730, 1585, 1.85);

    setStoryDataUrl(canvas.toDataURL('image/png'));
  }, [shareSession, username, classLevel, daysToFirstExam, streak, sessions.length]);

  const currentDisplay =
    mode === 'stopwatch'
      ? formatDuration(elapsedSec)
      : formatDuration(remainingSec);

  const canFinish =
    mode === 'stopwatch'
      ? elapsedSec > 0
      : remainingSec < timerPresetMin * 60;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Main Timer / Stopwatch Card */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
          <MiniBoardBuddy className="w-10 h-10" />
          <div className="text-xs sm:text-sm font-semibold text-slate-700">
            {isRunning
              ? `Board Buddy is timing your ${subject} ${activity.toLowerCase()}...`
              : 'Pick a subject and start your session to create an Instagram Story card.'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70">
            <button
              type="button"
              onClick={() => handleModeSwitch('stopwatch')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'stopwatch'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Stopwatch</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('timer')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'timer'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>Timer</span>
            </button>
          </div>

          {mode === 'timer' && (
            <div className="flex items-center gap-1.5">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handlePresetChange(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    timerPresetMin === m
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subject & Activity Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800"
          >
            {userSubjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {ACTIVITIES.map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActivity(act)}
                className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                  activity === act
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        {/* Clock Display */}
        <div className="py-6 text-center space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            {subject} · {activity}
          </div>
          <div className="font-display text-6xl sm:text-7xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {currentDisplay}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white text-sm font-bold transition-all shadow-sm ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            aria-label="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {canFinish && (
            <button
              type="button"
              onClick={handleFinishSession}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors"
            >
              <Square className="w-4 h-4" />
              <span>Finish &amp; Share</span>
            </button>
          )}
        </div>
      </section>

      {/* Recorded Study Events (Strava-style feed) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Study Sessions</h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
            {sessions.length} Logged
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="py-8 text-center text-xs font-medium text-slate-400">
            Start the stopwatch or timer to log your first session
          </div>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {s.subject} · {s.activity}
                  </div>
                  <div className="text-xs text-slate-500">
                    {s.date} · {formatReadableDuration(s.durationSec)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShareSession(s)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Story Card</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Strava-style Story Share Modal */}
      {shareSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Share Study Session
              </h3>
              <button
                type="button"
                onClick={() => setShareSession(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <canvas ref={canvasRef} className="hidden" />
            {storyDataUrl && (
              <img
                src={storyDataUrl}
                alt="Study session story card"
                className="w-full max-h-[380px] object-contain rounded-xl border border-slate-200 bg-slate-900"
              />
            )}

            <div className="flex gap-2">
              <a
                href={storyDataUrl}
                download={`savemyboards-${shareSession.subject.toLowerCase()}.png`}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Story PNG</span>
              </a>
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.share({
                        title: 'Save My Boards',
                        text: `Just finished ${formatReadableDuration(
                          shareSession.durationSec
                        )} of ${shareSession.subject} (${shareSession.activity}) on Save My Boards!`,
                        url: window.location.origin,
                      });
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
