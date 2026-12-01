import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ExternalLink,
  FileSpreadsheet,
  Heart,
  Layers,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SUBJECTS } from '../data/boards';
import { BoardClass } from '../types/board';
import BrandLogo from './BrandLogo';
import { UserProfile } from './AuthOnboarding';

interface LandingPageProps {
  onStartLogin: (presetClass?: BoardClass) => void;
  onOpenCommunity?: () => void;
  onQuickLogin?: (profile: UserProfile) => void;
  savedProfiles: UserProfile[];
}

function getDaysRemaining(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.max(
    0,
    Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  );
}

function BoardMascot() {
  return (
    <div className="relative inline-flex items-center justify-center animate-float-slow select-none">
      <svg
        className="w-7 h-7 text-blue-500 -mr-1 -mt-6"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 10L12 6M20 17L8 17M22 24L13 28"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-md"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M24 52C24 28 40 16 60 16C80 16 96 28 96 52V92C96 96 91 98 87 95L80 89C77 86 73 86 70 89L64 95C61 98 59 98 56 95L50 89C47 86 43 86 40 89L33 95C29 98 24 96 24 92V52Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="45" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        <ellipse cx="75" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        <circle cx="42.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="72.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="47.5" cy="57.5" r="1.4" fill="#60A5FA" />
        <circle cx="77.5" cy="57.5" r="1.4" fill="#60A5FA" />
        <ellipse cx="35" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        <ellipse cx="85" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        <path
          d="M55 64C57 67 63 67 65 64"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="-ml-2 -mt-12 bg-white border-2 border-blue-500 rounded-2xl rounded-bl-sm px-2.5 py-1.5 shadow-sm animate-float-reverse">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
      </div>
    </div>
  );
}

function HorizonScenery() {
  return (
    <>
      <svg
        className="hidden sm:block absolute top-24 left-[8%] w-24 h-12 text-white animate-float-slow pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      <svg
        className="hidden sm:block absolute top-20 right-[9%] w-28 h-14 text-white animate-float-reverse pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-2 left-4 w-44 h-28 pointer-events-none"
        viewBox="0 0 180 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 110C25 75 65 70 110 110H0Z" fill="#93C5FD" opacity="0.5" />
        <rect x="38" y="64" width="6" height="24" rx="2" fill="#1E3A8A" />
        <circle cx="41" cy="54" r="16" fill="#2563EB" />
        <circle cx="31" cy="60" r="11" fill="#3B82F6" />
        <rect x="70" y="72" width="5" height="18" rx="2" fill="#1E3A8A" />
        <circle cx="72.5" cy="65" r="12" fill="#60A5FA" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-2 right-4 w-48 h-28 pointer-events-none"
        viewBox="0 0 190 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M70 110C105 60 155 60 190 110H70Z" fill="#93C5FD" opacity="0.55" />
        <line x1="138" y1="40" x2="138" y2="74" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M138 41L158 47L138 53V41Z" fill="#F43F5E" />
        <circle cx="105" cy="78" r="11" fill="#3B82F6" />
      </svg>
    </>
  );
}

