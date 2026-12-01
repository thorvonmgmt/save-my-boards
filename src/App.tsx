import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Flame,
  Home as HomeIcon,
  Layers,
  LogOut,
  MessageSquare,
  PieChart,
  Share2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import AuthOnboarding, {
  PENDING_SETUP_KEY,
  UserProfile,
} from './components/AuthOnboarding';
import { MiniBoardBuddy } from './components/BoardMascot';
import BrandLogo from './components/BrandLogo';
import CalendarView from './components/CalendarView';
import CommunityApplyPage from './components/CommunityApplyPage';
import FeedbackPrompt from './components/FeedbackPrompt';
import HomeView from './components/HomeView';
import LandingPage from './components/LandingPage';
import PapersView from './components/PapersView';
import ShareCardModal from './components/ShareCardModal';
import StudyTimerView from './components/StudyTimerView';
import SyllabusView from './components/SyllabusView';
import { SUBJECTS } from './data/boards';
import {
  isSupabaseConfigured,
  loadUserCloudData,
  saveUserCloudData,
  signOutSupabase,
  submitProjectRequestCloud,
  subscribeSupabaseAuth,
  supabase,
} from './lib/supabase';
import { BoardClass, SubjectData } from './types/board';

const CHECKED_KEY = 'save_my_boards_checked_v1';
const PROFILES_KEY = 'save_my_boards_profiles_v1';
const ACTIVE_EMAIL_KEY = 'save_my_boards_active_email_v1';
const STREAK_KEY = 'save_my_boards_streak_v1';

type ActiveTab = 'home' | 'resources' | 'tools' | 'community';
type ResourcesSubTab = 'hub' | 'subjects' | 'practicals' | 'syllabus' | 'papers';
type ToolsSubTab = 'calendar' | 'timer';

const BLUE_THEME = {
  primaryBg: 'bg-blue-600',
  primaryHover: 'hover:bg-blue-700',
  primaryText: 'text-blue-600',
  softBg: 'bg-blue-50',
  softBorder: 'border-blue-200',
  softText: 'text-blue-700',
};

