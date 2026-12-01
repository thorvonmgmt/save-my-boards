import React, { useState } from 'react';
import { CheckCircle2, FileText, X } from 'lucide-react';
import { SubjectData } from '../types/board';

interface ProjectRequestModalProps {
  subject: SubjectData;
  username: string;
  email: string;
  studentType: 'Regular' | 'Dummy';
  onClose: () => void;
}

export default function ProjectRequestModal({
  subject,
  username,
  email,
  studentType,
  onClose,
}: ProjectRequestModalProps) {
  const [topic, setTopic] = useState('');
  const [contact, setContact] = useState('');
  const [format, setFormat] = useState<'PDF + Print Ready' | 'Handwritten + Bound'>(
    'PDF + Print Ready'
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Investigatory Project File
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
          <span>Paid Service · We prepare & send your complete file</span>
          <span className="font-mono px-2 py-0.5 rounded bg-amber-200/70">PAID</span>
        </div>

        {submitted ? (
          <div className="py-4 space-y-4 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <div className="space-y-1">
              <div className="text-base font-bold text-slate-900">
                Request Recorded
              </div>
              <div className="text-xs font-mono text-slate-600">
                {subject.name} ({subject.code}) · @{username} · {studentType}
              </div>
              <div className="text-xs text-slate-500">
                We will send the {format} project file to {contact} / {email}.
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-slate-700">
              <div>Subject: {subject.name}</div>
              <div>Student: {studentType}</div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Topic (or leave blank for best CBSE topic)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={`e.g. ${subject.name} CBSE Project Topic`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['PDF + Print Ready', 'Handwritten + Bound'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      format === f
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                WhatsApp / Contact Number
              </label>
              <input
                type="tel"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              Request Project File (Paid)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
