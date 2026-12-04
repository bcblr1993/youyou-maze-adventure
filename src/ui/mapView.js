import { CHAPTERS } from '../levels/chapters.js';
import { LEVELS } from '../levels/levels.js';

export function renderLevelMap(container, saveData, onSelectLevel) {
  container.innerHTML = '';

  const totalCollected = Object.values(saveData.starsByLevel || {}).reduce((acc, v) => acc + v, 0);
  const maxStars = LEVELS.length * 3;

  const summaryBar = document.createElement('div');
  summaryBar.className = 'map-summary-banner';
  summaryBar.innerHTML = `
    <span class="map-summary-pill">🌟 冒险星星总计：<strong>${totalCollected} / ${maxStars}</strong></span>
    <span class="map-summary-tip">${
      saveData.parentUnlock ? '🔓 家长模式已解锁全部关卡' : '🚩 按顺序通关即可解锁下一个神奇岛屿'
    }</span>
  `;
  container.appendChild(summaryBar);

  const islandsGrid = document.createElement('div');
  islandsGrid.className = 'islands-grid';

  for (const chap of CHAPTERS) {
    const island = document.createElement('article');
    island.className = `island-card island-card--${chap.theme}`;
    island.style.setProperty('--island-bg', chap.islandColor);
    island.style.setProperty('--island-accent', chap.accentColor);

    const bannerWrap = document.createElement('div');
    bannerWrap.className = 'island-banner-wrap';
    const bannerImg = document.createElement('img');
    bannerImg.src = `./assets/island-${chap.theme}.png`;
    bannerImg.alt = chap.shortTitle;
    bannerImg.className = 'island-banner-img';
    bannerWrap.appendChild(bannerImg);
    island.appendChild(bannerWrap);

    const header = document.createElement('div');
    header.className = 'chapter-header';
    header.innerHTML = `
      <div class="chapter-emoji-badge">${chap.emoji}</div>
      <div>
        <div class="island-kicker">${chap.shortTitle}</div>
        <h3 class="chapter-title">${chap.title}</h3>
        <p class="chapter-desc">${chap.desc}</p>
      </div>
    `;
    island.appendChild(header);

    const pathTrack = document.createElement('div');
    pathTrack.className = 'island-path-track';

    const chapLevels = LEVELS.filter((l) => l.chapter === chap.id);
    chapLevels.forEach((lvl, idx) => {
      const unlocked = saveData.parentUnlock || lvl.id <= saveData.unlockedLevel;
      const stars = saveData.starsByLevel[lvl.id] || 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-medallion ${stars > 0 ? 'level-medallion--cleared' : ''} ${
        unlocked && stars === 0 ? 'level-medallion--next' : ''
      }`;
      btn.disabled = !unlocked;
      const starStr = unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒';
      btn.innerHTML = `
        <span class="medallion-badge">${lvl.id}</span>
        <span class="medallion-name">${lvl.name}</span>
        <span class="medallion-stars">${starStr}</span>
      `;
      btn.addEventListener('click', () => onSelectLevel(LEVELS.findIndex((x) => x.id === lvl.id)));
      pathTrack.appendChild(btn);

      if (idx < chapLevels.length - 1) {
        const connector = document.createElement('span');
        connector.className = 'path-dots';
        connector.setAttribute('aria-hidden', 'true');
        connector.textContent = '···';
        pathTrack.appendChild(connector);
      }
    });

    island.appendChild(pathTrack);
    islandsGrid.appendChild(island);
  }

  container.appendChild(islandsGrid);
}
