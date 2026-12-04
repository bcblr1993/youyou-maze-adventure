import { roundRect, drawStarShape, drawMiniDrop } from './canvasUtils.js';

export function drawCharacterSprite(ctx, cx, cy, size, options) {
  const {
    who = 'youyou',
    costume = 'explorer',
    time = 0,
    dir = 'right',
    water = 0,
    maxWater = 1,
    hasGun = false,
    gunLevel = 1,
    trappedInBubble = false,
    bounceScale = 1,
    hopTimer = 0
  } = options;

  ctx.save();
  ctx.translate(cx, cy);

  // 跳跃弧线（移动时轻快小跳）
  const hopOffset = hopTimer > 0 ? -Math.sin((hopTimer / 0.16) * Math.PI) * (size * 0.14) : 0;
  const bob = Math.sin(time * 0.0055 + (who === 'baba' ? 1.4 : 0)) * (size * 0.028);

  // 脚下阴影（跳起时稍微变小）
  const shadowScale = 1 - Math.abs(hopOffset) / (size * 0.45);
  ctx.fillStyle = 'rgba(40, 30, 60, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.38, size * 0.28 * shadowScale, size * 0.095 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob + hopOffset);
  ctx.scale(bounceScale, bounceScale);

  // 披风
  if ((who === 'youyou' && (costume === 'explorer' || costume === 'hero')) || (who === 'baba' && costume === 'hero')) {
    const wave = Math.sin(time * 0.008) * size * 0.03;
    ctx.fillStyle = costume === 'hero' ? '#ef4444' : '#ff6b4a';
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.2, size * 0.022);
    ctx.beginPath();
    ctx.moveTo(-size * 0.15, -size * 0.01);
    ctx.quadraticCurveTo(-size * 0.34, size * 0.14, -size * 0.35 + wave, size * 0.29);
    ctx.lineTo(size * 0.35 + wave, size * 0.29);
    ctx.quadraticCurveTo(size * 0.34, size * 0.14, size * 0.15, -size * 0.01);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 身体
  const bodyW = who === 'baba' ? size * 0.43 : size * 0.37;
  const bodyH = who === 'baba' ? size * 0.34 : size * 0.28;
  const bodyY = who === 'baba' ? size * 0.02 : size * 0.06;
  let bodyColor = who === 'baba' ? '#3b82f6' : '#ff8c42';
  if (who === 'youyou' && costume === 'dino') bodyColor = '#22c55e';
  if (who === 'youyou' && costume === 'bunny') bodyColor = '#f472b6';
  if (costume === 'hero') bodyColor = '#2563eb';
  if (who === 'baba' && costume === 'chef') bodyColor = '#f8fafc';

  ctx.fillStyle = bodyColor;
  roundRect(ctx, -bodyW / 2, bodyY, bodyW, bodyH, size * 0.13);
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, size * 0.028);
  ctx.strokeStyle = '#2c2a3a';
  ctx.stroke();

  // 小领结 / 胸前徽章
  if (costume === 'hero') {
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, 0, bodyY + bodyH * 0.48, size * 0.085, size * 0.04);
    ctx.fill();
  } else if (who === 'baba' && costume === 'chef') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, bodyY + bodyH * 0.24, size * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // 头部
  const headR = who === 'baba' ? size * 0.245 : size * 0.235;
  const headY = who === 'baba' ? -size * 0.14 : -size * 0.09;

  // 兔耳朵
  if (who === 'youyou' && costume === 'bunny') {
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.5, size * 0.026);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * headR * 0.48, headY - headR * 0.92);
      ctx.rotate(side * 0.18);
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.068, size * 0.165, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.01, size * 0.034, size * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 脸蛋
  ctx.fillStyle = '#ffe2c2';
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, size * 0.028);
  ctx.strokeStyle = '#2c2a3a';
  ctx.stroke();

  // 头发
  ctx.fillStyle = who === 'baba' ? '#362b2c' : '#4d3626';
  ctx.beginPath();
  ctx.arc(0, headY - headR * 0.18, headR * 0.96, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  // 粉嫩腮红
  ctx.fillStyle = 'rgba(255, 118, 128, 0.48)';
  ctx.beginPath();
  ctx.arc(-headR * 0.56, headY + headR * 0.22, headR * 0.18, 0, Math.PI * 2);
  ctx.arc(headR * 0.56, headY + headR * 0.22, headR * 0.18, 0, Math.PI * 2);
  ctx.fill();

  // 眼睛朝向 + 自然眨眼
  const lookX = dir === 'left' ? -headR * 0.08 : dir === 'right' ? headR * 0.08 : 0;
  const lookY = dir === 'up' ? -headR * 0.06 : dir === 'down' ? headR * 0.06 : 0;
  const isBlinking = ((time + (who === 'baba' ? 1200 : 0)) % 3400) > 3250;

  if (isBlinking) {
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.4, size * 0.025);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * headR * 0.36, headY + headR * 0.04, headR * 0.11, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#2c2a3a';
    ctx.beginPath();
    ctx.arc(-headR * 0.36 + lookX, headY + headR * 0.02 + lookY, headR * 0.115, 0, Math.PI * 2);
    ctx.arc(headR * 0.36 + lookX, headY + headR * 0.02 + lookY, headR * 0.115, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-headR * 0.39 + lookX, headY - headR * 0.02 + lookY, headR * 0.045, 0, Math.PI * 2);
    ctx.arc(headR * 0.33 + lookX, headY - headR * 0.02 + lookY, headR * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // 爸爸眼镜
  if (who === 'baba') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.5, size * 0.026);
    ctx.beginPath();
    ctx.arc(-headR * 0.36, headY + headR * 0.02, headR * 0.24, 0, Math.PI * 2);
    ctx.moveTo(-headR * 0.12, headY + headR * 0.02);
    ctx.lineTo(headR * 0.12, headY + headR * 0.02);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(headR * 0.36, headY + headR * 0.02, headR * 0.24, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 嘴巴
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = Math.max(1.5, size * 0.026);
  if (trappedInBubble) {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(0, headY + headR * 0.42, headR * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, headY + headR * 0.28, headR * 0.25, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // 帽子饰品
  if (costume === 'explorer') {
    ctx.fillStyle = who === 'baba' ? '#eab308' : '#fbbf24';
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.4, size * 0.024);
    ctx.beginPath();
    ctx.ellipse(0, headY - headR * 0.72, headR * 1.18, headR * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, headY - headR * 0.78, headR * 0.7, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  } else if (who === 'youyou' && costume === 'dino') {
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.4, size * 0.024);
    ctx.beginPath();
    ctx.arc(0, headY - headR * 0.45, headR * 0.94, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    for (const ang of [-0.55, 0, 0.55]) {
      ctx.save();
      ctx.translate(
        Math.sin(ang) * headR * 0.76,
        headY - headR * 0.45 - Math.cos(ang) * headR * 0.92
      );
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-size * 0.04, 0);
      ctx.lineTo(0, -size * 0.105);
      ctx.lineTo(size * 0.04, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (who === 'baba' && costume === 'chef') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.4, size * 0.024);
    roundRect(ctx, -headR * 0.68, headY - headR * 1.38, headR * 1.36, headR * 0.72, size * 0.09);
    ctx.fill();
    ctx.stroke();
  }

  // 矢量玩具星星手枪
  if (hasGun) {
    const gunColors = ['#38bdf8', '#f59e0b', '#ec4899', '#8b5cf6'];
    const col = gunColors[Math.min(3, gunLevel - 1)];
    ctx.save();
    ctx.translate(size * 0.22, size * 0.14);
    ctx.fillStyle = col;
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = Math.max(1.2, size * 0.02);
    roundRect(ctx, -size * 0.06, -size * 0.06, size * 0.24, size * 0.11, size * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, size * 0.04, -size * 0.005, size * 0.045, size * 0.02);
    ctx.fill();
    ctx.restore();
  }

  // 头顶水量小水滴徽章
  if (maxWater > 0 && !trappedInBubble) {
    const pillW = size * 0.54;
    const pillH = size * 0.22;
    const py = headY - headR * 1.72;
    ctx.fillStyle = water > 0 ? 'rgba(224, 242, 254, 0.96)' : 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = water > 0 ? '#0284c7' : '#94a3b8';
    ctx.lineWidth = Math.max(1.2, size * 0.022);
    roundRect(ctx, -pillW / 2, py, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = water > 0 ? '#0ea5e9' : '#94a3b8';
    drawMiniDrop(ctx, -pillW * 0.24, py + pillH * 0.48, pillH * 0.26);
    ctx.fill();

    ctx.fillStyle = water > 0 ? '#0369a1' : '#64748b';
    ctx.font = `800 ${Math.max(10, Math.round(size * 0.15))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${water}/${maxWater}`, pillW * 0.11, py + pillH / 2 + 0.5);
  }

  // 单人模式爸爸泡泡囚笼
  if (trappedInBubble) {
    const bubbleR = size * 0.46 + Math.sin(time * 0.005) * (size * 0.02);
    const grad = ctx.createRadialGradient(-bubbleR * 0.3, -bubbleR * 0.3, bubbleR * 0.1, 0, 0, bubbleR);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.65, 'rgba(125, 211, 252, 0.28)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.55)');

    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)';
    ctx.lineWidth = Math.max(2, size * 0.032);
    ctx.beginPath();
    ctx.arc(0, -size * 0.02, bubbleR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-bubbleR * 0.42, -bubbleR * 0.44, bubbleR * 0.2, bubbleR * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0369a1';
    ctx.font = `800 ${Math.max(10, Math.round(size * 0.15))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('救命!', 0, -bubbleR - size * 0.07);
  }

  ctx.restore();
}
