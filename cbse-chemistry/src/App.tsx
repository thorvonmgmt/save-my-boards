import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Atom,
  BookOpen,
  Check,
  CheckCircle2,
  FlaskConical,
  Minus,
  Plus,
  Search,
} from "lucide-react";
import { type Branch, CHAPTERS, type Chapter, FAQS } from "./data/chapters";
import { ChapterVisual } from "./components/ChapterVisual";
import { ChapterModal } from "./components/ChapterModal";
import { ExamPlanner } from "./components/ExamPlanner";

type FilterBranch = "All" | Branch;

const STORAGE_TOPICS_KEY = "chem12_checked_topics_v1";
const STORAGE_MASTERED_KEY = "chem12_mastered_chapters_v1";
const STORAGE_LECTURES_KEY = "chem12_watched_lectures_v1";

const BRANCH_META: Record<
  FilterBranch,
  {
    badge: string;
    title: string;
    marks: number;
    description: string;
    highlights: string[];
  }
> = {
  All: {
    badge: "COMPLETE SYLLABUS",
    title: "FULL BOARD PREP",
    marks: 70,
    description: "All 10 NCERT chapters across Physical, Inorganic, and Organic Chemistry.",
    highlights: [
      "10 NCERT Units (Part I & Part II)",
      "Physical (23M) • Inorganic (14M) • Organic (33M)",
      "Interactive Topic & Formula Checklists",
      "High-Yield Board Exam Tips Included",
    ],
  },
  Physical: {
    badge: "NUMERICALS & LAWS",
    title: "PHYSICAL CHEMISTRY",
    marks: 23,
    description: "Master Nernst equation, colligative properties, and integrated rate laws.",
    highlights: [
      "3 High-Scoring Chapters (Units I–III)",
      "Solutions (7M) • Electrochemistry (9M) • Kinetics (7M)",
      "Formula-driven numericals with step marking",
      "Graphs & unit conversions made crystal clear",
    ],
  },
  Inorganic: {
    badge: "CONCEPTS & TRENDS",
    title: "INORGANIC CHEMISTRY",
    marks: 14,
    description: "Conquer 3d transition trends, KMnO₄/K₂Cr₂O₇, IUPAC naming, and CFT.",
    highlights: [
      "2 Core Chapters (Units IV–V)",
      "d- & f-Block (7M) • Coordination Compounds (7M)",
      "VBT hybridization & crystal field splitting",
      "Direct NCERT reasoning questions",
    ],
  },
  Organic: {
    badge: "HIGHEST WEIGHTAGE",
    title: "ORGANIC CHEMISTRY",
    marks: 33,
    description: "Nearly half the theory paper — named reactions, mechanisms & conversions.",
    highlights: [
      "5 Chapters (Units VI–X)",
      "Aldehydes & Ketones alone carries 8 Marks",
      "Distinction tests: Tollen's, Lucas, Hinsberg",
      "Biomolecules (7M) for guaranteed theory marks",
    ],
  },
};

