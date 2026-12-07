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
    hasDrill = false,
    hasSuperDrill = false,
    gunLevel = 1,
    trappedInBubble = false,
    bounceScale = 1,
    hopTimer = 0,
    landTimer = 0
  } = options;

  ctx.save();
  ctx.translate(cx, cy);

  // 跳跃弧线 + 挤压拉伸动画（起跳/滞空纵向拉伸，落地瞬间横向缓冲回弹）
  const hopPhase = hopTimer > 0 ? 1 - Math.min(1, hopTimer / 0.16) : 0;
  const hopArc = hopTimer > 0 ? Math.sin(hopPhase * Math.PI) : 0;
  const hopOffset = -hopArc * (size * 0.15);
  const landSquash = landTimer > 0 ? Math.sin(Math.min(1, landTimer / 0.11) * Math.PI) : 0;
  const squashX = 1 - hopArc * 0.08 + landSquash * 0.11;
  const squashY = 1 + hopArc * 0.1 - landSquash * 0.09;
  const bob = Math.sin(time * 0.0055 + (who === 'baba' ? 1.4 : 0)) * (size * 0.025);

  // 脚下阴影
  const shadowScale = 1 - Math.abs(hopOffset) / (size * 0.45) + landSquash * 0.08;
  ctx.fillStyle = 'rgba(40, 30, 60, 0.19)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.39, size * 0.29 * shadowScale, size * 0.095 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const feetY = size * 0.34;
  ctx.translate(0, bob + hopOffset + feetY);
  ctx.scale(bounceScale * squashX, bounceScale * squashY);
  ctx.translate(0, -feetY);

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

    // 脚下浅色柔光底环（装满紫色魔药、拿手枪/电钻/超级电钻时更显眼）
    if (water > 0 || hasGun || hasDrill || hasSuperDrill) {
      const auraCol = hasSuperDrill
        ? 'rgba(250, 204, 21, 0.3)'
        : hasGun || water > 0
          ? 'rgba(168, 85, 247, 0.24)'
          : 'rgba(245, 158, 11, 0.24)';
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

    // 换装趣味小饰品叠加
    _drawCostumeAccessoryOverlay(ctx, size, who, costume);

    // 持握道具：超级电钻 > 咔哒电钻 / 星星手枪
    if (hasSuperDrill) {
      _drawHeldSuperDrill(ctx, size, dir, time);
    } else if (hasDrill) {
      _drawHeldDrill(ctx, size, dir, time);
    } else if (hasGun) {
      _drawHeldBlaster(ctx, size, gunLevel, dir, time);
    }

    // 头顶精致小巧紫色魔药水滴徽章
    if (maxWater > 0 && !trappedInBubble) {
      _drawWaterBadge(ctx, size, -size * 0.63, water, maxWater);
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

  if (hasSuperDrill) _drawHeldSuperDrill(ctx, size, dir, time);
  else if (hasDrill) _drawHeldDrill(ctx, size, dir, time);
  else if (hasGun) _drawHeldBlaster(ctx, size, gunLevel, dir, time);
  if (maxWater > 0 && !trappedInBubble) _drawWaterBadge(ctx, size, headY - headR * 1.85, water, maxWater);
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

function _drawHeldDrill(ctx, size, dir = 'right', time = 0) {
  ctx.save();
  if (dir === 'left') ctx.scale(-1, 1);
  ctx.translate(size * 0.22, size * 0.11);

  // 手柄
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.1, size * 0.02);
  roundRect(ctx, -size * 0.07, size * 0.03, size * 0.068, size * 0.1, size * 0.025);
  ctx.fill();
  ctx.stroke();

  // 亮黄橙机身
  const grad = ctx.createLinearGradient(0, -size * 0.07, 0, size * 0.05);
  grad.addColorStop(0, '#fde047');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  roundRect(ctx, -size * 0.09, -size * 0.065, size * 0.19, size * 0.115, size * 0.045);
  ctx.fill();
  ctx.stroke();

  // 旋转尖钻头
  const vib = Math.sin(time * 0.025) * size * 0.01;
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(size * 0.1, -size * 0.05);
  ctx.lineTo(size * 0.26, vib);
  ctx.lineTo(size * 0.1, size * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function _drawHeldSuperDrill(ctx, size, dir = 'right', time = 0) {
  ctx.save();
  if (dir === 'left') ctx.scale(-1, 1);
  ctx.translate(size * 0.22, size * 0.1);

  // 手柄
  ctx.fillStyle = '#1e1b4b';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(1.2, size * 0.022);
  roundRect(ctx, -size * 0.075, size * 0.035, size * 0.075, size * 0.11, size * 0.028);
  ctx.fill();
  ctx.stroke();

  // 紫金合体超级枪钻机身
  const grad = ctx.createLinearGradient(0, -size * 0.08, 0, size * 0.06);
  grad.addColorStop(0, '#c084fc');
  grad.addColorStop(1, '#6d28d9');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#fde047';
  roundRect(ctx, -size * 0.1, -size * 0.07, size * 0.22, size * 0.13, size * 0.05);
  ctx.fill();
  ctx.stroke();

  // 超级钻石金钻头
  const vib = Math.sin(time * 0.03) * size * 0.012;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#7c2d12';
  ctx.beginPath();
  ctx.moveTo(size * 0.11, -size * 0.065);
  ctx.lineTo(size * 0.31, vib);
  ctx.lineTo(size * 0.11, size * 0.065);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 闪亮星核与尖端火花
  ctx.fillStyle = '#fef08a';
  drawStarShape(ctx, size * 0.01, -size * 0.005, size * 0.052, size * 0.022, 5, time * 0.005);
  ctx.fill();
  const twinkle = (Math.sin(time * 0.014) + 1) * 0.5;
  ctx.fillStyle = `rgba(103, 232, 249, ${0.55 + twinkle * 0.45})`;
  drawStarShape(ctx, size * 0.32, vib, size * (0.042 + twinkle * 0.02), size * 0.018, 4, time * 0.008);
  ctx.fill();
  ctx.restore();
}

function _drawWaterBadge(ctx, size, py, water, maxWater) {
  const slots = Math.max(1, Math.min(4, maxWater));
  const filled = Math.max(0, Math.min(slots, water));
  const dropR = size * (slots >= 4 ? 0.041 : 0.047);
  const step = dropR * 2.25;
  const pillW = Math.max(size * 0.19, slots * step + dropR * 1.35);
  const pillH = dropR * 2.85;

  const shadowOffsetY = Math.max(1, size * 0.018);
  ctx.fillStyle = 'rgba(88, 28, 135, 0.16)';
  roundRect(ctx, -pillW / 2, py + shadowOffsetY, pillW, pillH, pillH / 2);
  ctx.fill();

  ctx.fillStyle = filled > 0 ? 'rgba(245, 243, 255, 0.96)' : 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = filled > 0 ? '#9333ea' : '#d8b4fe';
  ctx.lineWidth = Math.max(1.25, size * 0.019);
  roundRect(ctx, -pillW / 2, py, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();

  const dy = py + pillH * 0.47;
  for (let i = 0; i < slots; i++) {
    const dx = -((slots - 1) * step) / 2 + i * step;
    if (i < filled) {
      const grad = ctx.createLinearGradient(dx, dy - dropR, dx, dy + dropR * 1.2);
      grad.addColorStop(0, '#d8b4fe');
      grad.addColorStop(1, '#7e22ce');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = Math.max(0.8, size * 0.012);
      drawMiniDrop(ctx, dx, dy, dropR);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(dx - dropR * 0.26, dy + dropR * 0.14, dropR * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(243, 232, 255, 0.55)';
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = Math.max(0.8, size * 0.011);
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
