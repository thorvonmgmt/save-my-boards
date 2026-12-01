import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check } from 'lucide-react';
import { SUBJECTS } from '../data/boards';
import { BoardClass, Stream } from '../types/board';
import BrandLogo from './BrandLogo';

export interface UserProfile {
  email: string;
  username: string;
  avatar?: string;
  studentType: 'Regular' | 'Dummy';
  classLevel: BoardClass;
  stream?: Exclude<Stream, 'Core'>;
  subjectCount: number;
  subjectIds: string[];
}

interface AuthOnboardingProps {
  onComplete: (profile: UserProfile) => void;
  existingProfiles: Record<string, UserProfile>;
  initialProfile?: UserProfile | null;
  onCancelEdit?: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

const PRESET_AVATARS = ['🎓', '⚡', '🚀', '📚', '🧠', '🎯'];

const STREAM_DEFAULTS: Record<Exclude<Stream, 'Core'>, string[]> = {
  Science: [
    'c12-english',
    'c12-physics',
    'c12-chemistry',
    'c12-maths',
    'c12-cs',
    'c12-pe',
  ],
  Commerce: [
    'c12-english',
    'c12-accountancy',
    'c12-bst',
    'c12-economics',
    'c12-applied-maths',
    'c12-pe',
  ],
  Humanities: [
    'c12-english',
    'c12-history',
    'c12-polsci',
    'c12-geography',
    'c12-psychology',
    'c12-pe',
  ],
};

const CLASS10_DEFAULTS = [
  'c10-maths',
  'c10-english',
  'c10-science',
  'c10-sst',
  'c10-hindi',
  'c10-it',
];

function GoogleLogo() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function decodeJwtPayload(token: string): { email?: string; picture?: string } {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

export default function AuthOnboarding({
  onComplete,
  existingProfiles,
  initialProfile,
  onCancelEdit,
}: AuthOnboardingProps) {
  const [step, setStep] = useState<'slide1' | 'slide2' | 'google' | 'returning'>(
    'slide1'
  );
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [emailError, setEmailError] = useState('');
  const [username, setUsername] = useState(initialProfile?.username || '');
  const [avatar, setAvatar] = useState<string>(initialProfile?.avatar || '🎓');
  const [studentType, setStudentType] = useState<'Regular' | 'Dummy'>(
    initialProfile?.studentType || 'Regular'
  );
  const [classLevel, setClassLevel] = useState<BoardClass>(
    initialProfile?.classLevel || '12'
  );
  const [stream, setStream] = useState<Exclude<Stream, 'Core'>>(
    initialProfile?.stream || 'Science'
  );
  const [subjectCount, setSubjectCount] = useState<number>(
    initialProfile?.subjectCount || 5
  );
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(
    initialProfile?.subjectIds || STREAM_DEFAULTS.Science.slice(0, 5)
  );
  const [showAllStreamSubjects, setShowAllStreamSubjects] = useState(false);

  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const googleClientId = (import.meta as unknown as { env?: Record<string, string> })
    .env?.VITE_GOOGLE_CLIENT_ID;

  const savedProfilesList = useMemo(
    () => Object.values(existingProfiles),
    [existingProfiles]
  );

  // Load real Google Identity Services if VITE_GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if ((step !== 'google' && step !== 'returning') || !googleClientId) return;

    const initGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (resp) => {
          const payload = decodeJwtPayload(resp.credential);
          if (!payload.email) return;
          const clean = payload.email.toLowerCase();
          if (step === 'returning' && existingProfiles[clean]) {
            onComplete(existingProfiles[clean]);
            return;
          }
          onComplete({
            email: clean,
            username: username.trim().replace(/^@/, '') || clean.split('@')[0],
            avatar: avatar || payload.picture || '🎓',
            studentType,
            classLevel,
            stream: classLevel === '12' ? stream : undefined,
            subjectCount,
            subjectIds: selectedSubjectIds,
          });
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
      });
    };

