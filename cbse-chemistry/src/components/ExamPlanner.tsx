import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  GripVertical,
  Minus,
  PlayCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { type Chapter } from "../data/chapters";

type ColumnKey = "exam" | "ifTime";

interface PlannerState {
  exam: number[];
  ifTime: number[];
}

interface TargetDatesState {
  dates: [string, string, string];
  assignments: Record<number, 0 | 1 | 2>;
}

const TARGET_DATES_STORAGE_KEY = "chem12_target_dates_v1";

const DEFAULT_TARGET_DATES: TargetDatesState = {
  dates: ["2026-12-10", "2026-12-15", "2026-12-20"],
  assignments: {},
};

interface ExamPlannerProps {
  chapters: Chapter[];
  masteredChapters: Record<number, boolean>;
  onToggleMastered: (chapterId: number) => void;
  watchedLectures: Record<number, number>;
  onUpdateWatchedLectures: (chapterId: number, count: number) => void;
  onOpenChapter: (chapter: Chapter) => void;
}

const PLANNER_STORAGE_KEY = "chem12_exam_planner_v1";

export const ExamPlanner: React.FC<ExamPlannerProps> = ({
  chapters,
  masteredChapters,
  onToggleMastered,
  watchedLectures,
  onUpdateWatchedLectures,
  onOpenChapter,
}) => {
  const [columns, setColumns] = useState<PlannerState>(() => {
    try {
      const saved = localStorage.getItem(PLANNER_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { exam: [], ifTime: [] };
  });

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [draggedChapterId, setDraggedChapterId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ColumnKey | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [targetDates, setTargetDates] = useState<TargetDatesState>(() => {
    try {
      const saved = localStorage.getItem(TARGET_DATES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_TARGET_DATES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(TARGET_DATES_STORAGE_KEY, JSON.stringify(targetDates));
    } catch {
      // ignore
    }
  }, [targetDates]);

  const updateDateValue = (idx: 0 | 1 | 2, value: string) => {
    setTargetDates((prev) => {
      const next: [string, string, string] = [...prev.dates] as [string, string, string];
      next[idx] = value;
      return { ...prev, dates: next };
    });
  };

  const assignChapterToDate = (chapterId: number, dateIdx: 0 | 1 | 2) => {
    setTargetDates((prev) => ({
      ...prev,
      assignments: { ...prev.assignments, [chapterId]: dateIdx },
    }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(columns));
    } catch {
      // ignore
    }
  }, [columns]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const chapterMap = useMemo(() => {
    const map = new Map<number, Chapter>();
    chapters.forEach((c) => map.set(c.id, c));
    return map;
  }, [chapters]);

  const unassignedChapters = useMemo(
    () =>
      chapters.filter(
        (c) => !columns.exam.includes(c.id) && !columns.ifTime.includes(c.id)
      ),
    [chapters, columns]
  );

  const assignToColumn = (chapterId: number, target: ColumnKey) => {
    setColumns((prev) => {
      const nextExam = prev.exam.filter((id) => id !== chapterId);
      const nextIfTime = prev.ifTime.filter((id) => id !== chapterId);
      if (target === "exam") {
        nextExam.push(chapterId);
      } else {
        nextIfTime.push(chapterId);
      }
      return { exam: nextExam, ifTime: nextIfTime };
    });
  };

  const removeFromColumns = (chapterId: number) => {
    setColumns((prev) => ({
      exam: prev.exam.filter((id) => id !== chapterId),
      ifTime: prev.ifTime.filter((id) => id !== chapterId),
    }));
  };

  const moveInColumn = (col: ColumnKey, index: number, direction: -1 | 1) => {
    setColumns((prev) => {
      const list = [...prev[col]];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
      return { ...prev, [col]: list };
    });
  };

  const handleDropOnColumn = (target: ColumnKey) => {
    if (draggedChapterId !== null) {
      assignToColumn(draggedChapterId, target);
    }
    setDraggedChapterId(null);
    setDragOverCol(null);
  };

  const autoFillRecommended = () => {
    setColumns({
      exam: [1, 3, 2, 5, 10, 8], // Re-reads + High-yield scoring
      ifTime: [4, 6, 7, 9],
    });
  };

  const resetPlanner = () => {
    setColumns({ exam: [], ifTime: [] });
  };

  const examStats = useMemo(() => {
    let marks = 0;
    let totalLectures = 0;
    let watched = 0;
    columns.exam.forEach((id) => {
      const ch = chapterMap.get(id);
      if (!ch) return;
      marks += ch.marks;
      totalLectures += ch.lectureCount;
      watched += Math.min(watchedLectures[id] || 0, ch.lectureCount);
    });
    return {
      marks,
      totalLectures,
      watched,
      remainingLectures: Math.max(0, totalLectures - watched),
    };
  }, [columns.exam, chapterMap, watchedLectures]);

  const ifTimeStats = useMemo(() => {
    let marks = 0;
    let totalLectures = 0;
    let watched = 0;
    columns.ifTime.forEach((id) => {
      const ch = chapterMap.get(id);
      if (!ch) return;
      marks += ch.marks;
      totalLectures += ch.lectureCount;
      watched += Math.min(watchedLectures[id] || 0, ch.lectureCount);
    });
    return {
      marks,
      totalLectures,
      watched,
      remainingLectures: Math.max(0, totalLectures - watched),
    };
  }, [columns.ifTime, chapterMap, watchedLectures]);

  const completedCount = useMemo(
    () => chapters.filter((c) => masteredChapters[c.id]).length,
    [chapters, masteredChapters]
  );

  const renderColumnCard = (chapterId: number, col: ColumnKey, index: number, total: number) => {
    const ch = chapterMap.get(chapterId);
    if (!ch) return null;
    const isComplete = !!masteredChapters[ch.id];
    const watched = Math.min(watchedLectures[ch.id] || 0, ch.lectureCount);

    return (
      <div
        key={ch.id}
        draggable
        onDragStart={() => setDraggedChapterId(ch.id)}
        onDragEnd={() => {
          setDraggedChapterId(null);
          setDragOverCol(null);
        }}
        className="group rounded-2xl border border-[#E5E3D8] bg-white p-3.5 shadow-sm transition hover:border-[#0B2B17]/30"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B2B17] text-[11px] font-bold text-[#B8EB14]">
              #{index + 1}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => onOpenChapter(ch)}
                  className="text-left font-display text-lg font-extrabold uppercase leading-tight text-[#0B2B17] hover:underline"
                >
                  {ch.title}
                </button>
                <span className="rounded-full bg-[#B8EB14] px-2 py-0.5 text-[10px] font-bold text-[#0B2B17]">
                  {ch.marks}M
                </span>
                {isComplete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0B2B17] px-2 py-0.5 text-[10px] font-bold text-[#B8EB14]">
                    <CheckCircle2 className="h-3 w-3" /> Complete
                  </span>
                )}
              </div>

              {/* Lecture / Re-read Requirement & Counter */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#0B2B17]/75">
                {ch.lectureCount === 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F1EA] px-2.5 py-1 font-semibold text-[#0B2B17]">
                    <BookOpenCheck className="h-3.5 w-3.5 text-[#0B2B17]" />
                    {ch.studyNote}
                  </span>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#F2F1EA] px-2.5 py-1">
                    <PlayCircle className="h-3.5 w-3.5 text-[#0B2B17]" />
                    <span className="font-semibold text-[#0B2B17]">
                      {watched}/{ch.lectureCount} ({ch.studyNote})
                    </span>
                    <div className="ml-1 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWatchedLectures(ch.id, Math.max(0, watched - 1))
                        }
                        aria-label={`Decrease watched lectures for ${ch.title}`}
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B2B17] shadow-sm hover:bg-[#0B2B17] hover:text-[#B8EB14]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWatchedLectures(
                            ch.id,
                            Math.min(ch.lectureCount, watched + 1)
                          )
                        }
                        aria-label={`Increase watched lectures for ${ch.title}`}
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B2B17] shadow-sm hover:bg-[#0B2B17] hover:text-[#B8EB14]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {col === "exam" && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-[#F2F1EA] px-2 py-0.5 text-[10px] font-bold">
                    <Calendar className="h-3 w-3 text-[#0B2B17]/70" />
                    {([0, 1, 2] as const).map((dIdx) => {
                      const activeDate = (targetDates.assignments[ch.id] ?? 0) === dIdx;
                      return (
                        <button
                          key={dIdx}
                          type="button"
                          onClick={() => assignChapterToDate(ch.id, dIdx)}
                          className={`rounded-full px-1.5 py-0.5 transition ${
                            activeDate
                              ? "bg-[#0B2B17] text-[#B8EB14]"
                              : "text-[#0B2B17]/60 hover:bg-white"
                          }`}
                        >
                          D{dIdx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reorder + Move + Remove Controls */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => moveInColumn(col, index, -1)}
              aria-label="Move up"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F1EA] text-[#0B2B17] transition hover:bg-[#0B2B17] hover:text-[#B8EB14] disabled:opacity-30"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={() => moveInColumn(col, index, 1)}
              aria-label="Move down"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F1EA] text-[#0B2B17] transition hover:bg-[#0B2B17] hover:text-[#B8EB14] disabled:opacity-30"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                assignToColumn(ch.id, col === "exam" ? "ifTime" : "exam")
              }
              title={
                col === "exam"
                  ? "Move to 'Only if there is time'"
                  : "Move to 'Complete for my exam'"
              }
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F1EA] text-[#0B2B17] transition hover:bg-[#B8EB14]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => removeFromColumns(ch.id)}
              aria-label={`Remove ${ch.title}`}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F1EA] text-[#0B2B17]/70 transition hover:bg-red-100 hover:text-red-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="planner" className="bg-[#0B2B17] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header + Completed Chapters Dropdown */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B8EB14]">
              <span>•</span>
              <span>EXAM PRIORITY & LECTURE PLANNER</span>
              <span>•</span>
            </div>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-5xl">
              PLAN YOUR EXAM ORDER & EXPECTED MARKS
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/75">
              Check which chapters are complete in the dropdown, then drag chapters (or click{" "}
              <span className="font-semibold text-[#B8EB14]">+ Exam</span> /{" "}
              <span className="font-semibold text-white">+ If Time</span>) into the two columns to
              calculate your expected marks and finish order.
            </p>
          </div>

          {/* Dropdown List Showing Which Chapters Are Complete */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex w-full items-center justify-between gap-3 rounded-full border border-white/20 bg-[#113A20] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:border-[#B8EB14] sm:w-auto"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8EB14]" />
                Completed Chapters ({completedCount}/10)
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#B8EB14] transition ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-2xl border border-[#0B2B17]/15 bg-white text-[#0B2B17] shadow-2xl sm:w-96">
                <div className="flex items-center justify-between bg-[#F2F1EA] px-4 py-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0B2B17]">
                    All 10 Chapters Status
                  </span>
                  <span className="rounded-full bg-[#0B2B17] px-2.5 py-0.5 text-[10px] font-bold text-[#B8EB14]">
                    {completedCount} Complete
                  </span>
                </div>
                <div className="max-h-80 divide-y divide-[#E5E3D8] overflow-y-auto">
                  {chapters.map((ch) => {
                    const isDone = !!masteredChapters[ch.id];
                    const inExam = columns.exam.includes(ch.id);
                    const inIfTime = columns.ifTime.includes(ch.id);

                    return (
                      <div
                        key={ch.id}
                        className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-[#F7F6F2]"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleMastered(ch.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B2B17]" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-[#0B2B17]/35" />
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[#0B2B17]">
                              {ch.id}. {ch.title}
                            </div>
                            <div className="text-[11px] text-[#0B2B17]/60">
                              {ch.marks} Marks • {ch.studyNote}
                            </div>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              isDone
                                ? "bg-[#B8EB14] text-[#0B2B17]"
                                : "bg-[#F2F1EA] text-[#0B2B17]/60"
                            }`}
                          >
                            {isDone ? "Done" : "Pending"}
                          </span>
                          <button
                            type="button"
                            onClick={() => assignToColumn(ch.id, "exam")}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                              inExam
                                ? "bg-[#0B2B17] text-[#B8EB14]"
                                : "bg-[#F2F1EA] text-[#0B2B17] hover:bg-[#B8EB14]"
                            }`}
                          >
                            Exam
                          </button>
                          <button
                            type="button"
                            onClick={() => assignToColumn(ch.id, "ifTime")}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                              inIfTime
                                ? "bg-[#0B2B17] text-white"
                                : "bg-[#F2F1EA] text-[#0B2B17] hover:bg-[#E5E3D8]"
                            }`}
                          >
                            Time
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Marks & Lectures Summary Strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#B8EB14] p-5 text-[#0B2B17] shadow-lg">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span>Expected Exam Marks</span>
              <Target className="h-4 w-4" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">
                {examStats.marks}
              </span>
              <span className="text-sm font-bold text-[#0B2B17]/75">
                / 70 Theory Marks
              </span>
            </div>
            <div className="mt-1 text-xs font-semibold text-[#0B2B17]/80">
              With 30M Practical: ~{examStats.marks + 30} / 100 Total
            </div>
          </div>

          <div className="rounded-2xl bg-[#113A20] p-5 text-white border border-white/10">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/75">
              <span>If-Time Bonus Marks</span>
              <Clock className="h-4 w-4 text-[#B8EB14]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold text-[#B8EB14]">
                +{ifTimeStats.marks}
              </span>
              <span className="text-sm font-semibold text-white/75">
                Potential Total: {examStats.marks + ifTimeStats.marks}/70
              </span>
            </div>
            <div className="mt-1 text-xs text-white/65">
              {columns.ifTime.length} bonus chapter(s) queued
            </div>
          </div>

          <div className="rounded-2xl bg-[#113A20] p-5 text-white border border-white/10">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/75">
              <span>Lectures Remaining (Exam Plan)</span>
              <PlayCircle className="h-4 w-4 text-[#B8EB14]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">
                {examStats.remainingLectures}
              </span>
              <span className="text-sm font-semibold text-white/75">
                of {examStats.totalLectures} lectures left
              </span>
            </div>
            <div className="mt-1 text-xs text-white/65">
              {examStats.watched} watched so far
            </div>
          </div>
        </div>

        {/* Unassigned Draggable Chapter Pool */}
        <div className="mt-6 rounded-3xl border border-white/15 bg-[#071D0F] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              Chapter Pool ({unassignedChapters.length} unassigned) — Drag into a column or click
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={autoFillRecommended}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B8EB14] transition hover:bg-white/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Auto-Fill Smart Plan
              </button>
              <button
                type="button"
                onClick={resetPlanner}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80 transition hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {unassignedChapters.length === 0 ? (
            <p className="mt-3 text-xs text-white/60">
              All 10 chapters are placed in your two columns below.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {unassignedChapters.map((ch) => (
                <div
                  key={ch.id}
                  draggable
                  onDragStart={() => setDraggedChapterId(ch.id)}
                  onDragEnd={() => {
                    setDraggedChapterId(null);
                    setDragOverCol(null);
                  }}
                  className="flex cursor-grab items-center gap-2 rounded-full border border-white/15 bg-[#113A20] py-1.5 pl-3 pr-2 text-xs text-white transition hover:border-[#B8EB14] active:cursor-grabbing"
                >
                  <GripVertical className="h-3.5 w-3.5 text-white/45" />
                  <span className="font-bold">{ch.title}</span>
                  <span className="rounded-full bg-[#B8EB14] px-2 py-0.5 text-[10px] font-extrabold text-[#0B2B17]">
                    {ch.marks}M
                  </span>
                  <span className="text-[11px] text-white/70">• {ch.studyNote}</span>
                  <button
                    type="button"
                    onClick={() => assignToColumn(ch.id, "exam")}
                    className="ml-1 rounded-full bg-[#B8EB14] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0B2B17] hover:bg-[#C5F329]"
                  >
                    + Exam
                  </button>
                  <button
                    type="button"
                    onClick={() => assignToColumn(ch.id, "ifTime")}
                    className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white hover:bg-white/25"
                  >
                    + If Time
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Two Drop Columns */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Column 1: Chapters I will complete for my exam */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol("exam");
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => handleDropOnColumn("exam")}
            className={`flex min-h-[280px] flex-col rounded-3xl bg-[#F2F1EA] p-5 text-[#0B2B17] transition ${
              dragOverCol === "exam" ? "ring-4 ring-[#B8EB14]" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E3D8] pb-4">
              <div>
                <span className="inline-block rounded-full bg-[#B8EB14] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#0B2B17]">
                  Priority 1 • Finish Order
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-wide">
                  Chapters I Will Complete For My Exam
                </h3>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-extrabold text-[#0B2B17]">
                  {examStats.marks}M
                </div>
                <div className="text-[11px] font-semibold text-[#0B2B17]/65">
                  {examStats.remainingLectures} lectures left
                </div>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-3">
              {columns.exam.length === 0 ? (
                <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-[#0B2B17]/20 p-6 text-center text-sm text-[#0B2B17]/55">
                  Drop chapters here (or click <strong>+ Exam</strong>) to build your must-do exam
                  order and calculate expected marks.
                </div>
              ) : (
                columns.exam.map((id, idx) =>
                  renderColumnCard(id, "exam", idx, columns.exam.length)
                )
              )}
            </div>
          </div>

          {/* Column 2: Chapters I want to do only if there is time */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol("ifTime");
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => handleDropOnColumn("ifTime")}
            className={`flex min-h-[280px] flex-col rounded-3xl bg-white p-5 text-[#0B2B17] transition ${
              dragOverCol === "ifTime" ? "ring-4 ring-[#B8EB14]" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E3D8] pb-4">
              <div>
                <span className="inline-block rounded-full bg-[#0B2B17] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#B8EB14]">
                  Priority 2 • Bonus
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-wide">
                  Chapters I Want To Do Only If There Is Time
                </h3>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-extrabold text-[#0B2B17]">
                  +{ifTimeStats.marks}M
                </div>
                <div className="text-[11px] font-semibold text-[#0B2B17]/65">
                  {ifTimeStats.remainingLectures} lectures left
                </div>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-3">
              {columns.ifTime.length === 0 ? (
                <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-[#0B2B17]/20 p-6 text-center text-sm text-[#0B2B17]/55">
                  Drop chapters here (or click <strong>+ If Time</strong>) for chapters you will
                  cover only if extra time remains.
                </div>
              ) : (
                columns.ifTime.map((id, idx) =>
                  renderColumnCard(id, "ifTime", idx, columns.ifTime.length)
                )
              )}
            </div>
          </div>
        </div>

        {/* 3 Target Completion Dates */}
        <div className="mt-6 rounded-3xl border border-white/15 bg-[#071D0F] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#B8EB14]">
                3-Date Completion Schedule
              </div>
              <p className="mt-0.5 text-xs text-white/70">
                Set your 3 target dates and tag each exam chapter with D1, D2, or D3 to track what
                you will finish on each date.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {([0, 1, 2] as const).map((dIdx) => {
              const assignedIds = columns.exam.filter(
                (id) => (targetDates.assignments[id] ?? 0) === dIdx
              );
              const dateMarks = assignedIds.reduce(
                (acc, id) => acc + (chapterMap.get(id)?.marks || 0),
                0
              );
              const dateLectures = assignedIds.reduce(
                (acc, id) => acc + (chapterMap.get(id)?.lectureCount || 0),
                0
              );

              return (
                <div
                  key={dIdx}
                  className="rounded-2xl border border-white/15 bg-[#113A20] p-4 text-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#B8EB14] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B2B17]">
                      Target Date {dIdx + 1}
                    </span>
                    <span className="text-xs font-bold text-[#B8EB14]">
                      {dateMarks}M • {dateLectures} lec
                    </span>
                  </div>

                  <input
                    type="date"
                    value={targetDates.dates[dIdx]}
                    onChange={(e) => updateDateValue(dIdx, e.target.value)}
                    aria-label={`Target Date ${dIdx + 1}`}
                    className="mt-3 w-full rounded-xl border border-white/15 bg-[#071D0F] px-3 py-2 text-xs font-semibold text-white focus:border-[#B8EB14] focus:outline-none"
                  />

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {assignedIds.length === 0 ? (
                      <span className="text-[11px] text-white/50">
                        Tag exam chapters with D{dIdx + 1} to schedule here.
                      </span>
                    ) : (
                      assignedIds.map((id) => {
                        const ch = chapterMap.get(id);
                        if (!ch) return null;
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            <span>{ch.title}</span>
                            <span className="text-[#B8EB14]">({ch.marks}M)</span>
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Finish Order Summary Timeline */}
        {(columns.exam.length > 0 || columns.ifTime.length > 0) && (
          <div className="mt-6 rounded-2xl border border-white/15 bg-[#113A20] p-5">
            <div className="text-xs font-bold uppercase tracking-widest text-[#B8EB14]">
              Your Finish Order & Cumulative Marks
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(() => {
                let runningMarks = 0;
                const combined = [
                  ...columns.exam.map((id) => ({ id, col: "exam" as const })),
                  ...columns.ifTime.map((id) => ({ id, col: "ifTime" as const })),
                ];
                return combined.map((item, i) => {
                  const ch = chapterMap.get(item.id);
                  if (!ch) return null;
                  runningMarks += ch.marks;
                  return (
                    <React.Fragment key={`${item.col}-${ch.id}`}>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          item.col === "exam"
                            ? "bg-[#B8EB14] text-[#0B2B17]"
                            : "bg-white/15 text-white"
                        }`}
                      >
                        <span>
                          {i + 1}. {ch.title}
                        </span>
                        <span className="opacity-75">({runningMarks}M)</span>
                      </span>
                      {i < combined.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-white/40" />
                      )}
                    </React.Fragment>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
