import { BoardClass, SubjectData } from '../types/board';
import { drawBoardBuddyOnCanvas } from './drawBoardBuddy';

export type StrategyCardKind = 'datesheet' | 'weightage' | 'practical' | 'sprint';

interface StrategyExportOptions {
  kind: StrategyCardKind;
  classLevel: BoardClass;
  subjects: SubjectData[];
  checkedIds?: Record<string, boolean>;
  username?: string;
}

function getDaysLeft(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function drawSaveMyBoardsMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 36;
  ctx.scale(s, s);

  // Rounded cobalt square
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.roundRect(2, 2, 32, 32, 10);
  ctx.fill();

  // White document
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(11, 10.5);
  ctx.arcTo(11, 9, 12.5, 9, 1.5);
  ctx.lineTo(21, 9);
  ctx.lineTo(25, 13);
  ctx.lineTo(25, 25.5);
  ctx.arcTo(25, 27, 23.5, 27, 1.5);
  ctx.lineTo(12.5, 27);
  ctx.arcTo(11, 27, 11, 25.5, 1.5);
  ctx.closePath();
  ctx.fill();

  // Folded corner
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(21, 9);
  ctx.lineTo(25, 13);
  ctx.lineTo(22, 13);
  ctx.arcTo(21, 13, 21, 12, 1);
  ctx.closePath();
  ctx.fill();

  // Checkmark
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(14.5, 19.2);
  ctx.lineTo(17, 21.7);
  ctx.lineTo(21.8, 16.5);
  ctx.stroke();

  ctx.restore();
}

function drawBrandWatermarkLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.045)';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 6);

  for (let row = -620; row <= 620; row += 220) {
    for (let col = -560; col <= 560; col += 420) {
      ctx.fillText('SAVE MY BOARDS · @savemyboards', col, row);
    }
  }
  ctx.restore();
}

