import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { SubjectData } from '../types/board';
import { drawBoardBuddyOnCanvas } from '../utils/drawBoardBuddy';
import {
  renderStrategyCardDataUrl,
  StrategyCardKind,
} from '../utils/exportStrategyCard';

type ShareModalCardType = 'progress' | 'countdown' | StrategyCardKind;

interface ShareCardModalProps {
  username: string;
  classLevel: '12' | '10';
  daysToFirstExam: number;
  doneChapters: number;
  totalChapters: number;
  streak: number;
  subjects?: SubjectData[];
  checkedIds?: Record<string, boolean>;
  onClose: () => void;
}

export default function ShareCardModal({
  username,
  classLevel,
  daysToFirstExam,
  doneChapters,
  totalChapters,
  streak,
  subjects = [],
  checkedIds = {},
  onClose,
}: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cardType, setCardType] = useState<ShareModalCardType>('progress');
  const [dataUrl, setDataUrl] = useState('');

  const pct =
    totalChapters > 0 ? Math.round((doneChapters / totalChapters) * 100) : 0;

  useEffect(() => {
    if (
      cardType === 'datesheet' ||
      cardType === 'weightage' ||
      cardType === 'practical' ||
      cardType === 'sprint'
    ) {
      setDataUrl(
        renderStrategyCardDataUrl({
          kind: cardType,
          classLevel,
          subjects,
          checkedIds,
          username,
        })
      );
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;

    // Clean background
    ctx.fillStyle = '#F8F9FB';
    ctx.fillRect(0, 0, w, h);

    // Outer white card
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(72, 90, w - 144, h - 180, 48);
    ctx.fill();
    ctx.stroke();

    // Brand Logo Badge
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(140, 170, 76, 76, 22);
    ctx.fill();

    // White sheet inside logo
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(160, 186, 36, 44, 6);
    ctx.fill();

    // Checkmark inside logo
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(168, 210);
    ctx.lineTo(175, 218);
    ctx.lineTo(189, 202);
    ctx.stroke();

    // Brand Name
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Save My Boards', 240, 222);

    // Class & Username Pill
    ctx.fillStyle = '#EFF6FF';
    ctx.beginPath();
    ctx.roundRect(140, 290, 380, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`@${username}  ·  Class ${classLevel}`, 172, 327);

    // Main Stat
    if (cardType === 'progress') {
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('MY SYLLABUS PROGRESS', 140, 450);

      ctx.fillStyle = '#2563EB';
      ctx.font = '800 180px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${pct}%`, 135, 640);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 44px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${doneChapters} of ${totalChapters} chapters done`, 140, 720);

      // Progress bar
      ctx.fillStyle = '#F1F5F9';
      ctx.beginPath();
      ctx.roundRect(140, 775, w - 280, 36, 18);
      ctx.fill();

      ctx.fillStyle = '#2563EB';
      const fillW = Math.max(36, ((w - 280) * pct) / 100);
      ctx.beginPath();
      ctx.roundRect(140, 775, fillW, 36, 18);
      ctx.fill();
    } else {
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('MY BOARD COUNTDOWN', 140, 450);

      ctx.fillStyle = '#2563EB';
      ctx.font = '800 190px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${daysToFirstExam}`, 135, 645);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 46px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('days to CBSE 2027 Boards', 140, 725);
    }

    // Streak & Footer Box
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(140, 890, w - 280, 150, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Study Streak: ${streak} day${streak === 1 ? '' : 's'}`, 185, 955);

    ctx.fillStyle = '#64748B';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Small steps. Steady progress.', 185, 1005);

    // URL Footer
    ctx.fillStyle = '#2563EB';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('savemyboards.vercel.app', 140, 1170);

    // Draw Board Buddy on Share Card
    drawBoardBuddyOnCanvas(ctx, 735, 1065, 1.65);

    setDataUrl(canvas.toDataURL('image/png'));
  }, [cardType, username, classLevel, daysToFirstExam, doneChapters, totalChapters, streak, pct, subjects, checkedIds]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `savemyboards-${cardType}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Share Progress Card</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: 'progress', label: `Syllabus (${pct}%)` },
              { id: 'countdown', label: `Countdown (${daysToFirstExam}d)` },
              { id: 'datesheet', label: 'Date Sheet' },
              { id: 'weightage', label: 'Marks Map' },
              { id: 'practical', label: 'Practicals' },
              { id: 'sprint', label: 'Sprint Plan' },
            ] as const
          ).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setCardType(id)}
              className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-all ${
                cardType === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <canvas ref={canvasRef} className="hidden" />
        {dataUrl && (
          <img
            src={dataUrl}
            alt="Shareable progress card"
            className="w-full max-h-[360px] object-contain rounded-xl border border-slate-200 bg-slate-50"
          />
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.share({
                    title: 'Save My Boards',
                    text:
                      cardType === 'progress'
                        ? `My Class ${classLevel} syllabus is ${pct}% done on Save My Boards!`
                        : `${daysToFirstExam} days left for CBSE 2027 Boards!`,
                    url: window.location.origin,
                  });
                } catch {
                  // ignore cancel
                }
              }}
              className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
