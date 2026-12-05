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

    // 脚下浅色柔光底环（装满魔法药水或拿手枪时更显眼）
    if (water > 0 || hasGun) {
      const auraCol = hasGun ? 'rgba(192, 132, 252, 0.22)' : 'rgba(56, 189, 248, 0.22)';
      ctx.fillStyle = auraCol;
      ctx.beginPath();
      ctx.ellipse(0, size * 0.34, size * 0.34, size * 0.12, 0, 0, Math.PI * 2);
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

    // 精致立体玩具星星手枪（随朝向左右翻转）
    if (hasGun) {
      _drawHeldBlaster(ctx, size, gunLevel, dir, time);
    }

    // 头顶精致小巧水滴徽章
    if (maxWater > 0 && !trappedInBubble) {
      _drawWaterBadge(ctx, size, -size * 0.53, water, maxWater);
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

  if (hasGun) _drawHeldBlaster(ctx, size, gunLevel, dir, time);
  if (maxWater > 0 && !trappedInBubble) _drawWaterBadge(ctx, size, headY - headR * 1.68, water, maxWater);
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

function _drawHeldBlaster(ctx, size, gunLevel, dir = 'right', time = 0) {
  const gunPalettes = [
    ['#7dd3fc', '#0284c7'],
    ['#fde047', '#d97706'],
    ['#f9a8d4', '#db2777'],
    ['#c4b5fd', '#7c3aed']
  ];
  const [topCol, botCol] = gunPalettes[Math.min(3, gunLevel - 1)];
  ctx.save();
  if (dir === 'left') ctx.scale(-1, 1);
  ctx.translate(size * 0.22, size * 0.11);

  // 1. 倾斜舒适手柄
  ctx.save();
  ctx.translate(-size * 0.055, size * 0.045);
  ctx.rotate(0.24);
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.1, size * 0.02);
  roundRect(ctx, -size * 0.036, -size * 0.01, size * 0.072, size * 0.105, size * 0.028);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. 糖果渐变立体枪身
  const bodyW = size * 0.26;
  const bodyH = size * 0.125;
  const grad = ctx.createLinearGradient(0, -bodyH / 2, 0, bodyH / 2);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.2, size * 0.022);
  roundRect(ctx, -size * 0.09, -bodyH / 2, bodyW, bodyH, size * 0.052);
  ctx.fill();
  ctx.stroke();

  // 3. 顶部糖衣反光条
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  roundRect(ctx, -size * 0.065, -bodyH * 0.34, bodyW * 0.65, bodyH * 0.24, size * 0.02);
  ctx.fill();

  // 4. 金色喇叭枪口环
  ctx.fillStyle = '#fde047';
  roundRect(ctx, size * 0.14, -bodyH * 0.42, size * 0.055, bodyH * 0.84, size * 0.022);
  ctx.fill();
  ctx.stroke();

  // 5. 枪身侧小星星徽章 + 枪口微闪星光
  ctx.fillStyle = '#fef08a';
  drawStarShape(ctx, size * 0.025, 0, size * 0.044, size * 0.02);
  ctx.fill();

  const twinkle = (Math.sin(time * 0.01) + 1) * 0.5;
  ctx.fillStyle = `rgba(254, 240, 138, ${0.45 + twinkle * 0.55})`;
  drawStarShape(ctx, size * 0.225, -size * 0.01, size * (0.032 + twinkle * 0.016), size * 0.014, 4, time * 0.004);
  ctx.fill();
  ctx.restore();
}

function _drawWaterBadge(ctx, size, py, water, maxWater) {
  const slots = Math.max(1, Math.min(4, maxWater));
  const filled = Math.max(0, Math.min(slots, water));
  const dropR = size * (slots >= 4 ? 0.044 : 0.05);
  const step = dropR * 2.25;
  const pillW = Math.max(size * 0.21, slots * step + dropR * 1.35);
  const pillH = dropR * 2.9;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = filled > 0 ? 'rgba(224, 242, 254, 0.94)' : 'rgba(255, 255, 255, 0.88)';
  ctx.strokeStyle = filled > 0 ? '#0ea5e9' : '#cbd5e1';
  ctx.lineWidth = Math.max(1, size * 0.015);
  roundRect(ctx, -pillW / 2, py, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const dy = py + pillH * 0.47;
  for (let i = 0; i < slots; i++) {
    const dx = -((slots - 1) * step) / 2 + i * step;
    if (i < filled) {
      const grad = ctx.createLinearGradient(dx, dy - dropR, dx, dy + dropR * 1.2);
      grad.addColorStop(0, '#67e8f9');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = Math.max(0.8, size * 0.013);
      drawMiniDrop(ctx, dx, dy, dropR);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(dx - dropR * 0.26, dy + dropR * 0.14, dropR * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(0.8, size * 0.012);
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
