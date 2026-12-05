import React, { useEffect } from "react";
import { X, CheckCircle2, Circle, FlaskConical, Sparkles, BookOpen } from "lucide-react";
import { type Chapter } from "../data/chapters";

interface ChapterModalProps {
  chapter: Chapter | null;
  onClose: () => void;
  checkedTopics: Record<string, boolean>;
  onToggleTopic: (chapterId: number, topicIdx: number) => void;
  isMastered: boolean;
  onToggleMastered: (chapterId: number) => void;
}

export const ChapterModal: React.FC<ChapterModalProps> = ({
  chapter,
  onClose,
  checkedTopics,
  onToggleTopic,
  isMastered,
  onToggleMastered,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (chapter) {
      window.addEventListener("keydown", handleKey);
    }
    return () => window.removeEventListener("keydown", handleKey);
  }, [chapter, onClose]);

  if (!chapter) return null;

  const completedCount = chapter.topics.filter(
    (_, idx) => checkedTopics[`${chapter.id}-${idx}`]
  ).length;
  const progressPct = Math.round((completedCount / chapter.topics.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071D0F]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#F2F1EA] text-[#0B2B17] shadow-2xl border border-[#0B2B17]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dark Forest Header */}
        <div className="sticky top-0 z-20 flex items-start justify-between gap-4 bg-[#0B2B17] px-6 py-5 text-white sm:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <span className="rounded-full bg-[#B8EB14] px-3 py-0.5 text-[#0B2B17]">
                {chapter.unit} • {chapter.marks} Marks
              </span>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-white/90">
                {chapter.branch} Chemistry
              </span>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-white/90">
                NCERT {chapter.ncertPart}
              </span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
              {chapter.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close chapter details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#B8EB14] hover:text-[#0B2B17]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="space-y-6 p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-[#0B2B17]/80 sm:text-base">
            {chapter.summary}
          </p>

          {/* Progress Bar + Mastered Button */}
          <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0B2B17]/70">
                <span>Topic Checklist Progress</span>
                <span>
                  {completedCount}/{chapter.topics.length} Topics ({progressPct}%)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E3D8]">
                <div
                  className="h-full rounded-full bg-[#B8EB14] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <button
              onClick={() => onToggleMastered(chapter.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                isMastered
                  ? "bg-[#B8EB14] text-[#0B2B17]"
                  : "bg-[#0B2B17] text-white hover:bg-[#113A20]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isMastered ? "Chapter Mastered" : "Mark as Mastered"}
            </button>
          </div>

          {/* NCERT Syllabus Topics */}
          <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#0B2B17]" />
              <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                NCERT Syllabus Topics
              </h3>
            </div>
            <div className="grid gap-2.5">
              {chapter.topics.map((topic, idx) => {
                const key = `${chapter.id}-${idx}`;
                const checked = !!checkedTopics[key];
                return (
                  <button
                    key={key}
                    onClick={() => onToggleTopic(chapter.id, idx)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                      checked
                        ? "border-[#B8EB14] bg-[#B8EB14]/15 text-[#0B2B17]"
                        : "border-[#E5E3D8] bg-[#F7F6F2] text-[#0B2B17]/85 hover:border-[#0B2B17]/30"
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2B17]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2B17]/40" />
                    )}
                    <span className={checked ? "line-through opacity-75" : ""}>{topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Formulas & Equations */}
          <div className="rounded-2xl bg-[#0B2B17] p-5 text-white shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-[#B8EB14]">
              <FlaskConical className="h-5 w-5" />
              <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                Key Formulas & Equations
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {chapter.keyFormulas.map((formula) => (
                <div
                  key={formula.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B8EB14]">
                    {formula.label}
                  </div>
                  <div className="mt-1 font-mono text-sm font-medium text-white">
                    {formula.expression}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Board Exam Tips */}
          <div className="rounded-2xl bg-[#B8EB14] p-5 text-[#0B2B17] sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                CBSE Board Exam High-Yield Tips
              </h3>
            </div>
            <ul className="space-y-2 text-sm font-medium">
              {chapter.boardTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B2B17]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
