export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawStarShape(ctx, cx, cy, outerR, innerR, points = 5, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function cellNoise(r, c, salt = 0) {
  const n = Math.sin(r * 127.1 + c * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function drawMiniDrop(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.15);
  ctx.quadraticCurveTo(x + r * 1.05, y + r * 0.1, x + r * 0.85, y + r * 0.55);
  ctx.arc(x, y + r * 0.45, r * 0.85, 0.12, Math.PI - 0.12);
  ctx.quadraticCurveTo(x - r * 1.05, y + r * 0.1, x, y - r * 1.15);
  ctx.closePath();
}
