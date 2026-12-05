import { roundRect, drawStarShape, drawMiniDrop } from './canvasUtils.js';
import { getSprite } from './spriteLoader.js';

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
  const bob = Math.sin(time * 0.0055 + (who === 'baba' ? 1.4 : 0)) * (size * 0.025);

  // 脚下阴影
  const shadowScale = 1 - Math.abs(hopOffset) / (size * 0.45);
  ctx.fillStyle = 'rgba(40, 30, 60, 0.19)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.39, size * 0.29 * shadowScale, size * 0.095 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob + hopOffset);
  ctx.scale(bounceScale, bounceScale);

  const sprite = getSprite(who);
  if (sprite) {
    // 超人光环
    if (costume === 'hero') {
      const auraR = size * 0.42 + Math.sin(time * 0.008) * size * 0.02;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 绘制手绘精灵（向左走时水平镜像）
    ctx.save();
    if (dir === 'left') ctx.scale(-1, 1);
    const drawS = size * 1.06;
    ctx.drawImage(sprite, -drawS / 2, -drawS * 0.54, drawS, drawS);
    ctx.restore();

    // 换装趣味小饰品叠加，让首页和游戏中换装依然直观可爱
    _drawCostumeAccessoryOverlay(ctx, size, who, costume);

    // 玩具星星手枪
    if (hasGun) {
      _drawHeldBlaster(ctx, size, gunLevel);
    }

    // 头顶水量水滴徽章
    if (maxWater > 0 && !trappedInBubble) {
      _drawWaterBadge(ctx, size, -size * 0.56, water, maxWater);
    }

    // 单人模式爸爸泡泡囚笼
    if (trappedInBubble) {
      _drawTrappedBubble(ctx, size, time);
    }

    ctx.restore();
    return;
  }

  // ===== 矢量兜底绘制（未加载完成前） =====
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

  const headR = who === 'baba' ? size * 0.245 : size * 0.235;
  const headY = who === 'baba' ? -size * 0.14 : -size * 0.09;

  ctx.fillStyle = '#ffe2c2';
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2c2a3a';
  ctx.beginPath();
  ctx.arc(-headR * 0.36, headY + headR * 0.02, headR * 0.11, 0, Math.PI * 2);
  ctx.arc(headR * 0.36, headY + headR * 0.02, headR * 0.11, 0, Math.PI * 2);
  ctx.fill();

  if (hasGun) _drawHeldBlaster(ctx, size, gunLevel);
  if (maxWater > 0 && !trappedInBubble) _drawWaterBadge(ctx, size, headY - headR * 1.72, water, maxWater);
  if (trappedInBubble) _drawTrappedBubble(ctx, size, time);

  ctx.restore();
}

function _drawCostumeAccessoryOverlay(ctx, size, who, costume) {
  if (who === 'youyou' && costume === 'dino') {
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.4;
    for (const ox of [-0.14, 0, 0.14]) {
      ctx.beginPath();
      ctx.moveTo(ox * size - size * 0.045, -size * 0.38);
      ctx.lineTo(ox * size, -size * 0.5);
      ctx.lineTo(ox * size + size * 0.045, -size * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (who === 'youyou' && costume === 'bunny') {
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * size * 0.12, -size * 0.44);
      ctx.rotate(side * 0.18);
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.055, size * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (costume === 'hero') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.2;
    drawStarShape(ctx, -size * 0.24, -size * 0.28, size * 0.09, size * 0.042);
    ctx.fill();
    ctx.stroke();
  } else if (who === 'baba' && costume === 'explorer') {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.38, size * 0.26, size * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -size * 0.4, size * 0.15, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  } else if (who === 'baba' && costume === 'chef') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    roundRect(ctx, -size * 0.15, -size * 0.53, size * 0.3, size * 0.17, size * 0.06);
    ctx.fill();
    ctx.stroke();
  }
}

function _drawHeldBlaster(ctx, size, gunLevel) {
  const gunColors = ['#38bdf8', '#f59e0b', '#ec4899', '#8b5cf6'];
  const col = gunColors[Math.min(3, gunLevel - 1)];
  ctx.save();
  ctx.translate(size * 0.25, size * 0.12);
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

function _drawWaterBadge(ctx, size, py, water, maxWater) {
  const slots = Math.max(1, Math.min(4, maxWater));
  const filled = Math.max(0, Math.min(slots, water));
  const dropR = size * (slots >= 4 ? 0.068 : 0.078);
  const step = dropR * 2.35;
  const pillW = Math.max(size * 0.3, slots * step + dropR * 1.45);
  const pillH = dropR * 3.25;

  ctx.fillStyle = filled > 0 ? 'rgba(224, 242, 254, 0.96)' : 'rgba(255, 255, 255, 0.88)';
  ctx.strokeStyle = filled > 0 ? '#0284c7' : '#cbd5e1';
  ctx.lineWidth = Math.max(1.2, size * 0.02);
  roundRect(ctx, -pillW / 2, py, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();

  const dy = py + pillH * 0.47;
  for (let i = 0; i < slots; i++) {
    const dx = -((slots - 1) * step) / 2 + i * step;
    if (i < filled) {
      const grad = ctx.createLinearGradient(dx, dy - dropR, dx, dy + dropR * 1.2);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = Math.max(1, size * 0.016);
      drawMiniDrop(ctx, dx, dy, dropR);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(dx - dropR * 0.28, dy + dropR * 0.16, dropR * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(1, size * 0.015);
      drawMiniDrop(ctx, dx, dy, dropR);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function _drawTrappedBubble(ctx, size, time) {
  const bubbleR = size * 0.47 + Math.sin(time * 0.005) * (size * 0.02);
  const grad = ctx.createRadialGradient(-bubbleR * 0.3, -bubbleR * 0.3, bubbleR * 0.1, 0, 0, bubbleR);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
  grad.addColorStop(0.65, 'rgba(125, 211, 252, 0.24)');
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