function getDaysRemaining(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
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

  const [presetClass, setPresetClass] = useState<BoardClass | undefined>(() => {
    const params = new URLSearchParams(window.location.search);
    const cls = params.get('class');
    return cls === '10' || cls === '12' ? cls : undefined;
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [guestProfile, setGuestProfile] = useState<UserProfile | null>(null);
  const [showCommunityPage, setShowCommunityPage] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.search.includes('code=') ||
      window.location.hash.includes('access_token=')
    );
  });
  const [oauthUser, setOauthUser] = useState<{
    uid: string;
    email: string;
    username: string;
  } | null>(null);

  // Streak & today's count
  const [streakState, setStreakState] = useState<{
    streak: number;
    lastDate: string;
    todayCount: number;
  }>(() => {
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.lastDate === getTodayKey()) return parsed;
        return { streak: parsed.streak || 1, lastDate: getTodayKey(), todayCount: 0 };
      }
    } catch {
      // ignore
    }
    return { streak: 1, lastDate: getTodayKey(), todayCount: 0 };
  });

  // Project contact modal state
  const [showProjectContact, setShowProjectContact] = useState(false);
  const [projectTopic, setProjectTopic] = useState('');
  const [projectSubject, setProjectSubject] = useState('');
  const [projectContactInfo, setProjectContactInfo] = useState('');
  const [projectSent, setProjectSent] = useState(false);

  const currentProfile =
    (activeEmail ? profiles[activeEmail] || null : null) || guestProfile;
  const isGuest = !activeEmail && Boolean(guestProfile);

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [resourcesSubTab, setResourcesSubTab] =
    useState<ResourcesSubTab>('hub');
  const [toolsSubTab, setToolsSubTab] = useState<ToolsSubTab>('calendar');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [practicalScope, setPracticalScope] = useState<'mine' | 'all'>('mine');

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
      localStorage.setItem(STREAK_KEY, JSON.stringify(streakState));
    } catch {
      // ignore
    }
  }, [streakState]);

  // Sync Supabase Google OAuth session across devices
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsOAuthLoading(false);
      return;
    }

    const handleSession = async (session: { user?: { id: string; email?: string; user_metadata?: Record<string, string> } } | null) => {
      const user = session?.user;
      if (!user || !user.email) {
        setIsOAuthLoading(false);
        return;
      }

      const cleanEmail = user.email.toLowerCase();
      try {
        const cloud = await loadUserCloudData(user.id);
        if (cloud?.profile) {
          const prof = {
            ...(cloud.profile as unknown as UserProfile),
            uid: user.id,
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
          localStorage.removeItem(PENDING_SETUP_KEY);
          setShowAuth(false);
          setIsOAuthLoading(false);
          return;
        }
      } catch {
        // continue to local/pending fallback
      }

      const pendingRaw = localStorage.getItem(PENDING_SETUP_KEY);
      if (pendingRaw) {
        try {
          const pending = JSON.parse(pendingRaw);
          const fallbackSubjects =
            pending.classLevel === '10'
              ? ['c10-maths', 'c10-english', 'c10-science', 'c10-sst', 'c10-hindi']
              : ['c12-english', 'c12-physics', 'c12-chemistry', 'c12-maths', 'c12-cs'];
          const finalSubjectIds =
            Array.isArray(pending.subjectIds) && pending.subjectIds.length > 0
              ? pending.subjectIds
              : fallbackSubjects;
          const newProfile: UserProfile = {
            uid: user.id,
            email: cleanEmail,
            username: pending.username || cleanEmail.split('@')[0],
            avatar: pending.avatar || '🎓',
            studentType: pending.studentType || 'Regular',
            classLevel: pending.classLevel || '12',
            stream: pending.stream,
            subjectCount: pending.subjectCount || finalSubjectIds.length,
            subjectIds: finalSubjectIds,
          };
          setProfiles((prev) => ({ ...prev, [newProfile.email]: newProfile }));
          setActiveEmail(newProfile.email);
          localStorage.removeItem(PENDING_SETUP_KEY);
          setShowAuth(false);
          setIsOAuthLoading(false);
          void saveUserCloudData(user.id, {
            profile: newProfile as unknown as Record<string, unknown>,
          }).catch(() => {});
          return;
        } catch {
          // ignore
        }
      }

      // Signed in with Google directly without prior setup: open Slide 1 with Google email bound
      const fallbackName =
        user.user_metadata?.full_name?.toLowerCase().replace(/\s+/g, '_') ||
        cleanEmail.split('@')[0];
      setOauthUser({
        uid: user.id,
        email: cleanEmail,
        username: fallbackName,
      });
      setShowAuth(true);
      setIsOAuthLoading(false);
    };

    let handled = false;
    const safeHandleSession = async (
      session: { user?: { id: string; email?: string; user_metadata?: Record<string, string> } } | null
    ) => {
      if (session?.user && handled) return;
      if (session?.user) {
        handled = true;
        if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
      await handleSession(session);
    };

    const unsub = subscribeSupabaseAuth((session) => {
      if (session) {
        void safeHandleSession(session);
      }
    });

    // Check existing session (after Supabase's detectSessionInUrl finishes)
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        void safeHandleSession(data.session);
      } else if (
        !window.location.search.includes('code=') &&
        !window.location.hash.includes('access_token=')
      ) {
        setIsOAuthLoading(false);
      }
    });

    // Safety timeout so loading spinner never gets stuck
    const timer = window.setTimeout(() => {
      setIsOAuthLoading(false);
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      unsub();
    };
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

  const handleLoginComplete = (profile: UserProfile) => {
    setProfiles((prev) => ({
      ...prev,
      [profile.email]: profile,
    }));
    if (profile.uid && isSupabaseConfigured) {
      void saveUserCloudData(profile.uid, {
        profile: profile as unknown as Record<string, unknown>,
      }).catch(() => {});
    }
    setActiveEmail(profile.email);
    setGuestProfile(null);
    setSelectedSubjectId(profile.subjectIds[0] || '');
    setIsEditingProfile(false);
    setShowAuth(false);
    setOauthUser(null);
    setShowCommunityPage(false);
    setActiveTab('home');
  };

  const handleExploreGuest = (cls?: BoardClass) => {
    const targetCls = cls || presetClass || '12';
    const defaultIds =
      targetCls === '10'
        ? ['c10-maths', 'c10-english', 'c10-science', 'c10-sst', 'c10-hindi']
        : ['c12-english', 'c12-physics', 'c12-chemistry', 'c12-maths', 'c12-cs'];
    setGuestProfile({
      email: 'guest@savemyboards.local',
      username: 'student',
      avatar: '🎓',
      studentType: 'Regular',
      classLevel: targetCls,
      stream: targetCls === '12' ? 'Science' : undefined,
      subjectCount: 5,
      subjectIds: defaultIds,
    });
    setSelectedSubjectId(defaultIds[0]);
    setShowAuth(false);
    setActiveTab('home');
  };

  const handleSignOut = () => {
    void signOutSupabase().catch(() => {});
    setActiveEmail(null);
    setGuestProfile(null);
    setIsEditingProfile(false);
    setShowAuth(false);
    setOauthUser(null);
    setShowCommunityPage(false);
    setActiveTab('home');
  };

  const toggleCheck = (id: string) => {
    const key = currentProfile ? `${currentProfile.email}:${id}` : id;
    const wasChecked = !!checkedIds[key];

    if (!wasChecked) {
      const today = getTodayKey();
      setStreakState((prev) => ({
        streak: prev.lastDate === today ? Math.max(1, prev.streak) : prev.streak + 1,
        lastDate: today,
        todayCount: prev.lastDate === today ? prev.todayCount + 1 : 1,
      }));
    }

    setCheckedIds((prev) => {
      const next = {
        ...prev,
        [key]: !prev[key],
      };
      if (currentProfile?.uid && isSupabaseConfigured) {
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

  if (isOAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center gap-3 p-4">
        <BrandLogo />
        <p className="text-sm font-semibold text-slate-600">
          Signing you in with Google...
        </p>
      </div>
    );
  }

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
        onStartLogin={(cls) => {
          if (cls) setPresetClass(cls);
          setShowAuth(true);
        }}
        onExploreGuest={(cls) => handleExploreGuest(cls)}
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
        initialProfile={
          isEditingProfile
            ? currentProfile
            : oauthUser
            ? {
                uid: oauthUser.uid,
                email: oauthUser.email,
                username: oauthUser.username,
                avatar: '🎓',
                studentType: 'Regular',
                classLevel: presetClass || '12',
                stream: 'Science',
                subjectCount: 5,
                subjectIds:
                  presetClass === '10'
                    ? ['c10-maths', 'c10-english', 'c10-science', 'c10-sst', 'c10-hindi']
                    : ['c12-english', 'c12-physics', 'c12-chemistry', 'c12-maths', 'c12-cs'],
              }
            : null
        }
        presetClass={presetClass}
        onCancelEdit={
          isEditingProfile
            ? () => setIsEditingProfile(false)
            : () => {
                setOauthUser(null);
                setShowAuth(false);
              }
        }
      />
    );
  }

  const theme = BLUE_THEME;
  const daysLeft = getDaysRemaining(activeSubject.examDate);
  const practicalDoneCount = activeSubject.practicalChecklist.filter((item) =>
    isChecked(item.id)
  ).length;
  const activeSubjectChapters = activeSubject.syllabus.flatMap((u) => u.chapters);
  const activeSubjectChaptersDone = activeSubjectChapters.filter((c) =>
    isChecked(c.id)
  ).length;
  const activeChaptersLeft = Math.max(
    0,
    activeSubjectChapters.length - activeSubjectChaptersDone
  );
  const activeProgressPct =
    activeSubjectChapters.length > 0
      ? Math.round(
          (activeSubjectChaptersDone / activeSubjectChapters.length) * 100
        )
      : 0;

  const totalChaptersAll = userSubjects.reduce(
    (sum, s) => sum + s.syllabus.reduce((uSum, u) => uSum + u.chapters.length, 0),
    0
  );
  const totalChaptersDoneAll = userSubjects.reduce(
    (sum, s) =>
      sum +
      s.syllabus.reduce(
        (uSum, u) => uSum + u.chapters.filter((c) => isChecked(c.id)).length,
        0
      ),
    0
  );

  const firstExamDays = userSubjects[0]
    ? getDaysRemaining(userSubjects[0].examDate)
    : 77;

  const practicalsList = practicalScope === 'mine' ? userSubjects : allClassSubjects;

  const NAV_ITEMS = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'resources', label: 'Resources', icon: BookOpen },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'community', label: 'Community', icon: Users },
  ] as const;

  const navigateFromHome = (
    target:
      | 'subjects'
      | 'practicals'
      | 'calendar'
      | 'syllabus'
      | 'papers'
      | 'timer'
      | 'community'
  ) => {
    if (target === 'community') {
      setActiveTab('community');
    } else if (target === 'calendar' || target === 'timer') {
      setToolsSubTab(target);
      setActiveTab('tools');
    } else {
      setResourcesSubTab(target);
      setActiveTab('resources');
    }
  };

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
        className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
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
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-left"
          >
            <BrandLogo accentClass={theme.primaryText} size="sm" />
          </button>

          {/* Desktop Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === 'resources') setResourcesSubTab('hub');
                    setActiveTab(id);
                  }}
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

          {/* Right Controls: Streak + Share + Profile + Sign Out */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              title="Daily Study Streak"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold"
            >
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>{streakState.streak}d</span>
            </span>

            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              title="Share Progress Card"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Share</span>
            </button>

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
              <span className="text-xs font-semibold max-w-[85px] truncate">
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
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <HomeView
            username={currentProfile.username}
            isGuest={isGuest}
            classLevel={currentProfile.classLevel}
            daysToFirstExam={firstExamDays}
            doneChapters={totalChaptersDoneAll}
            totalChapters={totalChaptersAll}
            streak={streakState.streak}
            onNavigate={navigateFromHome}
            onSignIn={() => {
              setGuestProfile(null);
              setShowAuth(true);
            }}
          />
        )}

        {/* TAB 2: RESOURCES (4-Cube Launcher + Subjects, Practicals, Syllabus, Papers) */}
        {activeTab === 'resources' && (
          <div className="space-y-5">
            {resourcesSubTab === 'hub' ? (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex items-center gap-4">
                  <MiniBoardBuddy className="w-12 h-12" />
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Your Resources
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-slate-500">
                      Pick a card to open subjects, practicals, syllabus, or CBSE papers.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:gap-5 max-w-3xl mx-auto">
                  {[
                    {
                      id: 'subjects' as const,
                      title: 'Subjects',
                      stat: `${userSubjects.length} subjects`,
                      icon: Layers,
                      bg: 'bg-blue-600 text-white border-blue-600',
                      iconBg: 'bg-white/20 text-white',
                      shape: 'rounded-[36px] rounded-tr-[14px]',
                    },
                    {
                      id: 'practicals' as const,
                      title: 'Practicals',
                      stat: 'Files & marks',
                      icon: FileText,
                      bg: 'bg-white text-slate-900 border-slate-200',
                      iconBg: 'bg-blue-50 text-blue-600',
                      shape: 'rounded-[36px] rounded-tl-[14px]',
                    },
                    {
                      id: 'syllabus' as const,
                      title: 'Syllabus',
                      stat: `${totalChaptersDoneAll}/${totalChaptersAll} done`,
                      icon: BookOpen,
                      bg: 'bg-white text-slate-900 border-slate-200',
                      iconBg: 'bg-emerald-50 text-emerald-600',
                      shape: 'rounded-[36px] rounded-br-[14px]',
                    },
                    {
                      id: 'papers' as const,
                      title: 'Papers',
                      stat: 'SQP & Past PYQs',
                      icon: FileSpreadsheet,
                      bg: 'bg-slate-900 text-white border-slate-900',
                      iconBg: 'bg-white/15 text-white',
                      shape: 'rounded-[36px] rounded-bl-[14px]',
                    },
                  ].map(({ id, title, stat, icon: Icon, bg, iconBg, shape }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setResourcesSubTab(id)}
                      className={`aspect-square sm:aspect-[4/3] ${shape} border p-5 sm:p-7 flex flex-col justify-between text-left shadow-sm hover:-translate-y-1 transition-all duration-200 ${bg}`}
                    >
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center ${iconBg}`}
                      >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div>
                        <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                          {title}
                        </div>
                        <div className="text-xs font-semibold opacity-75 mt-0.5">
                          {stat}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="no-print flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setResourcesSubTab('hub')}
                  className="shrink-0 py-2 px-3 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  ← All
                </button>
                {(
                  [
                    { id: 'subjects', label: 'Subjects' },
                    { id: 'practicals', label: 'Practicals' },
                    { id: 'syllabus', label: 'Syllabus' },
                    { id: 'papers', label: 'Papers' },
                  ] as const
                ).map(({ id, label }) => {
                  const active = resourcesSubTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setResourcesSubTab(id)}
                      className={`flex-1 min-w-[76px] py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            {resourcesSubTab === 'subjects' && (
          <div className="space-y-5">
            {/* Calm Encouraging Banner with Board Buddy */}
            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <MiniBoardBuddy className="w-9 h-9" />
                <span className="text-xs sm:text-sm font-semibold text-slate-700">
                  {streakState.todayCount > 0
                    ? `${streakState.todayCount} item${
                        streakState.todayCount === 1 ? '' : 's'
                      } done today, nice.`
                    : 'One calm step at a time. Pick a chapter when ready.'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="text-slate-600">
                  {activeChaptersLeft} chapters left in {activeSubject.name}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700">
                  {activeProgressPct}%
                </span>
              </div>
            </div>

            {/* Subject Pills */}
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
                      className={`text-xs px-1.5 py-0.5 rounded ${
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

            {/* Subject Header & Progress Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                    {activeSubject.name}
                  </h1>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                    {activeSubject.code}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                    {activeSubject.examDateDisplay} · {activeSubject.examTime}
                  </span>
                </div>

                <span
                  className={`text-sm font-bold px-3 py-1.5 rounded-xl ${theme.softBg} ${theme.softText}`}
                >
                  {daysLeft > 0 ? `${daysLeft} days left` : 'Completed'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Subject Progress</span>
                  <span>
                    {activeSubjectChaptersDone}/{activeSubjectChapters.length} chapters
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${activeProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* PART 1: THEORY */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <PieChart className={`w-5 h-5 ${theme.primaryText}`} />
                    <h2 className="text-base font-bold text-slate-900">Theory</h2>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                    {activeSubject.theoryMarks} Marks
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">
                      Theory {activeSubject.theoryMarks}
                    </span>
                    <span className={theme.primaryText}>
                      {activeSubject.practicalLabel} {activeSubject.practicalMarks}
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
                      <span className="font-semibold text-slate-900 shrink-0">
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
                    <span className="text-xs font-semibold text-slate-600">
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
                            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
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
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg ${theme.primaryBg} text-white`}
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
                    <div className="mt-1 text-sm font-bold text-slate-900">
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
                      <span className="font-semibold text-slate-900 shrink-0">
                        {part.marks}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <ClipboardCheck className="w-4 h-4" />
                      <span>Assignments &amp; File Checklist</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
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
                          className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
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

            <FeedbackPrompt context="subjects" username={currentProfile.username} />
          </div>
        )}

        {resourcesSubTab === 'practicals' && (
          <section className="space-y-5">
            <ProjectSupportBox />

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileText className={`w-5 h-5 ${theme.primaryText}`} />
                <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900">
                  CBSE Practicals &amp; Internal Assessment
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
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {subj.code}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg ${theme.softBg} ${theme.softText}`}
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
                        <span className="font-semibold text-slate-900 shrink-0">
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

                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 text-[11px] text-slate-500">
                    <span>{subj.practicalWindow}</span>
                    <span>{subj.passingRule}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

            {resourcesSubTab === 'syllabus' && (
              <div className="space-y-5">
                <SyllabusView
                  classLevel={currentProfile.classLevel}
                  userSubjects={userSubjects}
                  isChecked={isChecked}
                  toggleCheck={toggleCheck}
                  theme={theme}
                />
                <FeedbackPrompt context="syllabus" username={currentProfile.username} />
              </div>
            )}

            {resourcesSubTab === 'papers' && (
              <div className="space-y-5">
                <PapersView
                  classLevel={currentProfile.classLevel}
                  userSubjects={userSubjects}
                  username={currentProfile.username}
                  theme={theme}
                />
                <FeedbackPrompt context="papers" username={currentProfile.username} />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TOOLS (Calendar + Study Timer & Stopwatch) */}
        {activeTab === 'tools' && (
          <div className="space-y-5">
            <div className="no-print flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto">
              {(
                [
                  { id: 'calendar', label: 'Calendar' },
                  { id: 'timer', label: 'Timer & Stopwatch' },
                ] as const
              ).map(({ id, label }) => {
                const active = toolsSubTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setToolsSubTab(id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {toolsSubTab === 'calendar' && (
              <CalendarView
                userSubjects={userSubjects}
                onSelectSubject={(id) => {
                  setSelectedSubjectId(id);
                  setResourcesSubTab('subjects');
                  setActiveTab('resources');
                }}
                theme={theme}
              />
            )}

            {toolsSubTab === 'timer' && (
              <StudyTimerView
                username={currentProfile.username}
                classLevel={currentProfile.classLevel}
                daysToFirstExam={firstExamDays}
                streak={streakState.streak}
                userSubjects={userSubjects}
                userEmail={currentProfile.email}
              />
            )}
          </div>
        )}

        {/* TAB 4: COMMUNITY */}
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

      {/* Mobile Bottom Navigation Bar (4 Clean Tabs) */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-2 py-1.5 grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id === 'resources') setResourcesSubTab('hub');
                setActiveTab(id);
              }}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-[10px] font-semibold transition-colors ${
                active ? `${theme.primaryText}` : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Shareable Progress Card Modal */}
      {showShareModal && (
        <ShareCardModal
          username={currentProfile.username}
          classLevel={currentProfile.classLevel}
          daysToFirstExam={firstExamDays}
          doneChapters={totalChaptersDoneAll}
          totalChapters={totalChaptersAll}
          streak={streakState.streak}
          onClose={() => setShowShareModal(false)}
        />
      )}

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
                  <span>{projectContactInfo}</span>.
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
