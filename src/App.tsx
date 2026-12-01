import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Layers,
  LogOut,
  MessageSquare,
  PieChart,
  Users,
  X,
} from 'lucide-react';
import AuthOnboarding, { UserProfile } from './components/AuthOnboarding';
import BrandLogo from './components/BrandLogo';
import CalendarView from './components/CalendarView';
import CommunityApplyPage from './components/CommunityApplyPage';
import LandingPage from './components/LandingPage';
import PapersView from './components/PapersView';
import SyllabusView from './components/SyllabusView';
import { SUBJECTS } from './data/boards';
import {
  isFirebaseConfigured,
  loadUserCloudData,
  saveUserCloudData,
  signOutGoogle,
  submitProjectRequestCloud,
  subscribeAuth,
} from './lib/firebase';
import { SubjectData } from './types/board';

const CHECKED_KEY = 'save_my_boards_checked_v1';
const THEME_KEY = 'save_my_boards_theme_v1';
const PROFILES_KEY = 'save_my_boards_profiles_v1';
const ACTIVE_EMAIL_KEY = 'save_my_boards_active_email_v1';

type ThemeId = 'blue' | 'emerald' | 'indigo' | 'rose' | 'slate';
type ActiveTab =
  | 'subjects'
  | 'practicals'
  | 'calendar'
  | 'syllabus'
  | 'papers'
  | 'community';

const THEMES: Record<
  ThemeId,
  {
    label: string;
    dot: string;
    primaryBg: string;
    primaryHover: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  }
> = {
  blue: {
    label: 'Cobalt',
    dot: 'bg-blue-600',
    primaryBg: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    primaryText: 'text-blue-600',
    softBg: 'bg-blue-50',
    softBorder: 'border-blue-200',
    softText: 'text-blue-700',
  },
  emerald: {
    label: 'Emerald',
    dot: 'bg-emerald-600',
    primaryBg: 'bg-emerald-600',
    primaryHover: 'hover:bg-emerald-700',
    primaryText: 'text-emerald-600',
    softBg: 'bg-emerald-50',
    softBorder: 'border-emerald-200',
    softText: 'text-emerald-700',
  },
  indigo: {
    label: 'Indigo',
    dot: 'bg-indigo-600',
    primaryBg: 'bg-indigo-600',
    primaryHover: 'hover:bg-indigo-700',
    primaryText: 'text-indigo-600',
    softBg: 'bg-indigo-50',
    softBorder: 'border-indigo-200',
    softText: 'text-indigo-700',
  },
  rose: {
    label: 'Rose',
    dot: 'bg-rose-600',
    primaryBg: 'bg-rose-600',
    primaryHover: 'hover:bg-rose-700',
    primaryText: 'text-rose-600',
    softBg: 'bg-rose-50',
    softBorder: 'border-rose-200',
    softText: 'text-rose-700',
  },
  slate: {
    label: 'Ink',
    dot: 'bg-slate-900',
    primaryBg: 'bg-slate-900',
    primaryHover: 'hover:bg-slate-800',
    primaryText: 'text-slate-900',
    softBg: 'bg-slate-100',
    softBorder: 'border-slate-300',
    softText: 'text-slate-800',
  },
};

