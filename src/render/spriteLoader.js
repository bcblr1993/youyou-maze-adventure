const SPRITE_URLS = {
  volcano: './assets/sprite-volcano.png',
  pool: './assets/sprite-pool.png',
  gate: './assets/sprite-gate.png',
  youyou: './assets/sprite-youyou.png',
  baba: './assets/sprite-baba.png'
};

const cache = new Map();

export function preloadSprites() {
  if (typeof Image === 'undefined') return;
  for (const [key, url] of Object.entries(SPRITE_URLS)) {
    if (cache.has(key)) continue;
    const img = new Image();
    img.src = url;
    cache.set(key, img);
  }
}

export function getSprite(key) {
  if (typeof Image === 'undefined') return null;
  if (!cache.has(key)) preloadSprites();
  const img = cache.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}
