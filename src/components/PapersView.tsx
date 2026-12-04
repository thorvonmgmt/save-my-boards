import React, { useState } from 'react';
import {
  Archive,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
} from 'lucide-react';
import { BoardClass, SubjectData } from '../types/board';
import {
  downloadStrategyCardPng,
  StrategyCardKind,
} from '../utils/exportStrategyCard';

interface PapersViewProps {
  classLevel: BoardClass;
  userSubjects: SubjectData[];
  checkedIds?: Record<string, boolean>;
  username?: string;
  theme: {
    primaryBg: string;
    primaryHover: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  };
}

const PAST_YEARS = ['2026', '2025', '2024', '2023'];

const OFFICIAL_SQP_URLS: Record<string, string> = {
  'c12-physics': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Physics-SQP.pdf',
  'c12-chemistry': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Chemistry-SQP.pdf',
  'c12-maths': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Maths-SQP.pdf',
  'c12-biology': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Biology-SQP.pdf',
  'c12-cs': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/ComputerScience-SQP.pdf',
  'c12-english': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/EnglishCore-SQP.pdf',
  'c12-accountancy': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Accountancy-SQP.pdf',
  'c12-economics': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Economics-SQP.pdf',
  'c12-bst': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/BusinessStudies-SQP.pdf',
  'c12-pe': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/PhysicalEducation-SQP.pdf',
  'c12-history': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/History-SQP.pdf',
  'c12-polsci': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/PolSci-SQP.pdf',
  'c12-ip': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/InformaticsPractices-SQP.pdf',
  'c12-applied-maths': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Applied-Maths-SQP.pdf',
  'c12-geography': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Geography-SQP.pdf',
  'c12-psychology': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Psychology-SQP.pdf',
  'c12-sociology': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Sociology-SQP.pdf',
  'c12-hindi': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/HindiCore-SQP.pdf',
  'c12-entrepreneurship': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Entrepreneurship-SQP.pdf',
  'c12-finearts': 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2026_27/Painting-SQP.pdf',
  'c10-maths': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/MathsStandard-SQP.pdf',
  'c10-science': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/Science-SQP.pdf',
  'c10-english': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/EnglishL-SQP.pdf',
  'c10-hindi': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/HindiCourseA-SQP.pdf',
  'c10-sst': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/SocialScience-SQP.pdf',
  'c10-it': 'https://cbseacademic.nic.in/web_material/Curriculum26/SQP_MS_X/402_Information_Tech_SQP.pdf',
  'c10-ca': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/ComputerApplication-SQP.pdf',
  'c10-ai': 'https://cbseacademic.nic.in/web_material/Curriculum26/SQP_MS_X/417_AI_SQP.pdf',
  'c10-sanskrit': 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/Sanskrit-SQP.pdf',
};

export default function PapersView({
  classLevel,
  userSubjects,
  checkedIds = {},
  theme,
}: PapersViewProps) {
  const [filterSubjectId, setFilterSubjectId] = useState<string>('all');

  const visibleSubjects =
    filterSubjectId === 'all'
      ? userSubjects
      : userSubjects.filter((s) => s.id === filterSubjectId);

  const sqpPortalUrl =
    classLevel === '12'
      ? 'https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html'
      : 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html';

  const pyqPortalUrl = 'https://www.cbse.gov.in/cbsenew/question-paper.html';

  return (
    <section className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FileText className={`w-5 h-5 ${theme.primaryText}`} />
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Question Papers
          </h1>
        </div>

        <a
          href={pyqPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm`}
        >
          <span>CBSE Official Portal</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <button
          type="button"
          onClick={() => setFilterSubjectId('all')}
          className={`shrink-0 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
            filterSubjectId === 'all'
              ? `${theme.primaryBg} text-white border-transparent`
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          All Subjects
        </button>
        {userSubjects.map((s) => {
          const active = filterSubjectId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilterSubjectId(s.id)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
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

      {/* CBSE Sample Papers (2026-27) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            CBSE Sample Papers (2026–27)
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
            Official SQP &amp; MS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleSubjects.map((subj) => (
            <div
              key={subj.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${theme.softBg} ${theme.softText}`}
                >
                  <FileCheck2 className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {subj.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    Code {subj.code} · {subj.theoryMarks} Marks
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/papers/${subj.id}.pdf`}
                  download={`CBSE-Class${classLevel}-${subj.name.replace(/\s+/g, '-')}-SQP-2026-27.pdf`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                  title={`Download official CBSE ${subj.name} 2026-27 Sample Paper PDF`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                <a
                  href={OFFICIAL_SQP_URLS[subj.id] || sqpPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold ${theme.primaryText} transition-colors`}
                  title={`Open official CBSE ${subj.name} PDF in new tab`}
                >
                  <span>CBSE</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CBSE Past Year Question Papers */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Archive className={`w-4 h-4 ${theme.primaryText}`} />
            <h2 className="text-base font-bold text-slate-900">
              CBSE Past Year Question Papers
            </h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
            cbse.gov.in
          </span>
        </div>

        <div className="space-y-3">
          {visibleSubjects.map((subj) => (
            <div
              key={subj.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {subj.name}{' '}
                  <span className="text-xs font-semibold text-slate-500">
                    ({subj.code})
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  Class {classLevel} Board Archive
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {PAST_YEARS.map((yr) => (
                  <a
                    key={yr}
                    href={pyqPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border ${theme.softBorder} bg-white hover:bg-blue-50 text-xs font-semibold ${theme.softText} transition-colors`}
                    title={`Open official CBSE ${yr} archive`}
                  >
                    <span>{yr}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Downloadable Branded Strategy Packs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Downloadable Strategic Info Sheets
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Watermarked PNG cheat sheets with Save My Boards branding &amp; Board Buddy
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            @savemyboards
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                kind: 'datesheet' as StrategyCardKind,
                title: 'Exam Date Sheet & Gaps',
                desc: 'All exam dates sorted with gap days between papers',
              },
              {
                kind: 'weightage' as StrategyCardKind,
                title: 'High-Weightage Marks Map',
                desc: 'Top-scoring units ranked across your subjects',
              },
              {
                kind: 'practical' as StrategyCardKind,
                title: 'Practical & Viva Gameplan',
                desc: 'Internal marks split, windows & passing rules',
              },
              {
                kind: 'sprint' as StrategyCardKind,
                title: 'Chapter Sprint Progress',
                desc: 'Remaining chapters per subject at a glance',
              },
            ] as const
          ).map(({ kind, title, desc }) => (
            <button
              key={kind}
              type="button"
              onClick={() =>
                downloadStrategyCardPng({
                  kind,
                  classLevel,
                  subjects: visibleSubjects,
                  checkedIds,
                })
              }
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 text-left transition-all"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">{title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
              </div>
              <span className="shrink-0 w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Download className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
