export function drawBoardBuddyOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Left excitement lines
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, 34);
  ctx.lineTo(2, 28);
  ctx.moveTo(12, 46);
  ctx.lineTo(0, 46);
  ctx.moveTo(14, 58);
  ctx.lineTo(3, 64);
  ctx.stroke();

  // Body (wavy paper ghost)
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 52);
  ctx.bezierCurveTo(24, 28, 40, 16, 60, 16);
  ctx.bezierCurveTo(80, 16, 96, 28, 96, 52);
  ctx.lineTo(96, 92);
  ctx.quadraticCurveTo(96, 97, 87, 95);
  ctx.lineTo(80, 89);
  ctx.quadraticCurveTo(75, 86, 70, 89);
  ctx.lineTo(64, 95);
  ctx.quadraticCurveTo(60, 98, 56, 95);
  ctx.lineTo(50, 89);
  ctx.quadraticCurveTo(45, 86, 40, 89);
  ctx.lineTo(33, 95);
  ctx.quadraticCurveTo(24, 97, 24, 92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy eyes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(45, 54, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(75, 54, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye sparkles
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(42.5, 50.5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(72.5, 50.5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#60A5FA';
  ctx.beginPath();
  ctx.arc(47.5, 57.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(77.5, 57.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = '#FDA4AF';
  ctx.beginPath();
  ctx.ellipse(35, 64, 4.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(85, 64, 4.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny smile
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(55, 64);
  ctx.quadraticCurveTo(60, 68, 65, 64);
  ctx.stroke();

  // Speech bubble with heart
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(88, 6, 32, 26, 10);
  ctx.fill();
  ctx.stroke();

  // Heart inside speech bubble
  ctx.fillStyle = '#F43F5E';
  ctx.beginPath();
  ctx.moveTo(104, 24);
  ctx.bezierCurveTo(104, 24, 97, 19, 97, 15.5);
  ctx.bezierCurveTo(97, 13.5, 99, 12, 101, 12);
  ctx.bezierCurveTo(102.5, 12, 103.5, 13, 104, 14);
  ctx.bezierCurveTo(104.5, 13, 105.5, 12, 107, 12);
  ctx.bezierCurveTo(109, 12, 111, 13.5, 111, 15.5);
  ctx.bezierCurveTo(111, 19, 104, 24, 104, 24);
  ctx.fill();

  ctx.restore();
}
