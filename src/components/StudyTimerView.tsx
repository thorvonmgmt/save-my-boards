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

  // Render Strava-style Story Card PNG on canvas
  useEffect(() => {
    if (!shareSession || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;

    // Deep Cobalt Brand Background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    // Subtle Accent Panel
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(64, 80, w - 128, h - 160, 48);
    ctx.fill();

    // Prominent Save My Boards Logo
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(128, 150, 88, 88, 24);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(152, 169, 40, 50, 6);
    ctx.fill();

    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(161, 196);
    ctx.lineTo(169, 205);
    ctx.lineTo(184, 187);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Save My Boards', 240, 210);

    // Activity Tag Pill
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(128, 310, 420, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(shareSession.activity.toUpperCase(), 164, 351);

    // Subject Title
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Class ${classLevel} · ${shareSession.date}`, 128, 460);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(shareSession.subject, 128, 565);

    // Strava-style Big Duration Stat
    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('STUDY TIME', 128, 700);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 132px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(formatReadableDuration(shareSession.durationSec), 124, 840);

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 950);
    ctx.lineTo(w - 128, 950);
    ctx.stroke();

    // Footer Username & URL
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`@${username}`, 128, 1040);

    ctx.fillStyle = '#60A5FA';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('savemyboards.vercel.app', 128, 1140);

    setStoryDataUrl(canvas.toDataURL('image/png'));
  }, [shareSession, username, classLevel]);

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
