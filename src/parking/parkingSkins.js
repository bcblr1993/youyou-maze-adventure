export const HERO_SKINS = [
  {
    id: 'classic',
    name: '经典小红超跑',
    emoji: '🚗',
    starsRequired: 0,
    desc: '经典双白条纹 + 金色幸运星',
    top: '#fb7185',
    body: '#ef4444',
    dark: '#991b1b',
    trim: '#ffffff',
    accent: '#fbbf24'
  },
  {
    id: 'lightning',
    name: '闪电黄金超跑',
    emoji: '⚡',
    starsRequired: 6,
    desc: '炫酷尾翼 + 疾风闪电徽章',
    top: '#fde047',
    body: '#f59e0b',
    dark: '#b45309',
    trim: '#fef9c3',
    accent: '#38bdf8'
  },
  {
    id: 'sheriff',
    name: '极速警长跑车',
    emoji: '🚓',
    starsRequired: 15,
    desc: '流线警长涂装 + 迷你闪烁警灯',
    top: '#f8fafc',
    body: '#1e3a8a',
    dark: '#0f172a',
    trim: '#ffffff',
    accent: '#38bdf8'
  },
  {
    id: 'rocket',
    name: '星际火箭车',
    emoji: '🚀',
    starsRequired: 27,
    desc: '科幻紫蓝涂装 + 双离子推进尾焰',
    top: '#c4b5fd',
    body: '#6366f1',
    dark: '#312e81',
    trim: '#67e8f9',
    accent: '#38bdf8'
  },
  {
    id: 'berry',
    name: '草莓甜心敞篷',
    emoji: '🍓',
    starsRequired: 42,
    desc: '甜心敞篷座舱 + 佑佑爸爸双人微笑出发',
    top: '#fbcfe8',
    body: '#ec4899',
    dark: '#9d174d',
    trim: '#fff1f2',
    accent: '#fde047'
  },
  {
    id: 'dragon',
    name: '翡翠巨龙战车',
    emoji: '🐉',
    starsRequired: 60,
    desc: '翡翠金焰战车 + 王者黄金尾翼',
    top: '#6ee7b7',
    body: '#059669',
    dark: '#064e3b',
    trim: '#fde047',
    accent: '#fbbf24'
  }
];

export const PARKING_CHAPTERS = [
  {
    tier: 1,
    theme: 'sunny',
    title: '第一章 · 阳光社区',
    subtitle: '1–10关 · 3–4岁入门',
    emoji: '🌞',
    badgeBg: '#dcfce7',
    badgeColor: '#166534'
  },
  {
    tier: 2,
    theme: 'firestation',
    title: '第二章 · 消防广场',
    subtitle: '11–20关 · 4–5岁进阶',
    emoji: '🚒',
    badgeBg: '#fee2e2',
    badgeColor: '#991b1b'
  },
  {
    tier: 3,
    theme: 'carnival',
    title: '第三章 · 游乐场泊车区',
    subtitle: '21–30关 · 5–6岁挑战',
    emoji: '🎪',
    badgeBg: '#fce7f3',
    badgeColor: '#9d174d'
  },
  {
    tier: 4,
    theme: 'construction',
    title: '第四章 · 工程车基地',
    subtitle: '31–40关 · 6–8岁大师',
    emoji: '🚧',
    badgeBg: '#ffedd5',
    badgeColor: '#9a3412'
  }
];

export function getTotalParkingStars(starsByLevel = {}) {
  if (!starsByLevel || typeof starsByLevel !== 'object') return 0;
  let total = 0;
  for (const val of Object.values(starsByLevel)) {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0) total += n;
  }
  return total;
}

export function getHeroSkin(skinId) {
  return HERO_SKINS.find((s) => s.id === skinId) || HERO_SKINS[0];
}

export function isSkinUnlocked(skinId, totalStars = 0, parentUnlock = false) {
  if (parentUnlock) return true;
  const skin = getHeroSkin(skinId);
  return totalStars >= skin.starsRequired;
}

export function getNextLockedSkin(totalStars = 0) {
  for (const skin of HERO_SKINS) {
    if (skin.starsRequired > totalStars) return skin;
  }
  return null;
}