    if (window.google?.accounts?.id) {
      initGsi();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.body.appendChild(script);
  }, [
    step,
    googleClientId,
    existingProfiles,
    onComplete,
    username,
    avatar,
    studentType,
    classLevel,
    stream,
    subjectCount,
    selectedSubjectIds,
  ]);

  const getDefaults = (cls: BoardClass, st: Exclude<Stream, 'Core'>, count: number) => {
    const list = cls === '12' ? STREAM_DEFAULTS[st] : CLASS10_DEFAULTS;
    return list.slice(0, count);
  };

  const classSubjects = useMemo(() => {
    const allForClass = SUBJECTS.filter((s) => s.classLevel === classLevel);
    if (classLevel === '10' || showAllStreamSubjects) {
      return allForClass;
    }
    return allForClass.filter((s) => s.stream === stream || s.stream === 'Core');
  }, [classLevel, stream, showAllStreamSubjects]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClassChange = (cls: BoardClass) => {
    setClassLevel(cls);
    setShowAllStreamSubjects(false);
    setSelectedSubjectIds(getDefaults(cls, stream, subjectCount));
  };

  const handleStreamChange = (st: Exclude<Stream, 'Core'>) => {
    setStream(st);
    setShowAllStreamSubjects(false);
    setSelectedSubjectIds(getDefaults('12', st, subjectCount));
  };

  const handleSubjectCountChange = (count: number) => {
    setSubjectCount(count);
    setSelectedSubjectIds((prev) => {
      if (prev.length === count) return prev;
      if (prev.length > count) return prev.slice(0, count);
      const defaults = getDefaults(classLevel, stream, count);
      const next = [...prev];
      for (const id of defaults) {
        if (next.length >= count) break;
        if (!next.includes(id)) next.push(id);
      }
      return next;
    });
  };

  const toggleSubject = (id: string) => {
    setSelectedSubjectIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= subjectCount) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleSlide1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    if (!initialProfile) {
      setSelectedSubjectIds(getDefaults(classLevel, stream, subjectCount));
    }
    setStep('slide2');
  };

  const handleSlide2Next = () => {
    if (selectedSubjectIds.length !== subjectCount) return;
    if (initialProfile) {
      onComplete({
        email: initialProfile.email,
        username: username.trim().replace(/^@/, ''),
        avatar,
        studentType,
        classLevel,
        stream: classLevel === '12' ? stream : undefined,
        subjectCount,
        subjectIds: selectedSubjectIds,
      });
      return;
    }
    setStep('google');
  };

  const handleGoogleSubmit = (chosenEmail: string) => {
    const clean = chosenEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setEmailError('Enter a valid Google email');
      return;
    }
    setEmailError('');

    if (step === 'returning') {
      const existing = existingProfiles[clean];
      if (existing) {
        onComplete(existing);
        return;
      }
      setEmail(clean);
      setStep('slide1');
      return;
    }

    onComplete({
      email: clean,
      username: username.trim().replace(/^@/, ''),
      avatar,
      studentType,
      classLevel,
      stream: classLevel === '12' ? stream : undefined,
      subjectCount,
      subjectIds: selectedSubjectIds,
    });
  };

  const stepLabel =
    step === 'slide1'
      ? '1 / 3'
      : step === 'slide2'
      ? '2 / 3'
      : step === 'google'
      ? '3 / 3'
      : '';

  return (
    <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          {stepLabel && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
              {initialProfile ? stepLabel.replace('/ 3', '/ 2') : stepLabel}
            </span>
          )}
        </div>

        {/* SLIDE 1: AVATAR, USERNAME, CLASS, SCHOOLING, STREAM, SUBJECT COUNT */}
        {step === 'slide1' && (
          <form onSubmit={handleSlide1Next} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Profile Picture
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatar(av)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-base border transition-all ${
                      avatar === av
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/30'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    {av}
                  </button>
                ))}
                <label className="w-9 h-9 rounded-full flex items-center justify-center border border-dashed border-slate-300 bg-white hover:bg-slate-50 cursor-pointer text-slate-600 overflow-hidden">
                  {avatar.startsWith('data:') ? (
                    <img
                      src={avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Class
                </label>
                <select
                  value={classLevel}
                  onChange={(e) => handleClassChange(e.target.value as BoardClass)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="12">Class 12</option>
                  <option value="10">Class 10</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Schooling
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Regular', 'Dummy'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setStudentType(type)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                        studentType === type
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {classLevel === '12' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Stream
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Science', 'Commerce', 'Humanities'] as const).map((st) => {
                    const active = stream === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStreamChange(st)}
                        className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                How many subjects
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[4, 5, 6].map((num) => {
                  const active = subjectCount === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSubjectCountChange(num)}
                      className={`py-2.5 rounded-xl border text-sm font-bold transition-all ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {onCancelEdit && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {!initialProfile && (
              <button
                type="button"
                onClick={() => setStep('returning')}
                className="w-full pt-1 text-center text-xs font-semibold text-blue-600 hover:underline"
              >
                Already set up? Sign in with Google
              </button>
            )}
          </form>
        )}

        {/* SLIDE 2: SELECT SUBJECTS */}
        {step === 'slide2' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Select Subjects
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700">
                {selectedSubjectIds.length} / {subjectCount}
              </span>
            </div>

            {classLevel === '12' && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {showAllStreamSubjects ? 'All Class 12 Subjects' : `${stream} + Core`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllStreamSubjects((v) => !v)}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  {showAllStreamSubjects ? 'Stream only' : 'Show all subjects'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
              {classSubjects.map((subj) => {
                const selected = selectedSubjectIds.includes(subj.id);
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => toggleSubject(subj.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                      selected
                        ? 'bg-blue-50 border-blue-300 text-blue-900'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                      <span className="text-sm font-semibold">{subj.name}</span>
                    </div>
                    <span className="text-xs text-slate-500">{subj.code}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep('slide1')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={selectedSubjectIds.length !== subjectCount}
                onClick={handleSlide2Next}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
              >
                <span>{initialProfile ? 'Save' : 'Next'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 3 (OR RETURNING): GOOGLE LOGIN */}
        {(step === 'google' || step === 'returning') && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <GoogleLogo />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {step === 'google'
                    ? 'Save & Sync with Google'
                    : 'Sign in with Google'}
                </div>
                <div className="text-xs text-slate-500">
                  {step === 'google'
                    ? `@${username} · Class ${classLevel} · ${selectedSubjectIds.length} subjects`
                    : 'Access your saved board plan on any device'}
                </div>
              </div>
            </div>

            {googleClientId ? (
              <div ref={googleBtnRef} className="w-full flex justify-center py-2" />
            ) : (
              <>
                {step === 'returning' && savedProfilesList.length > 0 && (
                  <div className="space-y-2">
                    {savedProfilesList.map((prof) => (
                      <button
                        key={prof.email}
                        type="button"
                        onClick={() => onComplete(prof)}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-left transition-colors"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            @{prof.username}
                          </div>
                          <div className="text-xs text-slate-500">{prof.email}</div>
                        </div>
                        <span className="text-xs font-semibold px-2 py-1 rounded-md bg-slate-100 text-slate-700">
                          Class {prof.classLevel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleGoogleSubmit(email);
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError('');
                      }}
                      placeholder="name@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {emailError && (
                      <p className="text-xs font-medium text-rose-600">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 transition-colors shadow-sm"
                  >
                    <GoogleLogo />
                    <span>Continue with Google</span>
                  </button>
                </form>
              </>
            )}

            <button
              type="button"
              onClick={() => setStep(step === 'google' ? 'slide2' : 'slide1')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
