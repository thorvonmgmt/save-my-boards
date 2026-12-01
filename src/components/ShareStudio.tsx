import React, { useRef, useState } from 'react';
import { Check, Copy, Download, FileText, ImagePlus, Link2, Receipt, X } from 'lucide-react';
import { encodeSharePayload, VIBE_META } from '../data/quests';
import { CardFormat, SideQuest } from '../types/quest';
import { downloadQuestPng } from '../utils/exportCard';
import { sound } from '../utils/sound';

interface ShareStudioProps {
  quest: SideQuest;
  handle: string;
  onHandleChange: (val: string) => void;
  toHandle: string;
  onToHandleChange: (val: string) => void;
  note: string;
  onNoteChange: (val: string) => void;
  completed: boolean;
}

export const ShareStudio: React.FC<ShareStudioProps> = ({
  quest,
  handle,
  onHandleChange,
  toHandle,
  onToHandleChange,
  note,
  onNoteChange,
  completed,
}) => {
  const [format, setFormat] = useState<CardFormat>('receipt');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const cleanHandle = handle.trim()
    ? handle.trim().startsWith('@')
      ? handle.trim()
      : `@${handle.trim()}`
    : '@member';

  const cleanTo = toHandle.trim()
    ? toHandle.trim().startsWith('@')
      ? toHandle.trim()
      : `@${toHandle.trim()}`
    : '';

  const vibe = VIBE_META[quest.vibe];
  const todayStr = new Date()
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const buildShareUrl = () => {
    const encoded = encodeSharePayload({
      quest,
      fromHandle: cleanHandle,
      toHandle: cleanTo || undefined,
      note: note.trim() || undefined,
      completed,
    });
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?q=${encoded}`;
  };

  const handleCopyLink = async () => {
    sound.playStamp();
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      prompt('Copy your Side Quest link:', url);
    }
  };

  const handleCopyCaption = async () => {
    sound.playTick(740);
    const caption = completed
      ? `logged off for ${quest.minutesReclaimed}m — completed ${quest.id}: ${quest.title.toLowerCase()}.\n${note ? `note: "${note}"\n` : ''}${buildShareUrl()}`
      : `${cleanTo ? `hey ${cleanTo}, ` : ''}anti-brainrot invite (${quest.timeEstimate} offline): ${quest.title.toLowerCase()}.\n${buildShareUrl()}`;

    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      prompt('Copy caption:', caption);
    }
  };

  const handleDownload = async () => {
    sound.playDrop();
    await downloadQuestPng({
      quest,
      format,
      handle: cleanHandle,
      toHandle: cleanTo,
      note,
      completed,
      photoUrl,
    });
  };

  return (
    <div id="story-memo" className="rounded-3xl bg-sq-plum border border-sq-wine/50 p-5 sm:p-6 flex flex-col justify-between h-full space-y-4 text-sq-white">
      {/* Header + Format Switcher */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-sq-mist font-semibold">
          IG Story Memo (9:16)
        </span>

        <div className="inline-flex rounded-full bg-sq-bg/70 border border-white/15 p-0.5">
          <button
            onClick={() => {
              sound.playTick(520);
              setFormat('receipt');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-colors ${
              format === 'receipt'
                ? 'bg-sq-white text-sq-ink font-semibold'
                : 'text-sq-mist hover:text-sq-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            Receipt
          </button>
          <button
            onClick={() => {
              sound.playTick(680);
              setFormat('holo');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-colors ${
              format === 'holo'
                ? 'bg-sq-white text-sq-ink font-semibold'
                : 'text-sq-mist hover:text-sq-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Card
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="rounded-2xl bg-sq-bg/75 border border-white/10 p-4 sm:p-5 flex justify-center">
        {format === 'receipt' ? (
          <div className="w-full max-w-[320px] relative shadow-2xl">
            <div className="receipt-edge-top w-full" />
            <div className="bg-sq-white text-sq-ink px-5 py-4 font-mono relative overflow-hidden">
              <div className="text-center border-b border-dashed border-sq-mist pb-2.5 mb-2.5">
                <div className="font-bold text-sm tracking-widest text-sq-plum">
                  SIDEQUEST CLUB
                </div>
                <div className="text-[9px] text-sq-ink-muted tracking-wider mt-0.5">
                  PROOF OF LIFE • OFFLINE LOG
                </div>
              </div>

              <div className="flex justify-between text-[10px] font-semibold mb-1">
                <span>{cleanHandle.toUpperCase()}</span>
                <span>{quest.id}</span>
              </div>
              <div className="flex justify-between text-[10px] text-sq-ink-muted border-b border-dashed border-sq-mist pb-2.5 mb-3">
                <span>{cleanTo ? `FOR: ${cleanTo.toUpperCase()}` : todayStr}</span>
                <span>{quest.rarity}</span>
              </div>

              <div className="font-display font-extrabold text-2xl uppercase leading-none mb-2 text-sq-ink">
                {quest.title}
              </div>
              <p className="font-sans text-[11px] text-sq-ink-muted leading-relaxed mb-3">
                {quest.prompt}
              </p>

              {photoUrl && (
                <div className="mb-3 rounded-lg overflow-hidden border border-sq-mist">
                  <img src={photoUrl} alt="Quest proof" className="w-full h-28 object-cover" />
                </div>
              )}

              {note.trim() && (
                <div className="border-l-2 border-sq-wine pl-2.5 py-0.5 mb-3 text-[10px] text-sq-ink">
                  <span className="font-semibold block text-[9px] uppercase text-sq-wine">
                    Field Note
                  </span>
                  {note.trim()}
                </div>
              )}

              <div className="border-t border-dashed border-sq-mist pt-2.5 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-sq-ink-muted">CATEGORY</span>
                  <span className="font-semibold">{vibe.label.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sq-ink-muted">TIME OFFLINE</span>
                  <span className="font-semibold">{quest.timeEstimate}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-dashed border-sq-mist text-sq-wine">
                  <span>XP EARNED</span>
                  <span>+{quest.xp} XP</span>
                </div>
              </div>

              <div className="mt-4 pt-1 flex items-center justify-center gap-[2px] h-6 opacity-85">
                {Array.from({ length: 32 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-sq-ink h-full"
                    style={{
                      width: ((idx * 7 + quest.xp) % 3) + 1 + 'px',
                      marginRight: ((idx * 3) % 3) + 'px',
                    }}
                  />
                ))}
              </div>
              <div className="text-center text-[8px] text-sq-ink-muted mt-1.5 tracking-widest">
                RECLAIMED FROM THE FEED
              </div>

              {completed && (
                <div className="animate-stamp absolute bottom-16 right-3 border-2 border-sq-wine text-sq-wine px-2 py-0.5 font-bold text-[11px] tracking-widest bg-sq-white/95 pointer-events-none">
                  VERIFIED IRL
                </div>
              )}
            </div>
            <div className="receipt-edge-bottom w-full" />
          </div>
        ) : (
          <div className="w-full max-w-[320px] rounded-2xl bg-sq-wine text-sq-white p-5 flex flex-col justify-between min-h-[360px] relative shadow-lg border border-white/15">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-sq-mist pb-3 mb-4 border-b border-white/20">
                <span>{cleanTo ? `DARE FOR ${cleanTo.toUpperCase()}` : `SIDEQUEST // ${quest.id}`}</span>
                <span>{quest.rarity}</span>
              </div>

              <div className="text-[10px] font-mono uppercase tracking-wider text-sq-mist mb-1.5">
                {vibe.label}
              </div>

              <h3 className="font-display font-extrabold text-3xl uppercase leading-none text-sq-white mb-3">
                {quest.title}
              </h3>
              <p className="text-xs text-sq-mist leading-relaxed mb-3">
                {quest.prompt}
              </p>

              {photoUrl && (
                <div className="mb-3 rounded-xl overflow-hidden border border-white/20">
                  <img src={photoUrl} alt="Quest proof" className="w-full h-32 object-cover" />
                </div>
              )}

              {note.trim() && (
                <div className="border-l-2 border-sq-white pl-2.5 py-0.5 text-xs text-sq-white">
                  “{note.trim()}”
                </div>
              )}
            </div>

            <div className="pt-3 mt-4 border-t border-white/20 grid grid-cols-3 gap-2 font-mono">
              <div>
                <div className="text-[9px] text-sq-mist/80">OFFLINE</div>
                <div className="text-xs font-semibold text-sq-white">{quest.timeEstimate}</div>
              </div>
              <div>
                <div className="text-[9px] text-sq-mist/80">REWARD</div>
                <div className="text-xs font-semibold text-sq-white">+{quest.xp} XP</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-sq-mist/80">MEMBER</div>
                <div className="text-xs font-semibold text-sq-white truncate">{cleanHandle}</div>
              </div>
            </div>

            {completed && (
              <div className="animate-stamp absolute bottom-14 right-4 border-2 border-sq-white text-sq-white px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest bg-sq-plum/95 pointer-events-none">
                VERIFIED IRL
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inputs: Handle, Dare @friend, Note, Photo */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={handle}
            onChange={(e) => onHandleChange(e.target.value)}
            placeholder="@you"
            maxLength={24}
            className="w-full px-3.5 py-2 rounded-full bg-sq-bg/80 border border-white/15 focus:border-sq-white outline-none text-xs font-mono text-sq-white placeholder:text-sq-mist/50"
          />
          <input
            type="text"
            value={toHandle}
            onChange={(e) => onToHandleChange(e.target.value)}
            placeholder="Dare @friend (opt)"
            maxLength={24}
            className="w-full px-3.5 py-2 rounded-full bg-sq-bg/80 border border-white/15 focus:border-sq-white outline-none text-xs font-mono text-sq-white placeholder:text-sq-mist/50"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Add field note..."
            maxLength={64}
            className="flex-1 px-3.5 py-2 rounded-full bg-sq-bg/80 border border-white/15 focus:border-sq-white outline-none text-xs font-mono text-sq-white placeholder:text-sq-mist/50"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          {photoUrl ? (
            <button
              type="button"
              onClick={() => setPhotoUrl(null)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-sq-wine text-sq-white font-mono text-[11px] shrink-0"
              title="Remove photo"
            >
              <X className="w-3.5 h-3.5" />
              Photo
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-sq-bg/80 border border-white/15 hover:border-sq-white text-sq-mist hover:text-sq-white font-mono text-[11px] shrink-0 transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Photo
            </button>
          )}
        </div>
      </div>

      {/* Share Actions */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-full bg-sq-white hover:bg-sq-mist text-sq-ink font-mono font-semibold text-[11px] uppercase transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Story PNG
        </button>

        <button
          onClick={handleCopyLink}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-sq-bg/70 hover:bg-sq-wine border border-white/20 text-sq-white font-mono font-medium text-[11px] uppercase transition-colors"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              Invite
            </>
          )}
        </button>

        <button
          onClick={handleCopyCaption}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-sq-bg/70 hover:bg-sq-wine border border-white/20 text-sq-white font-mono font-medium text-[11px] uppercase transition-colors"
        >
          {copiedCaption ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Caption
            </>
          )}
        </button>
      </div>
    </div>
  );
};