function getDaysRemaining(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function App() {
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>(() => {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [activeEmail, setActiveEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_EMAIL_KEY);
    } catch {
      return null;
    }
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showCommunityPage, setShowCommunityPage] = useState(false);

  // Project contact modal state
  const [showProjectContact, setShowProjectContact] = useState(false);
  const [projectTopic, setProjectTopic] = useState('');
  const [projectSubject, setProjectSubject] = useState('');
  const [projectContactInfo, setProjectContactInfo] = useState('');
  const [projectSent, setProjectSent] = useState(false);

  const currentProfile = activeEmail ? profiles[activeEmail] || null : null;

  const [activeTab, setActiveTab] = useState<ActiveTab>('subjects');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [practicalScope, setPracticalScope] = useState<'mine' | 'all'>('mine');

  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
      return saved && THEMES[saved] ? saved : 'blue';
    } catch {
      return 'blue';
    }
  });

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKED_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  useEffect(() => {
    try {
      if (activeEmail) {
        localStorage.setItem(ACTIVE_EMAIL_KEY, activeEmail);
      } else {
        localStorage.removeItem(ACTIVE_EMAIL_KEY);
      }
    } catch {
      // ignore
    }
  }, [activeEmail]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKED_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, themeId);
    } catch {
      // ignore
    }
  }, [themeId]);

  // Sync Firebase Google Auth session across devices
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = subscribeAuth(async (user) => {
      if (!user || !user.email) return;
      const cloud = await loadUserCloudData(user.uid);
      if (cloud?.profile) {
        const prof = {
          ...(cloud.profile as unknown as UserProfile),
          uid: user.uid,
        };
        setProfiles((prev) => ({ ...prev, [prof.email]: prof }));
        setActiveEmail(prof.email);
        if (cloud.checkedIds) {
          setCheckedIds((prev) => {
            const merged = { ...prev };
            for (const [k, v] of Object.entries(cloud.checkedIds || {})) {
              merged[`${prof.email}:${k}`] = v;
            }
            return merged;
          });
        }
      }
    });
    return unsub;
  }, []);

  const userSubjects = useMemo(() => {
    if (!currentProfile) return [];
    return SUBJECTS.filter(
      (s) =>
        s.classLevel === currentProfile.classLevel &&
        currentProfile.subjectIds.includes(s.id)
    ).sort((a, b) => a.examDate.localeCompare(b.examDate));
  }, [currentProfile]);

  const allClassSubjects = useMemo(() => {
    if (!currentProfile) return [];
    return SUBJECTS.filter((s) => s.classLevel === currentProfile.classLevel).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [currentProfile]);

  const activeSubject: SubjectData | undefined = useMemo(() => {
    if (userSubjects.length === 0) return undefined;
    return userSubjects.find((s) => s.id === selectedSubjectId) || userSubjects[0];
  }, [userSubjects, selectedSubjectId]);

  const handleLoginComplete = (
    profile: UserProfile,
    cloudCheckedIds?: Record<string, boolean>
  ) => {
    setProfiles((prev) => ({
      ...prev,
      [profile.email]: profile,
    }));
    if (cloudCheckedIds) {
      setCheckedIds((prev) => {
        const merged = { ...prev };
        for (const [k, v] of Object.entries(cloudCheckedIds)) {
          merged[`${profile.email}:${k}`] = v;
        }
        return merged;
      });
    }
    if (profile.uid && isFirebaseConfigured) {
      void saveUserCloudData(profile.uid, {
        profile: profile as unknown as Record<string, unknown>,
      }).catch(() => {});
    }
    setActiveEmail(profile.email);
    setSelectedSubjectId(profile.subjectIds[0] || '');
    setIsEditingProfile(false);
    setShowAuth(false);
    setShowCommunityPage(false);
    setActiveTab('subjects');
  };

  const handleSignOut = () => {
    void signOutGoogle().catch(() => {});
    setActiveEmail(null);
    setIsEditingProfile(false);
    setShowAuth(false);
    setShowCommunityPage(false);
    setActiveTab('subjects');
  };

  const toggleCheck = (id: string) => {
    const key = currentProfile ? `${currentProfile.email}:${id}` : id;
    setCheckedIds((prev) => {
      const next = {
        ...prev,
        [key]: !prev[key],
      };
      if (currentProfile?.uid && isFirebaseConfigured) {
        const prefix = `${currentProfile.email}:`;
        const userChecked: Record<string, boolean> = {};
        for (const [k, v] of Object.entries(next)) {
          if (k.startsWith(prefix)) {
            userChecked[k.slice(prefix.length)] = v;
          }
        }
        void saveUserCloudData(currentProfile.uid, {
          checkedIds: userChecked,
        }).catch(() => {});
      }
      return next;
    });
  };

  const isChecked = (id: string) => {
    const key = currentProfile ? `${currentProfile.email}:${id}` : id;
    return !!checkedIds[key];
  };

  if (showCommunityPage) {
    return (
      <CommunityApplyPage
        onBack={() => setShowCommunityPage(false)}
        defaultUsername={currentProfile?.username || ''}
        defaultEmail={currentProfile?.email || ''}
        defaultClass={currentProfile?.classLevel || '12'}
        defaultStream={currentProfile?.stream || 'Science'}
      />
    );
  }

  if ((!currentProfile || !activeSubject) && !showAuth) {
    return (
      <LandingPage
        onStartLogin={() => setShowAuth(true)}
        onOpenCommunity={() => setShowCommunityPage(true)}
        onQuickLogin={(prof) => handleLoginComplete(prof)}
        savedProfiles={Object.values(profiles)}
      />
    );
  }

  if (!currentProfile || !activeSubject || isEditingProfile) {
    return (
      <AuthOnboarding
        onComplete={handleLoginComplete}
        existingProfiles={profiles}
        initialProfile={isEditingProfile ? currentProfile : null}
        onCancelEdit={
          isEditingProfile
            ? () => setIsEditingProfile(false)
            : () => setShowAuth(false)
        }
      />
    );
  }

  const theme = THEMES.blue;
  const daysLeft = getDaysRemaining(activeSubject.examDate);
  const practicalDoneCount = activeSubject.practicalChecklist.filter((item) =>
    isChecked(item.id)
  ).length;
  const activeSubjectChapters = activeSubject.syllabus.flatMap((u) => u.chapters);
  const activeSubjectChaptersDone = activeSubjectChapters.filter((c) =>
    isChecked(c.id)
  ).length;

  const practicalsList = practicalScope === 'mine' ? userSubjects : allClassSubjects;

  const NAV_ITEMS = [
    { id: 'subjects', label: 'Subjects', icon: Layers },
    { id: 'practicals', label: 'Practicals', icon: FileText },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
    { id: 'papers', label: 'Papers', icon: FileSpreadsheet },
    { id: 'community', label: 'Community', icon: Users },
  ] as const;

  const openContactModal = (subjectName?: string) => {
    setProjectSubject(subjectName || activeSubject.name);
    setProjectTopic('');
    setProjectSent(false);
    setShowProjectContact(true);
  };

  const ProjectSupportBox = ({ subjectName }: { subjectName?: string }) => (
    <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
        We provide the online written part for projects, combining facts and articulating everything that needs to be noted down. Printed or PDF-designed formats can also be provided.
      </p>
      <button
        type="button"
        onClick={() => openContactModal(subjectName)}
        className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white text-xs font-semibold transition-colors`}
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>Contact</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <BrandLogo accentClass={theme.primaryText} size="sm" />

          {/* Desktop Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Profile + Sign Out */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              title="Edit Profile & Subjects"
              className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-800 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center overflow-hidden text-xs">
                {currentProfile.avatar?.startsWith('data:') ? (
                  <img
                    src={currentProfile.avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentProfile.avatar || '🎓'
                )}
              </span>
              <span className="font-mono text-xs font-semibold max-w-[85px] truncate">
                @{currentProfile.username}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-24 lg:pb-10 space-y-5">
        {/* TAB 1: SUBJECTS */}
        {activeTab === 'subjects' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              {userSubjects.map((subj) => {
                const isSelected = subj.id === activeSubject.id;
                const rem = getDaysRemaining(subj.examDate);
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(subj.id)}
                    className={`shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? `${theme.primaryBg} text-white border-transparent shadow-sm`
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-sm font-semibold whitespace-nowrap">
                      {subj.name}
                    </span>
                    <span
                      className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {rem > 0 ? `${rem}d` : 'Done'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {activeSubject.name}
                </h1>
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                  {activeSubject.code}
                </span>
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                  {activeSubject.examDateDisplay} · {activeSubject.examTime}
                </span>
              </div>

              <span
                className={`font-mono text-sm font-bold px-3 py-1.5 rounded-xl ${theme.softBg} ${theme.softText}`}
              >
                {daysLeft > 0 ? `${daysLeft} days left` : 'Completed'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* PART 1: THEORY */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <PieChart className={`w-5 h-5 ${theme.primaryText}`} />
                    <h2 className="text-base font-bold text-slate-900">Theory</h2>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                    {activeSubject.theoryMarks} Marks
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">
                      Theory <span className="font-mono">{activeSubject.theoryMarks}</span>
                    </span>
                    <span className={theme.primaryText}>
                      {activeSubject.practicalLabel}{' '}
                      <span className="font-mono">{activeSubject.practicalMarks}</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                    <div
                      className="bg-slate-900 h-full"
                      style={{ width: `${activeSubject.theoryMarks}%` }}
                    />
                    <div
                      className={`${theme.primaryBg} h-full`}
                      style={{ width: `${activeSubject.practicalMarks}%` }}
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                  {activeSubject.marksDistribution.map((unit) => (
                    <div
                      key={unit.name}
                      className="py-2.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-slate-700 font-medium">{unit.name}</span>
                      <span className="font-mono font-semibold text-slate-900 shrink-0">
                        {unit.marks}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Chapters
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      {activeSubjectChaptersDone}/{activeSubjectChapters.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activeSubject.syllabus.map((unit) =>
                      unit.chapters.map((chap) => {
                        const checked = isChecked(chap.id);
                        return (
                          <button
                            key={chap.id}
                            type="button"
                            onClick={() => toggleCheck(chap.id)}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                              checked
                                ? `${theme.softBg} ${theme.softBorder} text-slate-500`
                                : 'bg-slate-50/50 border-slate-200/80 hover:border-slate-300 hover:bg-white text-slate-800'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                checked
                                  ? `${theme.primaryBg} border-transparent text-white`
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </span>
                            <span
                              className={`text-sm font-medium ${
                                checked ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {chap.title}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>

              {/* PART 2: PRACTICAL */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className={`w-5 h-5 ${theme.primaryText}`} />
                    <h2 className="text-base font-bold text-slate-900">
                      {activeSubject.practicalLabel}
                    </h2>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg ${theme.primaryBg} text-white`}
                  >
                    {activeSubject.practicalMarks} Marks
                  </span>
                </div>

                <ProjectSupportBox subjectName={activeSubject.name} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Dates
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                      {activeSubject.practicalWindow}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Passing Rule
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-700">
                      {activeSubject.passingRule}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/70 divide-y divide-slate-200/60">
                  {activeSubject.practicalBreakdown.map((part) => (
                    <div
                      key={part.item}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-slate-700 font-medium">{part.item}</span>
                      <span className="font-mono font-semibold text-slate-900 shrink-0">
                        {part.marks}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <ClipboardCheck className="w-4 h-4" />
                      <span>Assignments & File Checklist</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      {practicalDoneCount}/{activeSubject.practicalChecklist.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activeSubject.practicalChecklist.map((item) => {
                      const checked = isChecked(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleCheck(item.id)}
                          className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                            checked
                              ? `${theme.softBg} ${theme.softBorder} text-slate-600`
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                              checked
                                ? `${theme.primaryBg} border-transparent text-white`
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-sm font-medium leading-snug ${
                              checked ? 'line-through text-slate-400' : ''
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: PRACTICALS */}
        {activeTab === 'practicals' && (
          <section className="space-y-5">
            <ProjectSupportBox />

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileText className={`w-5 h-5 ${theme.primaryText}`} />
                <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900">
                  CBSE Practicals & Internal Assessment
                </h1>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setPracticalScope('mine')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    practicalScope === 'mine'
                      ? `${theme.primaryBg} text-white`
                      : 'text-slate-600'
                  }`}
                >
                  My Subjects ({userSubjects.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPracticalScope('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    practicalScope === 'all'
                      ? `${theme.primaryBg} text-white`
                      : 'text-slate-600'
                  }`}
                >
                  All Class {currentProfile.classLevel} ({allClassSubjects.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {practicalsList.map((subj) => (
                <div
                  key={subj.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {subj.name}
                      </h2>
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {subj.code}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg ${theme.softBg} ${theme.softText}`}
                    >
                      {subj.practicalMarks} Marks · {subj.practicalLabel}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 divide-y divide-slate-200/60">
                    {subj.practicalBreakdown.map((part) => (
                      <div
                        key={part.item}
                        className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <span className="text-slate-700 font-medium">{part.item}</span>
                        <span className="font-mono font-semibold text-slate-900 shrink-0">
                          {part.marks}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {subj.practicalChecklist.map((chk) => (
                      <div
                        key={chk.id}
                        className="text-xs font-medium text-slate-600 flex items-start gap-2"
                      >
                        <span
                          className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${theme.primaryBg}`}
                        />
                        <span>{chk.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                    <span>{subj.practicalWindow}</span>
                    <span>{subj.passingRule}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: RING-BOUND CALENDAR */}
        {activeTab === 'calendar' && (
          <CalendarView
            userSubjects={userSubjects}
            onSelectSubject={(id) => {
              setSelectedSubjectId(id);
              setActiveTab('subjects');
            }}
            theme={theme}
          />
        )}

        {/* TAB 4: SYLLABUS MATRIX */}
        {activeTab === 'syllabus' && (
          <SyllabusView
            classLevel={currentProfile.classLevel}
            userSubjects={userSubjects}
            isChecked={isChecked}
            toggleCheck={toggleCheck}
            theme={theme}
          />
        )}

        {/* TAB 5: PAPERS */}
        {activeTab === 'papers' && (
          <PapersView
            classLevel={currentProfile.classLevel}
            userSubjects={userSubjects}
            username={currentProfile.username}
            theme={theme}
          />
        )}

        {/* TAB 6: COMMUNITY */}
        {activeTab === 'community' && (
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm">
            <CommunityApplyPage
              defaultUsername={currentProfile.username}
              defaultEmail={currentProfile.email}
              defaultClass={currentProfile.classLevel}
              defaultStream={currentProfile.stream || 'Science'}
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-1 py-1.5 grid grid-cols-6 gap-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold transition-colors ${
                active ? `${theme.primaryText}` : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Project Contact Modal */}
      {showProjectContact && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Project Support Contact
              </h2>
              <button
                type="button"
                onClick={() => setShowProjectContact(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {projectSent ? (
              <div className="py-5 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="text-base font-bold text-slate-900">
                  Request Sent
                </div>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold">{projectSubject}</span> · {projectTopic}. We will reach out at{' '}
                  <span className="font-mono">{projectContactInfo}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setShowProjectContact(false)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!projectTopic.trim() || !projectContactInfo.trim()) return;
                  void submitProjectRequestCloud({
                    subject: projectSubject,
                    topic: projectTopic.trim(),
                    contact: projectContactInfo.trim(),
                    username: currentProfile.username,
                    email: currentProfile.email,
                  }).catch(() => {});
                  setProjectSent(true);
                }}
                className="space-y-3.5"
              >
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Subject
                  </label>
                  <select
                    value={projectSubject}
                    onChange={(e) => setProjectSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                  >
                    {userSubjects.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Topic
                  </label>
                  <input
                    type="text"
                    required
                    value={projectTopic}
                    onChange={(e) => setProjectTopic(e.target.value)}
                    placeholder={`e.g. ${projectSubject || 'Physics'} Project Topic`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Phone or Email
                  </label>
                  <input
                    type="text"
                    required
                    value={projectContactInfo}
                    onChange={(e) => setProjectContactInfo(e.target.value)}
                    placeholder="98XXXXXXXX or name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  Send Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