export function App() {
  const [selectedBranch, setSelectedBranch] = useState<FilterBranch>("All");
  const [blueprintMode, setBlueprintMode] = useState<"theory" | "practical">("theory");
  const [searchQuery, setSearchQuery] = useState("");
  const [masteredOnly, setMasteredOnly] = useState(false);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [checkedTopics, setCheckedTopics] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TOPICS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [masteredChapters, setMasteredChapters] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MASTERED_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [watchedLectures, setWatchedLectures] = useState<Record<number, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LECTURES_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LECTURES_KEY, JSON.stringify(watchedLectures));
    } catch {
      // ignore storage errors
    }
  }, [watchedLectures]);

  const updateWatchedLectures = (chapterId: number, count: number) => {
    setWatchedLectures((prev) => ({ ...prev, [chapterId]: count }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TOPICS_KEY, JSON.stringify(checkedTopics));
    } catch {
      // ignore storage errors
    }
  }, [checkedTopics]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASTERED_KEY, JSON.stringify(masteredChapters));
    } catch {
      // ignore storage errors
    }
  }, [masteredChapters]);

  const toggleTopic = (chapterId: number, topicIdx: number) => {
    const key = `${chapterId}-${topicIdx}`;
    setCheckedTopics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleMastered = (chapterId: number) => {
    setMasteredChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const masteredCount = useMemo(
    () => CHAPTERS.filter((c) => masteredChapters[c.id]).length,
    [masteredChapters]
  );

  const masteredMarks = useMemo(
    () => CHAPTERS.filter((c) => masteredChapters[c.id]).reduce((acc, c) => acc + c.marks, 0),
    [masteredChapters]
  );

  const priorityRankedChapters = useMemo(
    () => [...CHAPTERS].sort((a, b) => b.marks - a.marks || a.id - b.id),
    []
  );

  const filteredChapters = useMemo(() => {
    return CHAPTERS.filter((ch) => {
      if (selectedBranch !== "All" && ch.branch !== selectedBranch) return false;
      if (masteredOnly && !masteredChapters[ch.id]) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = ch.title.toLowerCase().includes(q);
        const matchesSummary = ch.summary.toLowerCase().includes(q);
        const matchesTopic = ch.topics.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesSummary || matchesTopic;
      }
      return true;
    });
  }, [selectedBranch, masteredOnly, masteredChapters, searchQuery]);

  const activeMeta = BRANCH_META[selectedBranch];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#0B2B17] text-[#0B2B17]">
      {/* ==================== TOP DARK FOREST SECTION ==================== */}
      <header className="bg-[#0B2B17] text-white">
        {/* Navbar */}
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B8EB14] text-[#0B2B17]">
              <Atom className="h-5 w-5" />
            </span>
            <div>
              <span className="font-display text-xl font-extrabold uppercase tracking-wider text-white">
                MISSION 100%
              </span>
              <span className="ml-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#B8EB14]">
                PERCENTAGE
              </span>
            </div>
          </a>

          <div className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-wider text-white/80 md:flex">
            <button
              onClick={() => scrollToSection("tracks")}
              className="transition hover:text-[#B8EB14]"
            >
              Study Tracks
            </button>
            <button
              onClick={() => scrollToSection("priority")}
              className="transition hover:text-[#B8EB14]"
            >
              Priority List
            </button>
            <button
              onClick={() => scrollToSection("chapters")}
              className="transition hover:text-[#B8EB14]"
            >
              All 10 Chapters
            </button>
            <button
              onClick={() => scrollToSection("planner")}
              className="transition hover:text-[#B8EB14]"
            >
              Exam Planner
            </button>
            <button
              onClick={() => scrollToSection("faq")}
              className="transition hover:text-[#B8EB14]"
            >
              Exam FAQ
            </button>
          </div>

          <button
            onClick={() => scrollToSection("chapters")}
            className="inline-flex items-center gap-2 rounded-full bg-[#B8EB14] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B2B17] transition hover:bg-[#C5F329]"
          >
            <span>
              {masteredCount}/10 Mastered
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </nav>

        {/* Hero Heading */}
        <div className="mx-auto max-w-6xl px-5 pt-6 pb-8 text-center sm:px-8 sm:pt-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#B8EB14]">
            <span>•</span>
            <span>MISSION 100% PERCENTAGE • CLASS 12 CBSE CHEMISTRY • OFFLINE READY</span>
            <span>•</span>
          </div>

          <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">
            I WILL SCORE <span className="text-[#B8EB14]">100%</span> IN MY BOARDS
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            All 10 NCERT chapters organized by branch, CBSE mark weightage, key formulas, and
            interactive topic checklists to help you score 95+ in your board exams.
          </p>

          {/* Segmented Pill Tabs (matching reference top bar) */}
          <div id="tracks" className="mt-8 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/15 bg-[#071D0F] p-1.5">
              {(["All", "Physical", "Inorganic", "Organic"] as FilterBranch[]).map((branch) => {
                const active = selectedBranch === branch;
                return (
                  <button
                    key={branch}
                    onClick={() => setSelectedBranch(branch)}
                    className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition sm:px-5 ${
                      active
                        ? "bg-[#B8EB14] text-[#0B2B17]"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {branch === "All" ? "All Branches" : branch}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Bento Section (matching reference top 3-card layout) */}
        <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Left White Card: 3-Step Board Mastery */}
            <div className="flex flex-col justify-between rounded-3xl bg-white p-6 text-[#0B2B17] shadow-xl sm:p-7">
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-wide">
                    1. MASTER NCERT CORE
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#0B2B17]/70">
                    Read every NCERT line, in-text example, and back exercise before touching any
                    reference book.
                  </p>
                </div>

                <div className="border-t border-[#E5E3D8] pt-5">
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-wide">
                    2. DRILL FORMULAS & REACTIONS
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#0B2B17]/70">
                    Memorize Nernst equations, rate laws, and organic named reactions with their
                    reagents and conditions.
                  </p>
                </div>

                <div className="border-t border-[#E5E3D8] pt-5">
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-wide">
                    3. SOLVE PYQS & TRACK PROGRESS
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#0B2B17]/70">
                    Tick off topics inside each chapter below and secure all {70 - masteredMarks}{" "}
                    remaining theory marks.
                  </p>
                </div>
              </div>
            </div>

            {/* Middle Electric Lime Card (matching "PRO" highlighted card in reference) */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#B8EB14] p-6 text-[#0B2B17] shadow-xl sm:p-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold uppercase tracking-wide">
                    {activeMeta.title}
                  </span>
                  <span className="rounded-full bg-[#0B2B17] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#B8EB14]">
                    {activeMeta.badge}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#0B2B17]/80">
                  {activeMeta.description}
                </p>

                {/* White inner stat pill (matching price pill in reference) */}
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 shadow-sm">
                  <div>
                    <span className="font-display text-3xl font-extrabold text-[#0B2B17]">
                      {activeMeta.marks}
                    </span>
                    <span className="ml-1.5 text-xs font-semibold text-[#0B2B17]/65">
                      / 70 Marks
                    </span>
                  </div>
                  <span className="rounded-full bg-[#0B2B17]/10 px-3 py-1 text-xs font-bold text-[#0B2B17]">
                    {Math.round((activeMeta.marks / 70) * 100)}% Weightage
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm font-medium text-[#0B2B17]/90">
                  {activeMeta.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2B17]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("chapters")}
                className="mt-6 flex w-full items-center justify-between rounded-full bg-[#0B2B17] py-2.5 pl-5 pr-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#113A20]"
              >
                <span>Explore {selectedBranch === "All" ? "All" : selectedBranch} Chapters</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B8EB14] text-[#0B2B17]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </div>

            {/* Right White Card: CBSE Exam Blueprint with interactive toggle */}
            <div className="flex flex-col justify-between rounded-3xl bg-white p-6 text-[#0B2B17] shadow-xl sm:p-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold uppercase tracking-wide">
                    EXAM BLUEPRINT
                  </span>
                  <span className="rounded-full bg-[#F2F1EA] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#0B2B17]">
                    100 MARKS
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#0B2B17]/70">
                  Switch between the 70-mark written board paper and the 30-mark practical assessment.
                </p>

                {/* Interactive Toggle Pill (matching toggle in reference right card) */}
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#F2F1EA] px-4 py-3.5">
                  <div>
                    <span className="font-display text-3xl font-extrabold text-[#0B2B17]">
                      {blueprintMode === "theory" ? "70" : "30"}
                    </span>
                    <span className="ml-1.5 text-xs font-semibold text-[#0B2B17]/65">
                      Marks ({blueprintMode === "theory" ? "Theory" : "Practical"})
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      setBlueprintMode((m) => (m === "theory" ? "practical" : "theory"))
                    }
                    aria-label="Toggle Theory and Practical blueprint"
                    className="relative inline-flex h-7 w-14 items-center rounded-full bg-[#0B2B17] p-1 transition"
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-[#B8EB14] transition ${
                        blueprintMode === "practical" ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#0B2B17]/80">
                  {blueprintMode === "theory" ? (
                    <>
                      <li className="flex items-center justify-between border-b border-[#E5E3D8] pb-2">
                        <span>Physical Chemistry (3 Units)</span>
                        <span className="font-bold text-[#0B2B17]">23 Marks</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-[#E5E3D8] pb-2">
                        <span>Inorganic Chemistry (2 Units)</span>
                        <span className="font-bold text-[#0B2B17]">14 Marks</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Organic Chemistry (5 Units)</span>
                        <span className="font-bold text-[#0B2B17]">33 Marks</span>
                      </li>
                    </>
                  ) : (
                    <>
                      <li className="flex items-center justify-between border-b border-[#E5E3D8] pb-2">
                        <span>Volumetric & Salt Analysis</span>
                        <span className="font-bold text-[#0B2B17]">16 Marks</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-[#E5E3D8] pb-2">
                        <span>Content-Based Experiment</span>
                        <span className="font-bold text-[#0B2B17]">6 Marks</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Project + Record & Viva</span>
                        <span className="font-bold text-[#0B2B17]">8 Marks</span>
                      </li>
                    </>
                  )}
                </ul>
              </div>

              <button
                onClick={() => scrollToSection("faq")}
                className="mt-6 flex w-full items-center justify-between rounded-full bg-[#0B2B17] py-2.5 pl-5 pr-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#113A20]"
              >
                <span>View Exam Guidelines</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B8EB14] text-[#0B2B17]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== WEIGHTAGE PRIORITY LIST (HIGHEST TO LOWEST) ==================== */}
      <section id="priority" className="border-b border-[#E5E3D8] bg-[#F2F1EA] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0B2B17]/60">
                <span>•</span>
                <span>WEIGHTAGE PRIORITY RANKING</span>
                <span>•</span>
              </div>
              <h2 className="mt-1.5 font-display text-3xl font-extrabold uppercase leading-none tracking-tight text-[#0B2B17] sm:text-4xl">
                HIGHEST TO LOWEST MARKS PRIORITY LIST
              </h2>
            </div>
            <span className="rounded-full bg-[#0B2B17] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#B8EB14]">
              Total Theory: 70 Marks
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {priorityRankedChapters.map((ch, idx) => {
              const isDone = !!masteredChapters[ch.id];
              return (
                <div
                  key={ch.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold ${
                        idx < 2
                          ? "bg-[#B8EB14] text-[#0B2B17]"
                          : "bg-[#0B2B17] text-white"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-display text-lg font-extrabold uppercase text-[#0B2B17]">
                          {ch.title}
                        </span>
                        {isDone && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B2B17]" />
                        )}
                      </div>
                      <div className="text-xs font-medium text-[#0B2B17]/65">
                        {ch.branch} • {ch.studyNote}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-[#0B2B17] px-3 py-1 text-xs font-bold text-[#B8EB14]">
                      {ch.marks} Marks
                    </span>
                    <button
                      onClick={() => setActiveChapter(ch)}
                      aria-label={`Open ${ch.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F1EA] text-[#0B2B17] transition hover:bg-[#B8EB14]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== MIDDLE WARM CREAM SECTION: ALL 10 CHAPTERS ==================== */}
      <main id="chapters" className="bg-[#F2F1EA] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Centered Heading (matching reference) */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0B2B17]/60">
              <span>•</span>
              <span>NCERT CLASS XII SYLLABUS</span>
              <span>•</span>
            </div>
            <h2 className="mx-auto mt-2 max-w-2xl font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-[#0B2B17] sm:text-5xl">
              ALL 10 CHAPTERS TO MASTER YOUR BOARD EXAMS
            </h2>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(["All", "Physical", "Inorganic", "Organic"] as FilterBranch[]).map((branch) => {
                const count =
                  branch === "All"
                    ? CHAPTERS.length
                    : CHAPTERS.filter((c) => c.branch === branch).length;
                const active = selectedBranch === branch;
                return (
                  <button
                    key={branch}
                    onClick={() => setSelectedBranch(branch)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                      active
                        ? "bg-[#0B2B17] text-[#B8EB14]"
                        : "bg-[#F2F1EA] text-[#0B2B17]/75 hover:bg-[#E5E3D8]"
                    }`}
                  >
                    {branch} ({count})
                  </button>
                );
              })}

              <button
                onClick={() => setMasteredOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  masteredOnly
                    ? "bg-[#B8EB14] text-[#0B2B17]"
                    : "bg-[#F2F1EA] text-[#0B2B17]/75 hover:bg-[#E5E3D8]"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mastered ({masteredCount})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B2B17]/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter or topic..."
                className="w-full rounded-full border border-[#E5E3D8] bg-[#F7F6F2] py-2 pl-10 pr-4 text-sm text-[#0B2B17] placeholder:text-[#0B2B17]/40 focus:border-[#0B2B17] focus:outline-none"
              />
            </div>
          </div>

          {/* 3-Column Chapter Cards Grid (matching reference article cards) */}
          {filteredChapters.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-white p-12 text-center shadow-sm">
              <FlaskConical className="mx-auto h-10 w-10 text-[#0B2B17]/30" />
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-[#0B2B17]">
                No chapters match your filter
              </h3>
              <p className="mt-1 text-sm text-[#0B2B17]/65">
                Try clearing your search query or switching back to All Branches.
              </p>
              <button
                onClick={() => {
                  setSelectedBranch("All");
                  setSearchQuery("");
                  setMasteredOnly(false);
                }}
                className="mt-5 rounded-full bg-[#0B2B17] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#B8EB14]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredChapters.map((chapter) => {
                const isMastered = !!masteredChapters[chapter.id];
                const completedTopics = chapter.topics.filter(
                  (_, idx) => checkedTopics[`${chapter.id}-${idx}`]
                ).length;

                return (
                  <article
                    key={chapter.id}
                    className="group flex flex-col justify-between rounded-3xl bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div>
                      <ChapterVisual
                        id={chapter.id}
                        branch={chapter.branch}
                        marks={chapter.marks}
                        unit={chapter.unit}
                      />

                      <div className="px-2 pt-4">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-[#0B2B17]/55">
                          <span>{chapter.branch} CHEMISTRY</span>
                          <span>{chapter.ncertPart}</span>
                        </div>

                        <h3 className="mt-1.5 font-display text-2xl font-extrabold uppercase leading-tight text-[#0B2B17] group-hover:text-[#194D2B]">
                          {chapter.title}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#0B2B17]/70">
                          {chapter.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0B2B17]/65">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5" />
                            {completedTopics}/{chapter.topics.length} Topics
                          </span>
                          <span>•</span>
                          <span className="rounded-full bg-[#F2F1EA] px-2.5 py-0.5 text-[#0B2B17]">
                            {chapter.studyNote}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Action Row (matching "Read More ->" lime circle button in reference) */}
                    <div className="mt-5 flex items-center justify-between border-t border-[#E5E3D8] px-2 pt-4">
                      <button
                        onClick={() => toggleMastered(chapter.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition ${
                          isMastered
                            ? "bg-[#B8EB14] text-[#0B2B17]"
                            : "bg-[#F2F1EA] text-[#0B2B17]/65 hover:bg-[#E5E3D8]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isMastered ? "Mastered" : "Mark Done"}
                      </button>

                      <button
                        onClick={() => setActiveChapter(chapter)}
                        className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#0B2B17]"
                      >
                        <span>Explore</span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B8EB14] text-[#0B2B17] transition group-hover:scale-105 group-hover:bg-[#C5F329]">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ==================== EXAM PRIORITY & LECTURE PLANNER ==================== */}
      <ExamPlanner
        chapters={CHAPTERS}
        masteredChapters={masteredChapters}
        onToggleMastered={toggleMastered}
        watchedLectures={watchedLectures}
        onUpdateWatchedLectures={updateWatchedLectures}
        onOpenChapter={(ch) => setActiveChapter(ch)}
      />

      {/* ==================== LOWER CREAM SECTION: FAQ (matching reference) ==================== */}
      <section id="faq" className="border-t border-[#E5E3D8] bg-[#F2F1EA] py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0B2B17]/60">
              <span>•</span>
              <span>FAQ</span>
              <span>•</span>
            </div>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-[#0B2B17] sm:text-5xl">
              FREQUENTLY ASKED QUESTIONS
            </h2>

            {/* Deep Forest Green "Still Have Questions?" Card (matching reference) */}
            <div className="mt-8 rounded-3xl bg-[#0B2B17] p-7 text-white shadow-lg">
              <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide">
                NEED A QUICK REVISION PLAN?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Start with Biomolecules (7M) and Solutions (7M) for fast confidence, then tackle
                Electrochemistry (9M) and Aldehydes & Ketones (8M).
              </p>

              <button
                onClick={() => setActiveChapter(CHAPTERS[1])}
                className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#194D2B] py-2 pl-5 pr-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#1f5e35]"
              >
                <span>Open Electrochemistry (9M)</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B8EB14] text-[#0B2B17]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: White Accordion Cards */}
          <div className="space-y-3.5 lg:col-span-7">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl bg-white p-5 shadow-sm transition"
                >
                  <button
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg font-bold uppercase tracking-wide text-[#0B2B17] sm:text-xl">
                      {faq.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                        isOpen
                          ? "bg-[#0B2B17] text-[#B8EB14]"
                          : "bg-[#F2F1EA] text-[#0B2B17]"
                      }`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 border-t border-[#E5E3D8] pt-3 text-sm leading-relaxed text-[#0B2B17]/75">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== DEEP FOREST GREEN FOOTER (matching reference) ==================== */}
      <footer className="bg-[#0B2B17] py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#B8EB14]">
              MISSION 100% PERCENTAGE // CLASS 12 CBSE CHEMISTRY
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
              I WILL SCORE 100% IN MY BOARDS
            </h2>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-3 rounded-full bg-[#B8EB14] py-2.5 pl-6 pr-3 text-xs font-bold uppercase tracking-wider text-[#0B2B17] transition hover:bg-[#C5F329]"
          >
            <span>Back to Top</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B2B17] text-[#B8EB14]">
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </div>
      </footer>

      {/* Interactive Chapter Detail Modal */}
      <ChapterModal
        chapter={activeChapter}
        onClose={() => setActiveChapter(null)}
        checkedTopics={checkedTopics}
        onToggleTopic={toggleTopic}
        isMastered={activeChapter ? !!masteredChapters[activeChapter.id] : false}
        onToggleMastered={toggleMastered}
      />
    </div>
  );
}

export default App;