export default function LandingPage({
  onStartLogin,
  onOpenCommunity,
  onQuickLogin,
  savedProfiles,
}: LandingPageProps) {
  const [quickQuery, setQuickQuery] = useState('');
  const [previewClass, setPreviewClass] = useState<BoardClass>('12');
  const [previewSubjId, setPreviewSubjId] = useState<string>('c12-physics');
  const [teacherCopied, setTeacherCopied] = useState(false);

  const daysToStart = getDaysRemaining('2027-02-16');

  const previewSubjects = useMemo(
    () => SUBJECTS.filter((s) => s.classLevel === previewClass),
    [previewClass]
  );

  const activePreview = useMemo(
    () =>
      previewSubjects.find((s) => s.id === previewSubjId) || previewSubjects[0],
    [previewSubjects, previewSubjId]
  );

  const handlePreviewClass = (cls: BoardClass) => {
    setPreviewClass(cls);
    const first = SUBJECTS.find((s) => s.classLevel === cls);
    if (first) setPreviewSubjId(first.id);
  };

  const handleCopyTeacherLink = async () => {
    const url = `${window.location.origin}/?class=${previewClass}`;
    try {
      await navigator.clipboard.writeText(url);
      setTeacherCopied(true);
      setTimeout(() => setTeacherCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#0F172A]">
      {/* Minimal Navbar (No dead links) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#explore" className="hover:text-slate-900 transition-colors">
              Dates &amp; Marks
            </a>
            <a href="#cards" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            {onOpenCommunity && (
              <button
                type="button"
                onClick={onOpenCommunity}
                className="hover:text-slate-900 transition-colors"
              >
                Community
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {savedProfiles.length > 0 && onQuickLogin && (
              <button
                type="button"
                onClick={() => onQuickLogin(savedProfiles[0])}
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                @{savedProfiles[0].username}
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartLogin()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm"
            >
              <span>Get started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO */}
        <section className="relative flex flex-col items-center justify-center text-center px-4 pt-12 pb-16 sm:pt-16 sm:pb-20 overflow-hidden bg-white border-b border-slate-200/70">
          <HorizonScenery />

          <Sparkles className="hidden sm:block absolute top-16 left-[14%] w-5 h-5 text-blue-400 animate-pulse pointer-events-none" />
          <Heart className="hidden sm:block absolute top-32 right-[15%] w-4 h-4 text-rose-400 fill-rose-400 animate-float-slow pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <div className="text-xs font-semibold tracking-widest uppercase text-blue-600">
              CBSE 2027 · {daysToStart} days to go
            </div>

            <h1 className="font-display text-5xl sm:text-[64px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.02]">
              Boards,
              <br />
              <span className="text-blue-600">without the chaos.</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
              Check your 2027 exam dates, chapter marks, practicals, and CBSE sample papers—one calm step at a time.
            </p>

            <div className="pt-1">
              <BoardMascot />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onStartLogin();
              }}
              className="max-w-lg mx-auto bg-white rounded-2xl border-2 border-blue-200 p-1.5 pl-4 flex items-center gap-2 shadow-sm focus-within:border-blue-500 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Start your board plan..."
                className="flex-1 bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span className="hidden sm:inline">Get started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        {/* INSTANT VALUE WITHOUT SIGNUP: LIVE DATES, COUNTDOWN & MARKS */}
        <section id="explore" className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Check Dates &amp; Marks Instantly
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  Official CBSE 2027 Schedule
                </span>
                <span>· Last updated Dec 1, 2026</span>
                <a
                  href="https://www.cbse.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline"
                >
                  <span>cbse.gov.in</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
                {(['12', '10'] as BoardClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handlePreviewClass(cls)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      previewClass === cls
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Class {cls}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyTeacherLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                title="Share Class Link with Students"
              >
                {teacherCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Teacher Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Clickable Subject Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            {previewSubjects.slice(0, 8).map((s) => {
              const active = s.id === activePreview.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setPreviewSubjId(s.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>

          {/* Instant Preview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Code {activePreview.code}
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {activePreview.name}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold">
                  {getDaysRemaining(activePreview.examDate)} days left
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Exam Date
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {activePreview.examDateDisplay}
                  </div>
                  <div className="text-xs text-slate-500">{activePreview.examDay}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Marks Split
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {activePreview.theoryMarks} + {activePreview.practicalMarks}
                  </div>
                  <div className="text-xs text-slate-500">
                    Theory + {activePreview.practicalLabel}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartLogin(previewClass)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <span>Track My Chapters &amp; Save Progress</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-7 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Unit-wise Mark Distribution
              </div>
              <div className="divide-y divide-slate-100">
                {activePreview.marksDistribution.map((u) => (
                  <div
                    key={u.name}
                    className="py-2 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="text-slate-700 font-medium">{u.name}</span>
                    <span className="font-bold text-slate-900 shrink-0">
                      {u.marks} Marks
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* JAGGED HORIZON BAND WITH 3 FEATURE CARDS */}
        <section id="cards" className="relative bg-blue-600 mt-6 pt-10 pb-14 px-4 sm:px-6">
          <div className="absolute -top-8 inset-x-0 h-8 overflow-hidden pointer-events-none">
            <svg
              className="w-full h-full text-blue-600"
              preserveAspectRatio="none"
              viewBox="0 0 1200 40"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="0,40 40,12 85,32 130,8 180,30 230,10 285,34 340,6 395,28 450,12 510,34 565,8 620,30 680,10 735,34 795,6 850,28 910,12 965,34 1025,8 1085,30 1145,10 1200,32 1200,40" />
            </svg>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            <div className="text-center text-[11px] font-bold tracking-[0.2em] uppercase text-blue-100">
              Built for Class 12 &amp; Class 10
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  icon: Calendar,
                  title: 'Track & Streak',
                  desc: 'Per-subject progress bars, chapters left, and calm daily streaks.',
                },
                {
                  icon: Layers,
                  title: 'Theory & Practicals',
                  desc: 'Chapter-wise mark distribution, practical checklists, and online project support.',
                },
                {
                  icon: FileSpreadsheet,
                  title: 'Official Papers & Cards',
                  desc: 'Direct CBSE sample & past papers plus shareable WhatsApp/Story progress cards.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => onStartLogin()}
                  className="group bg-white rounded-2xl p-5 sm:p-6 text-left shadow-lg shadow-blue-950/15 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900">{title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 group-hover:gap-2.5 transition-all">
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
