import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  Heart,
  Layers,
  Sparkles,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { UserProfile } from './AuthOnboarding';

interface LandingPageProps {
  onStartLogin: () => void;
  onOpenCommunity?: () => void;
  onQuickLogin?: (profile: UserProfile) => void;
  savedProfiles: UserProfile[];
}

function getDaysToBoards(): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(2027, 1, 16);
  return Math.max(
    0,
    Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  );
}

/* Cute animated Board Buddy mascot inspired by the reference */
function BoardMascot() {
  return (
    <div className="relative inline-flex items-center justify-center animate-float-slow select-none">
      {/* Left excitement lines */}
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

      {/* Mascot Body (Cute Paper/Notebook Buddy) */}
      <svg
        className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-md"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Wavy bottom paper/ghost silhouette */}
        <path
          d="M24 52C24 28 40 16 60 16C80 16 96 28 96 52V92C96 96 91 98 87 95L80 89C77 86 73 86 70 89L64 95C61 98 59 98 56 95L50 89C47 86 43 86 40 89L33 95C29 98 24 96 24 92V52Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Big glossy eyes */}
        <ellipse cx="45" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        <ellipse cx="75" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        {/* Eye sparkles */}
        <circle cx="42.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="72.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="47.5" cy="57.5" r="1.4" fill="#60A5FA" />
        <circle cx="77.5" cy="57.5" r="1.4" fill="#60A5FA" />
        {/* Rosy cheeks */}
        <ellipse cx="35" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        <ellipse cx="85" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        {/* Cute tiny smile */}
        <path
          d="M55 64C57 67 63 67 65 64"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Right speech bubble with heart/A+ */}
      <div className=" -ml-2 -mt-12 bg-white border-2 border-blue-500 rounded-2xl rounded-bl-sm px-2.5 py-1.5 shadow-sm animate-float-reverse">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
      </div>
    </div>
  );
}

/* Soft stylized clouds & horizon hills */
function HorizonScenery() {
  return (
    <>
      {/* Left Cloud */}
      <svg
        className="hidden sm:block absolute top-24 left-[8%] w-24 h-12 text-white/90 animate-float-slow pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      {/* Right Cloud */}
      <svg
        className="hidden sm:block absolute top-20 right-[9%] w-28 h-14 text-white/90 animate-float-reverse pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      {/* Left Mini Tree & Hill */}
      <svg
        className="hidden md:block absolute bottom-2 left-4 w-44 h-28 pointer-events-none"
        viewBox="0 0 180 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 110C25 75 65 70 110 110H0Z" fill="#93C5FD" opacity="0.6" />
        <rect x="38" y="64" width="6" height="24" rx="2" fill="#1E3A8A" />
        <circle cx="41" cy="54" r="16" fill="#2563EB" />
        <circle cx="31" cy="60" r="11" fill="#3B82F6" />
        <rect x="70" y="72" width="5" height="18" rx="2" fill="#1E3A8A" />
        <circle cx="72.5" cy="65" r="12" fill="#60A5FA" />
      </svg>

      {/* Right Mini Hill & Flag */}
      <svg
        className="hidden md:block absolute bottom-2 right-4 w-48 h-28 pointer-events-none"
        viewBox="0 0 190 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M70 110C105 60 155 60 190 110H70Z" fill="#93C5FD" opacity="0.65" />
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
  const daysToStart = getDaysToBoards();

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartLogin();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#0F172A]">
      {/* Minimal Centered Navbar */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#cards" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#cards" className="hover:text-slate-900 transition-colors">
              Practicals
            </a>
            {onOpenCommunity ? (
              <button
                type="button"
                onClick={onOpenCommunity}
                className="hover:text-slate-900 transition-colors"
              >
                Community
              </button>
            ) : (
              <a href="#cards" className="hover:text-slate-900 transition-colors">
                Community
              </a>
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
              onClick={onStartLogin}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm"
            >
              <span>Get started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* CENTERED HERO */}
      <main className="flex-1 flex flex-col">
        <section className="relative flex-1 flex flex-col items-center justify-center text-center px-4 pt-12 pb-20 sm:pt-16 sm:pb-24 overflow-hidden">
          <HorizonScenery />

          {/* Floating Sparkles */}
          <Sparkles className="hidden sm:block absolute top-16 left-[14%] w-5 h-5 text-blue-400 animate-pulse pointer-events-none" />
          <Heart className="hidden sm:block absolute top-32 right-[15%] w-4 h-4 text-rose-400 fill-rose-400 animate-float-slow pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <div className="font-mono text-xs font-semibold tracking-widest uppercase text-blue-600">
              CBSE 2027 · {daysToStart} days to go
            </div>

            <h1 className="font-display text-5xl sm:text-[64px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.02]">
              Boards,
              <br />
              <span className="text-blue-600">without the chaos.</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
              Datesheet, chapter marks, practicals, sample papers, and student community—organized for your exact subjects.
            </p>

            {/* Cute Mascot */}
            <div className="pt-2 pb-1">
              <BoardMascot />
            </div>

            {/* Interactive Action Pill */}
            <form
              onSubmit={handleQuickSubmit}
              className="max-w-lg mx-auto bg-white rounded-2xl border-2 border-blue-200/80 p-1.5 pl-4 flex items-center gap-2 shadow-lg shadow-blue-900/5 focus-within:border-blue-500 transition-colors"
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
                <span className="hidden sm:inline">Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        {/* JAGGED HORIZON BAND WITH 3 FEATURE CARDS */}
        <section id="cards" className="relative bg-blue-600 pt-10 pb-14 px-4 sm:px-6">
          {/* Jagged Mountain Ridge SVG Top */}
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
            <div className="text-center font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-blue-100">
              Built for Class 12 &amp; Class 10
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  icon: Calendar,
                  title: 'Plan & Track',
                  desc: 'All 2027 CBSE exam dates, live countdowns, and your personal subject to-do list.',
                },
                {
                  icon: Layers,
                  title: 'Theory & Practicals',
                  desc: 'Chapter-wise mark distribution, practical checklists, and online project support.',
                },
                {
                  icon: FileSpreadsheet,
                  title: 'Papers & Community',
                  desc: 'Official CBSE sample papers, school pre-boards, and peer doubts in one feed.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <button
                  key={title}
                  type="button"
                  onClick={onStartLogin}
                  className="group bg-white rounded-2xl p-5 sm:p-6 text-left shadow-lg shadow-blue-950/15 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-bold text-slate-900">{title}</h2>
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
