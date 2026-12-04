import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { BoardClass, SubjectData } from '../types/board';
import { downloadStrategyCardPng } from '../utils/exportStrategyCard';

interface CalendarViewProps {
  classLevel?: BoardClass;
  userSubjects: SubjectData[];
  onSelectSubject: (subjectId: string) => void;
  theme: {
    primaryBg: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  };
}

const CALENDAR_MONTHS = [
  { year: 2026, month: 11, short: 'DEC', label: 'December 2026' },
  { year: 2027, month: 0, short: 'JAN', label: 'January 2027' },
  { year: 2027, month: 1, short: 'FEB', label: 'February 2027' },
  { year: 2027, month: 2, short: 'MAR', label: 'March 2027' },
  { year: 2027, month: 3, short: 'APR', label: 'April 2027' },
];

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function getDaysRemaining(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

const SUBJECT_BADGE_COLORS = [
  'bg-rose-100 text-rose-700 border-rose-200',
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-cyan-100 text-cyan-800 border-cyan-200',
];

export default function CalendarView({
  classLevel = '12',
  userSubjects,
  onSelectSubject,
  theme,
}: CalendarViewProps) {
  const [calendarIdx, setCalendarIdx] = useState<number>(2); // FEB 2027
  const [viewType, setViewType] = useState<'M' | 'W' | 'D'>('W');

  const activeMonth = CALENDAR_MONTHS[calendarIdx];
  const daysInMonth = new Date(activeMonth.year, activeMonth.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(activeMonth.year, activeMonth.month, 1).getDay();

  const now = new Date();
  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

  const examByDate: Record<string, { subject: SubjectData; colorIdx: number }[]> = {};
  userSubjects.forEach((s, idx) => {
    if (!examByDate[s.examDate]) examByDate[s.examDate] = [];
    examByDate[s.examDate].push({
      subject: s,
      colorIdx: idx % SUBJECT_BADGE_COLORS.length,
    });
  });

  return (
    <div className="max-w-4xl mx-auto pt-4">
      {/* Tactile Ring-Bound Calendar Card */}
      <div className="relative bg-[#FAF8F5] rounded-3xl border border-stone-200/90 shadow-lg shadow-stone-200/60 overflow-visible">
        {/* Top Metallic Ring Binders */}
        <div className="absolute -top-3.5 inset-x-0 flex justify-around px-16 sm:px-28 pointer-events-none">
          {[0, 1].map((ring) => (
            <div
              key={ring}
              className="w-3.5 h-7 rounded-full bg-slate-300 border border-slate-400/70 shadow-sm"
            />
          ))}
        </div>

        {/* Calendar Header */}
        <div className="px-4 sm:px-6 pt-6 pb-4 border-b border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={calendarIdx === 0}
              onClick={() => setCalendarIdx((i) => Math.max(0, i - 1))}
              className="p-1.5 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-extrabold px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-rose-600 shadow-sm">
                {activeMonth.short}
              </span>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                {activeMonth.year}
              </span>
            </div>

            <button
              type="button"
              disabled={calendarIdx === CALENDAR_MONTHS.length - 1}
              onClick={() =>
                setCalendarIdx((i) => Math.min(CALENDAR_MONTHS.length - 1, i + 1))
              }
              className="p-1.5 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadStrategyCardPng({
                  kind: 'datesheet',
                  classLevel,
                  subjects: userSubjects,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-slate-700 text-xs font-bold shadow-sm transition-colors"
              title="Download branded Date Sheet PNG"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Date Sheet PNG</span>
            </button>

            {/* M | W | D Segmented Control */}
            <div className="inline-flex rounded-xl bg-stone-200/70 p-1 border border-stone-200">
            {(['M', 'W', 'D'] as const).map((mode) => {
              const active = viewType === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewType(mode)}
                  className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition-all ${
                    active
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
            </div>
          </div>
        </div>

        {/* MONTH VIEW (M) */}
        {viewType === 'M' && (
          <div className="bg-white rounded-b-3xl overflow-hidden">
            <div className="grid grid-cols-7 border-b border-stone-100 bg-stone-50/70">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-2 text-center font-mono text-[10px] sm:text-xs font-bold text-stone-400 tracking-wider"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-stone-100">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[64px] sm:min-h-[92px] bg-stone-50/30"
                />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = toIsoDate(activeMonth.year, activeMonth.month, day);
                const exams = examByDate[iso] || [];
                const isToday = iso === todayIso;
                const isPracticalWindow = iso >= '2027-01-01' && iso <= '2027-02-13';

                return (
                  <div
                    key={iso}
                    className={`min-h-[64px] sm:min-h-[92px] p-1 sm:p-2 flex flex-col gap-1 ${
                      isToday
                        ? 'bg-amber-50/80'
                        : isPracticalWindow
                        ? 'bg-amber-50/25'
                        : 'bg-white'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] sm:text-xs font-bold w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full ${
                        isToday ? `${theme.primaryBg} text-white` : 'text-slate-700'
                      }`}
                    >
                      {day}
                    </span>

                    {exams.map(({ subject, colorIdx }) => (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => onSelectSubject(subject.id)}
                        className={`w-full text-left px-1.5 py-1 rounded-lg border text-[10px] sm:text-xs font-bold truncate transition-transform hover:scale-[1.02] ${SUBJECT_BADGE_COLORS[colorIdx]}`}
                      >
                        {subject.name}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* WEEK / AGENDA VIEW (W) & DAY COUNTDOWN VIEW (D) */}
        {(viewType === 'W' || viewType === 'D') && (
          <div className="bg-white rounded-b-3xl p-4 sm:p-6 divide-y divide-stone-100">
            {userSubjects.map((s, idx) => {
              const rem = getDaysRemaining(s.examDate);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSubject(s.id)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-50/70 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                        SUBJECT_BADGE_COLORS[idx % SUBJECT_BADGE_COLORS.length]
                      }`}
                    >
                      {s.examDateDisplay}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {s.name}
                      </div>
                      {viewType === 'D' && (
                        <div className="font-mono text-xs text-slate-500">
                          {s.examDay} · {s.examTime} · Code {s.code}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className={`font-mono text-xs font-bold shrink-0 ${theme.primaryText}`}>
                    {rem > 0 ? `${rem}d left` : 'Done'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
