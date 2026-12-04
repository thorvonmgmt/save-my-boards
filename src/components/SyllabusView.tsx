import React, { useState } from 'react';
import { Check, Download, ImageDown } from 'lucide-react';
import { BoardClass, SubjectData } from '../types/board';
import { downloadStrategyCardPng } from '../utils/exportStrategyCard';
import BrandLogo from './BrandLogo';

interface SyllabusViewProps {
  classLevel: BoardClass;
  userSubjects: SubjectData[];
  isChecked: (id: string) => boolean;
  toggleCheck: (id: string) => void;
  theme: {
    primaryBg: string;
    primaryHover: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  };
}

const UNIT_PASTELS = [
  'bg-sky-50 text-sky-900',
  'bg-amber-50 text-amber-900',
  'bg-rose-50 text-rose-900',
  'bg-violet-50 text-violet-900',
  'bg-emerald-50 text-emerald-900',
  'bg-orange-50 text-orange-900',
];

export default function SyllabusView({
  classLevel,
  userSubjects,
  isChecked,
  toggleCheck,
  theme,
}: SyllabusViewProps) {
  const [filterId, setFilterId] = useState<string>('all');

  const visibleSubjects =
    filterId === 'all'
      ? userSubjects
      : userSubjects.filter((s) => s.id === filterId);

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <section className="space-y-5">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterId('all')}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
              filterId === 'all'
                ? `${theme.primaryBg} text-white border-transparent`
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            All Subjects
          </button>
          {userSubjects.map((s) => {
            const active = filterId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilterId(s.id)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                  active
                    ? `${theme.primaryBg} text-white border-transparent`
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              downloadStrategyCardPng({
                kind: 'weightage',
                classLevel,
                subjects: visibleSubjects,
              })
            }
            className="shrink-0 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
          >
            <ImageDown className="w-4 h-4 text-blue-600" />
            <span>Marks Map PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm`}
          >
            <Download className="w-4 h-4" />
            <span>Download Syllabus PDF</span>
          </button>
        </div>
      </div>

      {/* Branded Printable Syllabus Sheets */}
      <div className="space-y-8">
        {visibleSubjects.map((subj) => {
          const maxUnitMarks = Math.max(
            ...subj.syllabus.map((u) => u.marks),
            1
          );
          const totalChaps = subj.syllabus.reduce(
            (sum, u) => sum + u.chapters.length,
            0
          );
          const doneChaps = subj.syllabus.reduce(
            (sum, u) => sum + u.chapters.filter((c) => isChecked(c.id)).length,
            0
          );

          return (
            <div
              key={subj.id}
              className="relative bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm overflow-hidden break-inside-avoid"
            >
              {/* Subtle Brand Watermark */}
              <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.035]">
                <span className="font-display text-5xl sm:text-7xl font-extrabold tracking-tight text-slate-900 -rotate-12">
                  Save My Boards
                </span>
              </div>

              {/* Branded Sheet Header */}
              <div className="relative z-10 pb-4 mb-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                    Class {classLevel} {subj.name} Syllabus
                  </h1>
                  <div className="mt-1 font-mono text-xs text-slate-500">
                    Code {subj.code} · {subj.theoryMarks} Theory + {subj.practicalMarks}{' '}
                    {subj.practicalLabel} · Exam {subj.examDateDisplay} · {doneChaps}/
                    {totalChaps} Done
                  </div>
                </div>

                <BrandLogo accentClass={theme.primaryText} size="sm" />
              </div>

              {/* Structured Matrix Table with Color-Coded Unit Bands & Bar Graph */}
              <div className="relative z-10 rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3 w-36 border-r border-slate-200">
                        Unit
                      </th>
                      <th className="py-2.5 px-4 border-r border-slate-200">
                        Chapters &amp; Topics
                      </th>
                      <th className="py-2.5 px-3 w-20 text-center border-r border-slate-200">
                        Theory
                      </th>
                      <th className="py-2.5 px-3 w-40">Weightage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {subj.syllabus.map((unit, uIdx) => {
                      const pastel = UNIT_PASTELS[uIdx % UNIT_PASTELS.length];
                      const barPct = Math.max(
                        12,
                        Math.round((unit.marks / maxUnitMarks) * 100)
                      );

                      return unit.chapters.map((chap, cIdx) => {
                        const checked = isChecked(chap.id);
                        return (
                          <tr
                            key={chap.id}
                            className="hover:bg-slate-50/60 transition-colors"
                          >
                            {cIdx === 0 && (
                              <td
                                rowSpan={unit.chapters.length}
                                className={`p-3 border-r border-slate-200 align-middle text-xs font-bold leading-snug ${pastel}`}
                              >
                                {unit.unit}
                              </td>
                            )}

                            <td className="py-2.5 px-4 border-r border-slate-200">
                              <button
                                type="button"
                                onClick={() => toggleCheck(chap.id)}
                                className="w-full flex items-center gap-2.5 text-left"
                              >
                                <span
                                  className={`no-print w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                                    checked
                                      ? `${theme.primaryBg} border-transparent text-white`
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {checked && (
                                    <Check className="w-3 h-3 stroke-[2.5]" />
                                  )}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm font-medium ${
                                    checked
                                      ? 'line-through text-slate-400'
                                      : 'text-slate-800'
                                  }`}
                                >
                                  {chap.title}
                                </span>
                              </button>
                            </td>

                            {cIdx === 0 && (
                              <>
                                <td
                                  rowSpan={unit.chapters.length}
                                  className="p-3 border-r border-slate-200 text-center font-mono text-xs font-bold text-slate-700 align-middle"
                                >
                                  {unit.marks}M
                                </td>

                                <td
                                  rowSpan={unit.chapters.length}
                                  className="p-2.5 align-middle"
                                >
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-5 bg-slate-100 rounded overflow-hidden">
                                      <div
                                        className="h-full bg-rose-500/85 rounded-r transition-all"
                                        style={{ width: `${barPct}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-xs font-bold text-slate-900 w-7 text-right">
                                      {unit.marks}
                                    </span>
                                  </div>
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      });
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
