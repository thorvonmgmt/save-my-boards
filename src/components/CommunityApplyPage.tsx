import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Mail,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { submitCommunityAppCloud } from '../lib/firebase';

interface CommunityApplyPageProps {
  onBack?: () => void;
  defaultUsername?: string;
  defaultEmail?: string;
  defaultClass?: '12' | '10';
  defaultStream?: string;
}

const COMMUNITY_APPS_KEY = 'save_my_boards_community_apps_v1';
const ADMIN_EMAIL = 'savemyboards@gmail.com';

const WHATSAPP_GROUPS = {
  class10: {
    label: 'Class 10 Boards WhatsApp Group',
    url: 'https://chat.whatsapp.com/SaveMyBoardsClass10',
  },
  class12Science: {
    label: 'Class 12 Science (PCM/PCB) WhatsApp Group',
    url: 'https://chat.whatsapp.com/SaveMyBoardsClass12Science',
  },
  class12CommerceHumanities: {
    label: 'Class 12 Commerce & Humanities WhatsApp Group',
    url: 'https://chat.whatsapp.com/SaveMyBoardsClass12CommerceArts',
  },
};

function StudentsIllustration() {
  return (
    <svg
      className="w-full max-w-xl mx-auto h-auto select-none"
      viewBox="0 0 560 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="280" cy="206" rx="230" ry="12" fill="#E2E8F0" />

      <g className="animate-float-slow">
        <path d="M85 202C85 155 115 135 145 135C175 135 195 155 195 202H85Z" fill="#2563EB" />
        <circle cx="140" cy="100" r="32" fill="#FDBA74" />
        <path d="M108 94C108 70 128 60 145 60C165 60 172 76 172 94C155 86 125 86 108 94Z" fill="#1E293B" />
        <circle cx="129" cy="102" r="3.5" fill="#0F172A" />
        <circle cx="151" cy="102" r="3.5" fill="#0F172A" />
        <path d="M133 114C137 118 143 118 147 114" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <g className="animate-float-reverse">
        <path d="M175 202C175 150 205 130 235 130C265 130 290 150 290 202H175Z" fill="#F59E0B" />
        <circle cx="232" cy="94" r="34" fill="#FED7AA" />
        <path d="M196 90C196 62 216 52 236 52C258 52 268 68 266 90C248 80 214 80 196 90Z" fill="#7C2D12" />
        <circle cx="220" cy="96" r="9" stroke="#0F172A" strokeWidth="2.4" fill="white" fillOpacity="0.4" />
        <circle cx="244" cy="96" r="9" stroke="#0F172A" strokeWidth="2.4" fill="white" fillOpacity="0.4" />
        <line x1="229" y1="96" x2="235" y2="96" stroke="#0F172A" strokeWidth="2.4" />
        <circle cx="220" cy="96" r="2.8" fill="#0F172A" />
        <circle cx="244" cy="96" r="2.8" fill="#0F172A" />
        <path d="M225 111C229 115 235 115 239 111" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <g className="animate-float-slow">
        <path d="M275 202C275 152 305 132 335 132C365 132 390 152 390 202H275Z" fill="#F43F5E" />
        <circle cx="332" cy="96" r="33" fill="#FDBA74" />
        <path d="M298 92C298 64 316 54 334 54C354 54 366 70 366 92C348 82 316 82 298 92Z" fill="#0F172A" />
        <circle cx="321" cy="98" r="3.5" fill="#0F172A" />
        <circle cx="343" cy="98" r="3.5" fill="#0F172A" />
        <path d="M325 111C330 116 336 116 341 111" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <g className="animate-float-reverse">
        <path d="M365 202C365 156 392 136 422 136C452 136 475 156 475 202H365Z" fill="#10B981" />
        <circle cx="420" cy="102" r="31" fill="#FED7AA" />
        <path d="M388 94C388 70 406 62 422 62C440 62 452 76 452 94C435 84 405 84 388 94Z" fill="#334155" />
        <circle cx="409" cy="104" r="3.3" fill="#0F172A" />
        <circle cx="431" cy="104" r="3.3" fill="#0F172A" />
        <path d="M414 115C418 119 424 119 428 115" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function CommunityApplyPage({
  onBack,
  defaultUsername = '',
  defaultEmail = '',
  defaultClass = '12',
  defaultStream = 'Science',
}: CommunityApplyPageProps) {
  const [showModal, setShowModal] = useState(false);
  const [username, setUsername] = useState(defaultUsername);
  const [email, setEmail] = useState(defaultEmail);
  const [classLevel, setClassLevel] = useState<'12' | '10'>(defaultClass);
  const [stream, setStream] = useState(defaultStream);
  const [goal, setGoal] = useState('Boards 95%+ & Revision');
  const [schoolType, setSchoolType] = useState<'Regular' | 'Dummy'>('Regular');
  const [submitted, setSubmitted] = useState(false);

  const selectedGroup =
    classLevel === '10'
      ? WHATSAPP_GROUPS.class10
      : stream === 'Science'
      ? WHATSAPP_GROUPS.class12Science
      : WHATSAPP_GROUPS.class12CommerceHumanities;

  const mailtoHref = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(
    `Community Application: @${username} (Class ${classLevel}${
      classLevel === '12' ? ` ${stream}` : ''
    })`
  )}&body=${encodeURIComponent(
    `Username: @${username}\nEmail: ${email}\nClass: ${classLevel}\n${
      classLevel === '12' ? `Stream: ${stream}\n` : ''
    }Schooling: ${schoolType}\nGoal: ${goal}`
  )}`;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim()) return;
    try {
      const raw = localStorage.getItem(COMMUNITY_APPS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({
        id: `${Date.now()}`,
        username: username.trim(),
        email: email.trim(),
        classLevel,
        stream: classLevel === '12' ? stream : 'General',
        schoolType,
        goal,
        groupLabel: selectedGroup.label,
        appliedAt: new Date().toISOString(),
      });
      localStorage.setItem(COMMUNITY_APPS_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
    void submitCommunityAppCloud({
      username: username.trim(),
      email: email.trim(),
      classLevel,
      stream: classLevel === '12' ? stream : 'General',
      schoolType,
      goal,
      groupLabel: selectedGroup.label,
    }).catch(() => {});
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A] flex flex-col">
      {onBack && (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/70">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <BrandLogo />
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
        </header>
      )}

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-12 pb-6 sm:pt-16">
        <div className="max-w-2xl mx-auto space-y-5">
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.06]">
            Find Your Tribe,
            <br />
            <span className="text-blue-600">Ace Your Boards.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
            Answer a few quick questions to join your Class 12 or Class 10 WhatsApp study group.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setShowModal(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <span>Apply to Join</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#tracks"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>View Groups</span>
            </a>
          </div>
        </div>

        <div className="w-full mt-10">
          <StudentsIllustration />
        </div>

        <div
          id="tracks"
          className="max-w-4xl w-full mx-auto mt-10 pb-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
        >
          {[
            {
              title: 'Class 10 Boards',
              desc: 'Dedicated Class 10 WhatsApp group for Maths, Science, SST & English.',
            },
            {
              title: 'Class 12 Science (PCM / PCB)',
              desc: 'Physics, Chemistry, Maths & Biology doubts, derivations & practicals.',
            },
            {
              title: 'Class 12 Commerce & Humanities',
              desc: 'Common group for Accountancy, Business, Economics & Humanities.',
            },
          ].map((grp) => (
            <div
              key={grp.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5 shadow-sm"
            >
              <h2 className="text-sm font-bold text-slate-900">{grp.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{grp.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Application Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-6 space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Apply for Community
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-4 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="space-y-1">
                  <div className="text-base font-bold text-slate-900">
                    You&apos;re Ready to Join
                  </div>
                  <p className="text-xs text-slate-500">
                    Your responses are ready for {ADMIN_EMAIL}. Join your group below:
                  </p>
                </div>

                <a
                  href={selectedGroup.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                >
                  <span>Join {selectedGroup.label}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <a
                  href={mailtoHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Forward Answers via Email</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Schooling
                    </label>
                    <select
                      value={schoolType}
                      onChange={(e) =>
                        setSchoolType(e.target.value as 'Regular' | 'Dummy')
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                    >
                      <option value="Regular">Regular</option>
                      <option value="Dummy">Dummy</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Class
                    </label>
                    <select
                      value={classLevel}
                      onChange={(e) => setClassLevel(e.target.value as '12' | '10')}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                    >
                      <option value="12">Class 12</option>
                      <option value="10">Class 10</option>
                    </select>
                  </div>

                  {classLevel === '12' && (
                    <div className="space-y-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Stream
                      </label>
                      <select
                        value={stream}
                        onChange={(e) => setStream(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                      >
                        <option value="Science">Science (PCM/PCB)</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Humanities">Humanities</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    What do you need help with?
                  </label>
                  <input
                    type="text"
                    required
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="Boards 95%+ / Practicals / Doubts"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  Submit &amp; Get WhatsApp Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
