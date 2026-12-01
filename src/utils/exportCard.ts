import { VIBE_META } from '../data/quests';
import { CardFormat, SideQuest } from '../types/quest';

interface ExportOptions {
  quest: SideQuest;
  format: CardFormat;
  handle: string;
  toHandle?: string;
  note: string;
  completed: boolean;
  photoUrl?: string | null;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let drawX = x;
  let drawY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    drawX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    drawY = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

export async function downloadQuestPng(opts: ExportOptions) {
  const { quest, format, handle, toHandle, note, completed, photoUrl } = opts;
  const width = 1080;
  const height = 1920; // True 9:16 Instagram Story Memo dimensions
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cleanHandle = handle.trim()
    ? handle.trim().startsWith('@')
      ? handle.trim()
      : `@${handle.trim()}`
    : '@member';

  const cleanTo = toHandle?.trim()
    ? toHandle.trim().startsWith('@')
      ? toHandle.trim()
      : `@${toHandle.trim()}`
    : '';

  const vibe = VIBE_META[quest.vibe];
  const loadedImg = photoUrl ? await loadImage(photoUrl) : null;

  // Black base background
  ctx.fillStyle = '#0C0C10';
  ctx.fillRect(0, 0, width, height);

  // Subtle IG Story top & bottom club branding
  ctx.fillStyle = '#E4E6EB';
  ctx.textAlign = 'center';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('MEMO FROM SIDEQUEST CLUB', width / 2, 118);

  ctx.fillStyle = '#E4E6EB';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('EARN 500+ XP TO UNLOCK THE CLOSED CLUB', width / 2, height - 92);

  if (format === 'receipt') {
    const rx = 120;
    const ry = 175;
    const rw = width - 240;
    const rh = height - 350;

    // Plum depth shadow
    ctx.fillStyle = '#44142C';
    ctx.fillRect(rx + 14, ry + 18, rw, rh);

    // Crisp white receipt paper
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rx, ry, rw, rh);

    // Serrated top teeth
    ctx.fillStyle = '#0C0C10';
    for (let x = rx; x < rx + rw; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x + 12, ry + 12);
      ctx.lineTo(x + 24, ry);
      ctx.closePath();
      ctx.fill();
    }
    // Serrated bottom teeth
    for (let x = rx; x < rx + rw; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, ry + rh);
      ctx.lineTo(x + 12, ry + rh - 12);
      ctx.lineTo(x + 24, ry + rh);
      ctx.closePath();
      ctx.fill();
    }

    const padX = rx + 64;
    const innerW = rw - 128;
    let cy = ry + 84;

    ctx.fillStyle = '#44142C';
    ctx.textAlign = 'center';
    ctx.font = '600 36px "JetBrains Mono", monospace';
    ctx.fillText('SIDEQUEST CLUB', width / 2, cy);
    cy += 34;

    ctx.font = '400 19px "JetBrains Mono", monospace';
    ctx.fillStyle = '#3A3B42';
    ctx.fillText('PROOF OF LIFE • OFFLINE LOG', width / 2, cy);
    cy += 34;

    ctx.strokeStyle = '#E4E6EB';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(padX, cy);
    ctx.lineTo(padX + innerW, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    cy += 42;

    ctx.textAlign = 'left';
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillStyle = '#0C0C10';
    const dateStr = new Date()
      .toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
      .toUpperCase();

    ctx.fillText(cleanHandle.toUpperCase(), padX, cy);
    ctx.textAlign = 'right';
    ctx.fillText(quest.id, padX + innerW, cy);
    cy += 32;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3A3B42';
    ctx.font = '400 19px "JetBrains Mono", monospace';
    ctx.fillText(cleanTo ? `DARE TO: ${cleanTo.toUpperCase()}` : dateStr, padX, cy);
    ctx.textAlign = 'right';
    ctx.fillText(quest.rarity, padX + innerW, cy);
    cy += 32;

    ctx.strokeStyle = '#E4E6EB';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(padX, cy);
    ctx.lineTo(padX + innerW, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    cy += 56;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0C0C10';
    ctx.font = '800 44px "Barlow Condensed", sans-serif';
    const titleLines = wrapText(ctx, quest.title, innerW);
    for (const line of titleLines) {
      ctx.fillText(line, padX, cy);
      cy += 48;
    }
    cy += 14;

    ctx.fillStyle = '#3A3B42';
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    const promptLines = wrapText(ctx, quest.prompt, innerW);
    for (const line of promptLines.slice(0, loadedImg ? 4 : 6)) {
      ctx.fillText(line, padX, cy);
      cy += 35;
    }
    cy += 18;

    if (loadedImg) {
      drawCoverImage(ctx, loadedImg, padX, cy, innerW, 240, 12);
      cy += 260;
    }

    if (note.trim()) {
      ctx.fillStyle = '#6A2444';
      ctx.fillRect(padX, cy, 4, 72);
      ctx.fillStyle = '#6A2444';
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.fillText('FIELD NOTE', padX + 18, cy + 22);
      ctx.fillStyle = '#0C0C10';
      ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
      const noteLines = wrapText(ctx, note.trim(), innerW - 22);
      ctx.fillText(noteLines[0] || '', padX + 18, cy + 54);
    }

    const statsY = ry + rh - 250;
    ctx.strokeStyle = '#E4E6EB';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(padX, statsY);
    ctx.lineTo(padX + innerW, statsY);
    ctx.stroke();
    ctx.setLineDash([]);

    let sy = statsY + 42;
    const rows = [
      ['CATEGORY', vibe.label.toUpperCase()],
      ['TIME OFFLINE', quest.timeEstimate],
      ['XP EARNED', `+${quest.xp} XP`],
    ];
    for (const [k, v] of rows) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#3A3B42';
      ctx.font = '400 20px "JetBrains Mono", monospace';
      ctx.fillText(k, padX, sy);
      ctx.textAlign = 'right';
      ctx.fillStyle = k === 'XP EARNED' ? '#6A2444' : '#0C0C10';
      ctx.font = '600 21px "JetBrains Mono", monospace';
      ctx.fillText(v, padX + innerW, sy);
      sy += 38;
    }

    const barY = ry + rh - 96;
    ctx.fillStyle = '#0C0C10';
    let bx = padX + 50;
    const barEnd = padX + innerW - 50;
    let seed = quest.id.charCodeAt(quest.id.length - 1) || 42;
    while (bx < barEnd) {
      seed = (seed * 16807) % 2147483647;
      const bw = (seed % 3) * 3 + 2;
      const gap = ((seed >> 3) % 3) * 3 + 3;
      if (bx + bw < barEnd) {
        ctx.fillRect(bx, barY, bw, 40);
      }
      bx += bw + gap;
    }

    if (completed) {
      ctx.save();
      ctx.translate(width / 2 + 120, ry + rh - 310);
      ctx.rotate(-0.12);
      ctx.strokeStyle = '#6A2444';
      ctx.lineWidth = 5;
      ctx.strokeRect(-155, -36, 310, 72);
      ctx.fillStyle = '#6A2444';
      ctx.textAlign = 'center';
      ctx.font = '600 30px "JetBrains Mono", monospace';
      ctx.fillText('VERIFIED IRL', 0, 10);
      ctx.restore();
    }
  } else {
    // PLUM + WINE 9:16 IG STORY MEMO CARD
    const cx = 100;
    const cy = 185;
    const cw = width - 200;
    const ch = height - 370;

    drawRoundedRect(ctx, cx, cy, cw, ch, 32);
    ctx.fillStyle = '#44142C';
    ctx.fill();

    ctx.save();
    drawRoundedRect(ctx, cx, cy, cw, ch, 32);
    ctx.clip();
    ctx.fillStyle = '#6A2444';
    ctx.fillRect(cx, cy, cw, 20);
    ctx.restore();

    const pad = cx + 68;
    const innerW = cw - 136;
    let y = cy + 98;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E4E6EB';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText(
      cleanTo ? `DARE FOR ${cleanTo.toUpperCase()}` : `SIDEQUEST // ${quest.id}`,
      pad,
      y
    );

    ctx.textAlign = 'right';
    ctx.fillText(quest.rarity, pad + innerW, y);
    y += 30;

    ctx.strokeStyle = 'rgba(228,230,235,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + innerW, y);
    ctx.stroke();
    y += 58;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E4E6EB';
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillText(vibe.label.toUpperCase(), pad, y);
    y += 66;

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 58px "Barlow Condensed", sans-serif';
    const titleLines = wrapText(ctx, quest.title, innerW);
    for (const line of titleLines) {
      ctx.fillText(line, pad, y);
      y += 64;
    }
    y += 20;

    ctx.fillStyle = '#E4E6EB';
    ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
    const promptLines = wrapText(ctx, quest.prompt, innerW);
    for (const line of promptLines.slice(0, loadedImg ? 4 : 6)) {
      ctx.fillText(line, pad, y);
      y += 40;
    }

    if (loadedImg) {
      y += 20;
      drawCoverImage(ctx, loadedImg, pad, y, innerW, 280, 18);
      y += 296;
    }

    if (note.trim()) {
      y += 22;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(pad, y, 4, 78);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
      const noteLines = wrapText(ctx, `"${note.trim()}"`, innerW - 26);
      ctx.fillText(noteLines[0] || '', pad + 22, y + 44);
    }

    const botY = cy + ch - 170;
    ctx.strokeStyle = 'rgba(228,230,235,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, botY);
    ctx.lineTo(pad + innerW, botY);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E4E6EB';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('OFFLINE', pad, botY + 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(quest.timeEstimate, pad, botY + 88);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#E4E6EB';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('REWARD', width / 2, botY + 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(`+${quest.xp} XP`, width / 2, botY + 88);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#E4E6EB';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('MEMBER', pad + innerW, botY + 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(cleanHandle, pad + innerW, botY + 88);

    if (completed) {
      ctx.save();
      ctx.translate(width / 2 + 150, cy + ch - 290);
      ctx.rotate(-0.1);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.strokeRect(-145, -36, 290, 72);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText('VERIFIED IRL', 0, 10);
      ctx.restore();
    }
  }

  const link = document.createElement('a');
  link.download = `sidequest-${quest.id.toLowerCase()}-${format}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
