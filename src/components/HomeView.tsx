import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  FileText,
  Flame,
  Layers,
  MessageSquare,
} from 'lucide-react';
import { BoardMascot, HorizonScenery } from './BoardMascot';

interface HomeViewProps {
  username: string;
  isGuest: boolean;
  classLevel: '12' | '10';
  daysToFirstExam: number;
  doneChapters: number;
  totalChapters: number;
  streak: number;
  onNavigate: (
    target: 'subjects' | 'practicals' | 'calendar' | 'syllabus' | 'papers' | 'timer' | 'community'
  ) => void;
  onSignIn?: () => void;
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr >= 5 && hr < 12) return 'good morning';
  if (hr >= 12 && hr < 17) return 'good afternoon';
  return 'good evening';
}

export default function HomeView({
  username,
  isGuest,
  classLevel,
  daysToFirstExam,
  doneChapters,
  totalChapters,
  streak,
  onNavigate,
  onSignIn,
}: HomeViewProps) {
  const greeting = getGreeting();
  const pct =
    totalChapters > 0 ? Math.round((doneChapters / totalChapters) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Guest Save-Progress Prompt */}
      {isGuest && onSignIn && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-slate-800">
            You&apos;re exploring as a guest. Sign in with Google to save &amp; sync your progress across devices.
          </span>
          <button
            type="button"
            onClick={onSignIn}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <span>Sign in with Google</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mascot Greeting Hero (Matching Landing Page Style) */}
      <section className="relative bg-white rounded-3xl border border-slate-200 px-4 py-10 sm:py-14 text-center overflow-hidden shadow-sm">
        <HorizonScenery />

        <div className="relative z-10 max-w-xl mx-auto space-y-5">
          <div className="text-xs font-semibold tracking-widest uppercase text-blue-600">
            Class {classLevel} · CBSE 2027
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.08]">
            Hey {username},
            <br />
            <span className="text-blue-600">{greeting}.</span>
          </h1>

          <div className="py-1">
            <BoardMascot />
          </div>

          {/* 3 Calm Progress Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <div className="px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800">
              <span className="text-blue-600">{daysToFirstExam}</span> days to boards
            </div>
            <div className="px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800">
              <span className="text-blue-600">{pct}%</span> syllabus ({doneChapters}/
              {totalChapters})
            </div>
            <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-800 inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              <span>{streak}d streak</span>
            </div>
          </div>
        </div>
      </section>

      {/* Blue Horizon Action Grid */}
      <section className="relative bg-blue-600 rounded-3xl p-5 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              tab: 'subjects' as const,
              icon: Layers,
              title: 'Subjects & Marks',
              desc: 'Theory chapters, unit marks, and practical checklists.',
            },
            {
              tab: 'practicals' as const,
              icon: FileText,
              title: 'Practicals & Projects',
              desc: 'Internal assessment splits and online written project help.',
            },
            {
              tab: 'calendar' as const,
              icon: Calendar,
              title: 'Exam Calendar',
              desc: 'Agenda, month, and day countdown views.',
            },
            {
              tab: 'syllabus' as const,
              icon: BookOpen,
              title: 'Syllabus Matrix',
              desc: 'Color-coded weightage bars & downloadable PDF.',
            },
            {
              tab: 'papers' as const,
              icon: FileSpreadsheet,
              title: 'CBSE Papers',
              desc: 'Official 2026–27 sample papers & past year archive.',
            },
            {
              tab: 'community' as const,
              icon: MessageSquare,
              title: 'Student Community',
              desc: 'Apply to join your Class 12 or Class 10 WhatsApp group.',
            },
          ].map(({ tab, icon: Icon, title, desc }) => (
            <button
              key={tab}
              type="button"
              onClick={() => onNavigate(tab)}
              className="group bg-white rounded-2xl p-5 text-left shadow-md shadow-blue-950/10 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:gap-2 transition-all">
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
