import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  LogOut,
  Mail,
  MessageSquareHeart,
  Send,
} from 'lucide-react';
import { SUBJECTS } from '../data/boards';
import { submitFeedbackCloud } from '../lib/supabase';
import { BoardClass, Stream } from '../types/board';
import { UserProfile } from './AuthOnboarding';

interface AccountViewProps {
  profile: UserProfile;
  isGuest: boolean;
  onSaveProfile: (updated: UserProfile) => void;
  onSignOut: () => void;
  onSignInGoogle: () => void;
}

const ADMIN_EMAIL = 'savemyboards@gmail.com';
const PRESET_AVATARS = ['🎓', '⚡', '🚀', '📚', '🧠', '🎯'];

export default function AccountView({
  profile,
  isGuest,
  onSaveProfile,
  onSignOut,
  onSignInGoogle,
}: AccountViewProps) {
  const [avatar, setAvatar] = useState(profile.avatar || '🎓');
  const [username, setUsername] = useState(profile.username);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone || '');
  const [classLevel, setClassLevel] = useState<BoardClass>(profile.classLevel);
  const [studentType, setStudentType] = useState<'Regular' | 'Dummy'>(
    profile.studentType || 'Regular'
  );
  const [stream, setStream] = useState<Exclude<Stream, 'Core'>>(
    profile.stream || 'Science'
  );
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>(
    profile.subjectIds
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Feedback state
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const classSubjects = useMemo(
    () => SUBJECTS.filter((s) => s.classLevel === classLevel),
    [classLevel]
  );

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

  const handleClassSwitch = (cls: BoardClass) => {
    setClassLevel(cls);
    const defaults =
      cls === '10'
        ? ['c10-maths', 'c10-english', 'c10-science', 'c10-sst', 'c10-hindi']
        : ['c12-english', 'c12-physics', 'c12-chemistry', 'c12-maths', 'c12-cs'];
    setSelectedSubjectIds(defaults);
  };

  const toggleSubject = (id: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      avatar,
      username: username.trim().replace(/^@/, '') || 'student',
      email: email.trim().toLowerCase() || profile.email,
      phone: phone.trim(),
      classLevel,
      studentType,
      stream: classLevel === '12' ? stream : undefined,
      subjectCount: selectedSubjectIds.length,
      subjectIds: selectedSubjectIds,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    void submitFeedbackCloud({
      helpful: true,
      note: feedbackText.trim(),
      context: 'account_feedback',
      username,
    }).catch(() => {});

    const mailto = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(
      `Save My Boards Feedback from @${username}`
    )}&body=${encodeURIComponent(
      `${feedbackText.trim()}\n\n---\nClass: ${classLevel}\nEmail: ${email}\nPhone: ${phone || 'N/A'}`
    )}`;
    window.location.href = mailto;
    setFeedbackSent(true);
    setFeedbackText('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ADMIN_EMAIL);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Guest Sign-In Prompt */}
      {isGuest && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-slate-800">
            Sign in with Google to save and sync your account across devices.
          </span>
          <button
            type="button"
            onClick={onSignInGoogle}
            className="shrink-0 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {/* Profile & Details Editor */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Account</h1>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </div>

        {/* Profile Picture */}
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
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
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

        {/* Username, Gmail, Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Gmail / Email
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

        {/* Class, Schooling, Stream */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Class
            </label>
            <select
              value={classLevel}
              onChange={(e) => handleClassSwitch(e.target.value as BoardClass)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
            >
              <option value="12">Class 12</option>
              <option value="10">Class 10</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Schooling
            </label>
            <select
              value={studentType}
              onChange={(e) =>
                setStudentType(e.target.value as 'Regular' | 'Dummy')
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
            >
              <option value="Regular">Regular</option>
              <option value="Dummy">Dummy</option>
            </select>
          </div>

          {classLevel === '12' && (
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Stream
              </label>
              <select
                value={stream}
                onChange={(e) =>
                  setStream(e.target.value as Exclude<Stream, 'Core'>)
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
              >
                <option value="Science">Science</option>
                <option value="Commerce">Commerce</option>
                <option value="Humanities">Humanities</option>
              </select>
            </div>
          )}
        </div>

        {/* Subjects Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Subjects ({selectedSubjectIds.length} selected)
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {classSubjects.map((s) => {
              const active = selectedSubjectIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSubject(s.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          Save Changes
        </button>
      </form>

      {/* Feedback Option */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageSquareHeart className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Feedback</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowFeedback((v) => !v);
              setFeedbackSent(false);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-800"
          >
            {showFeedback ? 'Close' : 'Give Feedback'}
          </button>
        </div>

        {showFeedback && (
          <form onSubmit={handleSendFeedback} className="space-y-3 pt-1">
            {feedbackSent && (
              <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                Thank you! Your feedback has been prepared for {ADMIN_EMAIL}.
              </div>
            )}
            <textarea
              rows={3}
              required
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Share feedback or feature ideas..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 resize-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send to {ADMIN_EMAIL}</span>
            </button>
          </form>
        )}
      </div>

      {/* Contact Us */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Contact Us</div>
            <a
              href={`mailto:${ADMIN_EMAIL}`}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              {ADMIN_EMAIL}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {emailCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <a
            href={`mailto:${ADMIN_EMAIL}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Us</span>
          </a>
        </div>
      </div>

      {/* Log Out */}
      <button
        type="button"
        onClick={onSignOut}
        className="w-full py-3 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span>{isGuest ? 'Exit Guest Mode' : 'Log out'}</span>
      </button>
    </div>
  );
}