function drawHeaderAndFooter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  badgeText: string,
  title: string,
  subtitle: string
) {
  // Background & outer card
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(48, 48, w - 96, h - 96, 40);
  ctx.fill();
  ctx.stroke();

  // Subtle diagonal brand watermark inside the card
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(48, 48, w - 96, h - 96, 40);
  ctx.clip();
  drawBrandWatermarkLayer(ctx, w, h);
  ctx.restore();

  // Top brand row
  drawSaveMyBoardsMark(ctx, 96, 92, 64);
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 32px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Save My Boards', 176, 134);

  // Right pill badge
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  const pillW = Math.max(190, ctx.measureText(badgeText).width + 44);
  ctx.fillStyle = '#EFF6FF';
  ctx.strokeStyle = '#BFDBFE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(w - 96 - pillW, 102, pillW, 46, 23);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2563EB';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, w - 96 - pillW / 2, 132);
  ctx.textAlign = 'left';

  // Main title & subtitle
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 50px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(title, 96, 232);

  ctx.fillStyle = '#475569';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 96, 274);

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 304);
  ctx.lineTo(w - 96, 304);
  ctx.stroke();

  // Footer watermark bar
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(96, h - 164);
  ctx.lineTo(w - 96, h - 164);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SaveMyBoards · Strategic Study Sheet', 96, h - 110);
  ctx.fillStyle = '#2563EB';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('@savemyboards · Free CBSE Class 10 & 12 Prep', 96, h - 78);

  // Board Buddy mascot in bottom-right corner
  drawBoardBuddyOnCanvas(ctx, 845, h - 220, 1.15);
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 3 && ctx.measureText(`${clipped}...`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}...`;
}

export function renderStrategyCardDataUrl({
  kind,
  classLevel,
  subjects,
  checkedIds = {},
}: StrategyExportOptions): string {
  const canvas = document.createElement('canvas');
  const w = 1080;
  const h = 1350;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const sortedByDate = [...subjects].sort((a, b) =>
    a.examDate.localeCompare(b.examDate)
  );

  if (kind === 'datesheet') {
    drawHeaderAndFooter(
      ctx,
      w,
      h,
      `CLASS ${classLevel} STRATEGY`,
      'Exam Date Sheet & Gaps',
      'Plan revision around the tightest gaps between your board exams'
    );

    let y = 342;
    const rows = sortedByDate.slice(0, 6);
    rows.forEach((subj, idx) => {
      const daysLeft = getDaysLeft(subj.examDate);
      const gap =
        idx > 0
          ? Math.round(
              (new Date(subj.examDate).getTime() -
                new Date(rows[idx - 1].examDate).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          : null;

      ctx.fillStyle = idx === 0 ? '#EFF6FF' : '#F8FAFC';
      ctx.strokeStyle = idx === 0 ? '#93C5FD' : '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(96, y, w - 192, 122, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 28px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.fillText(`${subj.name} (${subj.code})`, 128, y + 48);

      ctx.fillStyle = '#475569';
      ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        `${subj.examDateDisplay} · ${subj.examDay} · ${subj.examTime}`,
        128,
        y + 88
      );

      // Right badge: days left / gap
      const statusText =
        daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? 'TODAY' : 'DONE';
      ctx.fillStyle = '#2563EB';
      ctx.font = '800 28px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(statusText, w - 128, y + 52);

      ctx.fillStyle = '#64748B';
      ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        gap !== null ? `${gap}d gap from prev` : 'First board paper',
        w - 128,
        y + 88
      );
      ctx.textAlign = 'left';

      y += 140;
    });
  } else if (kind === 'weightage') {
    drawHeaderAndFooter(
      ctx,
      w,
      h,
      `CLASS ${classLevel} BLUEPRINT`,
      'High-Weightage Marks Map',
      'Focus first on the highest-scoring units across your subjects'
    );

    const rankedUnits = subjects
      .flatMap((s) =>
        s.marksDistribution.map((u) => ({
          subject: s.name,
          unit: u.name,
          marks: u.marks,
          theoryMarks: s.theoryMarks,
        }))
      )
      .sort((a, b) => b.marks - a.marks)
      .slice(0, 7);

    let y = 342;
    const maxMarks = Math.max(...rankedUnits.map((u) => u.marks), 1);
    rankedUnits.forEach((item, idx) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(96, y, w - 192, 102, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2563EB';
      ctx.font = '800 22px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.fillText(`#${idx + 1} · ${item.subject}`, 124, y + 38);

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      const clippedUnit = truncateText(ctx, item.unit, 560);
      ctx.fillText(clippedUnit, 124, y + 72);

      // Weightage bar
      const barW = 190;
      const fillW = Math.max(24, Math.round((item.marks / maxMarks) * barW));
      ctx.fillStyle = '#DBEAFE';
      ctx.beginPath();
      ctx.roundRect(w - 124 - barW, y + 58, barW, 14, 7);
      ctx.fill();

      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.roundRect(w - 124 - barW, y + 58, fillW, 14, 7);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 26px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${item.marks} Marks`, w - 124, y + 42);
      ctx.textAlign = 'left';

      y += 118;
    });
  } else if (kind === 'practical') {
    drawHeaderAndFooter(
      ctx,
      w,
      h,
      `CLASS ${classLevel} PRACTICALS`,
      'Practical & Viva Gameplan',
      'Lock in 20–30 internal marks before theory exams begin'
    );

    let y = 342;
    subjects.slice(0, 5).forEach((subj) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(96, y, w - 192, 148, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 28px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.fillText(`${subj.name} · ${subj.practicalLabel}`, 128, y + 44);

      ctx.fillStyle = '#2563EB';
      ctx.font = '800 26px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${subj.practicalMarks} Marks`, w - 128, y + 44);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#475569';
      ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
      const splitSummary = subj.practicalBreakdown
        .slice(0, 3)
        .map((p) => `${p.item} (${p.marks}m)`)
        .join(' · ');
      ctx.fillText(truncateText(ctx, splitSummary, w - 256), 128, y + 84);

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        `Window: ${subj.practicalWindow} · ${truncateText(ctx, subj.passingRule, 460)}`,
        128,
        y + 120
      );

      y += 166;
    });
  } else {
    // 7-Day Exam Sprint Cheat Sheet
    drawHeaderAndFooter(
      ctx,
      w,
      h,
      `CLASS ${classLevel} SPRINT`,
      'Chapter Progress & Sprint',
      'Remaining chapters per subject — finish high-yield units first'
    );

    let y = 342;
    sortedByDate.slice(0, 6).forEach((subj) => {
      const chapters = subj.syllabus.flatMap((u) => u.chapters);
      const done = chapters.filter((c) => checkedIds[c.id]).length;
      const total = chapters.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(96, y, w - 192, 122, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 28px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.fillText(subj.name, 128, y + 46);

      ctx.fillStyle = '#475569';
      ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(
        `${done}/${total} chapters done · Exam ${subj.examDateDisplay}`,
        128,
        y + 84
      );

      // Progress bar on right
      const barW = 220;
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(w - 128 - barW, y + 66, barW, 16, 8);
      ctx.fill();

      ctx.fillStyle = pct >= 70 ? '#16A34A' : '#2563EB';
      ctx.beginPath();
      ctx.roundRect(
        w - 128 - barW,
        y + 66,
        Math.max(14, Math.round((pct / 100) * barW)),
        16,
        8
      );
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 26px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${pct}%`, w - 128, y + 48);
      ctx.textAlign = 'left';

      y += 140;
    });
  }

  return canvas.toDataURL('image/png');
}

export function downloadStrategyCardPng(options: StrategyExportOptions) {
  const dataUrl = renderStrategyCardDataUrl(options);
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.download = `savemyboards-class${options.classLevel}-${options.kind}.png`;
  link.href = dataUrl;
  link.click();
}
