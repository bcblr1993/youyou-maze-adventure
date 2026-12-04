# 🌋 佑佑救爸爸 · 调皮迷宫大冒险 (Youyou Maze Adventure)

[![CI & Deploy Pages](https://github.com/bcblr1993/youyou-maze-adventure/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/bcblr1993/youyou-maze-adventure/actions/workflows/ci-deploy.yml)
![Ages 3-6 Friendly](https://img.shields.io/badge/Ages-3--6%20Kids%20Friendly-ff6b4a)
![Zero Game Over](https://img.shields.io/badge/Design-Zero%20Game%20Over-20c997)
![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6)

专为 **3–6 岁儿童与亲子陪伴** 打造的网页绘本迷宫游戏：小英雄**佑佑**和暖男**爸爸**一起闯关！去水池打水浇灭火山、收集星星升级水桶和玩具手枪、关掉调皮尖刺机关、推开彩虹小炸弹、打跑调皮小怪兽，牵手到达彩虹终点门！

🌐 **在线游玩（GitHub Pages）**：https://bcblr1993.github.io/youyou-maze-adventure/

---

## ✨ 游戏特色

- **单人救爸爸 & 双人亲子合作**
  - **单人模式（佑佑救爸爸）**：爸爸被困在泡泡里等待救援；佑佑救出爸爸后，爸爸会开心牵手跟随，两人一起走到彩虹终点门过关。
  - **双人模式（爸爸和佑佑）**：电脑端支持 `方向键 + 空格`（佑佑）与 `WASD + E`（爸爸），平板/手机支持分屏超大触控方向键，两人必须同时站上终点门才算过关！
- **水池打水 + 个人星星扩容水桶（不共享）**
  - 每一关都配有蓝蓝的水池（`W`），踩进去立刻打满水。
  - 星星（`*`）**谁捡到归谁，不共享**：默认每人拿 `1` 桶水，每自己捡到 `1` 颗星星，个人水桶上限 `+1`（`1 → 2 → 3 → 4` 桶上限）。
- **4 大主题章节 · 12 关循序渐进 + 无限随机迷宫**
  1. **第 1 章 · 火山水池大冒险（1–3 关）**：打水、捡星、浇灭火山变成安全陆地。
  2. **第 2 章 · 调皮尖刺机关城（4–6 关）**：会眨眼的红/蓝尖刺 + 对应颜色开关 + 调皮小水洼。
  3. **第 3 章 · 嘀嗒小炸弹峡谷（7–9 关）**：推动小炸弹炸开裂纹岩石，或用水浇灭炸弹；防卡关自动补弹。
  4. **第 4 章 · 小怪兽与超级星星手枪（10–12 关）**：捡起玩具星星手枪打跑小怪兽，个人星星越多子弹越强（泡泡弹 → 双发星星弹 → 超级彩虹光波 → 无敌大星星炮）。
  5. **无限随机迷宫**：自动生成并通过可解性校验的随机关卡，百玩不腻。
- **零挫败与全程中文语音陪伴**
  - 没有 Game Over，踩中机关只会触发搞笑弹跳、拟声音效与彩虹特效。
  - 支持浏览器中文语音实时提示、重听、静音、`👣 发光小脚印`寻路提示，以及**家长模式（解锁全部关卡）**与首页一键换装。

---

## 🛠️ 本地开发与测试

> 环境要求：Node.js 20+ 与 npm

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 运行自动化测试（关卡可解性校验 + 核心玩法引擎单元测试）
npm test

# 4. 构建生产静态包（输出至 dist/）
npm run build

# 5. 本地预览构建产物
npm run preview
```

---

## 📁 项目结构

```text
youyou-maze-adventure/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Bug 与新关卡/功能模板
│   └── workflows/ci-deploy.yml# 自动测试 + Vite 构建 + GitHub Pages 部署
├── docs/
│   ├── DESIGN.md              # 3-6岁儿童交互、美术与关卡设计规范
│   └── ROADMAP.md             # 后续版本迭代路线图
├── public/favicon.svg         # 网站图标
├── src/
│   ├── audio/                 # Web Audio 拟声音效 & 中文语音引导
│   ├── core/                  # 无头可测游戏引擎、BFS提示、存档与常量
│   ├── levels/                # 4大章节主题、12关、验证器与随机迷宫生成器
│   ├── render/                # 绘本风自拼接地形、角色换装与粒子特效渲染
│   ├── styles/                # 糖果绘本风响应式样式
│   └── ui/                    # 冒险岛选关地图与页面控制器
├── tests/                     # Node 原生单元测试（关卡与核心机制）
├── index.html
├── package.json
└── vite.config.js
```

---

## 🗺️ 迭代计划

详见 [游戏设计规范 (DESIGN.md)](docs/DESIGN.md) 与 [迭代路线图 (ROADMAP.md)](docs/ROADMAP.md)。欢迎通过 Issue 记录给佑佑设计的新机关或关卡点子！
