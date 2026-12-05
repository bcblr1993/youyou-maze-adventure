# 🌋 佑佑救爸爸 · 调皮迷宫大冒险 (Youyou Maze Adventure)

[![CI & Deploy Pages](https://github.com/bcblr1993/youyou-maze-adventure/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/bcblr1993/youyou-maze-adventure/actions/workflows/ci-deploy.yml)
![Ages 3-6 Friendly](https://img.shields.io/badge/Ages-3--6%20Kids%20Friendly-ff6b4a)
![Zero Game Over](https://img.shields.io/badge/Design-Zero%20Game%20Over-20c997)
![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6)

专为 **3–6 岁儿童与亲子陪伴** 打造的网页绘本迷宫游戏：小英雄**佑佑**和暖男**爸爸**一起闯关！去拿**紫色魔法药水**浇灭火山、用**星星手枪**打碎松软土块墙与怪兽、用**咔哒电钻**或**超级电钻合体**击破岩石与金刚岩、通过 **2 秒魔法传送门**并集齐星星与金钥匙到达城堡终点门！

🌐 **官方在线版（支持手机/iPad 扫码跨网联机 + 添加到主屏幕）**：https://youyou.light.baizhiedu.xin  
🪞 **静态镜像（GitHub Pages）**：https://bcblr1993.github.io/youyou-maze-adventure/

---

## ✨ 游戏特色

- **三种亲子游玩方式（单人 / 同屏双人 / 双设备扫码联机）**
  - **单人模式（佑佑救爸爸）**：爸爸被困在泡泡里等待救援；佑佑救出爸爸后，爸爸会开心牵手跟随，一起冲向终点城堡门。
  - **同屏双人（爸爸和佑佑）**：支持在 iPad/手机上直接点击人物或顶部头像一键切换操控角色，电脑端也支持 `方向键 + 空格`（佑佑）与 `WASD + E`（爸爸）；3 星手枪按全队累计星星总数判定。
  - **📡 双设备在线/局域网联机（同一房间）**：无论同 Wi-Fi 还是手机 4G/5G，房主生成 **4 位房间号** 与扫码二维码，支持 20 秒切后台静默宽限保房与刷新/断网自动重连。
- **绘本级全屏触控体验 + 竖屏智能放大镜头**
  - 彻底移除遮挡画面的虚拟方向键，全屏点击即按最优安全路线自动寻路，也支持从角色旁跟指精准滑行。
  - 手机竖屏自动开启顶部 `🔍` **放大跟随镜头**，也可一键切换全景；支持 iOS 刘海安全区与 PWA 主屏幕全屏安装。
- **五大主题章节 · 20 个独立手工关卡 + 无限随机迷宫**
  1. **紫色魔法药水（`W`）**：每关 1 瓶，收集星星提升个人魔药滴数上限（`1 → 4` 滴，人物头顶纯净紫水滴显示）。
  2. **玩具星星手枪（`P`）**：每关 1 把，直接点击松软土块墙（`C`）或小怪兽即可开枪；收集 3 颗星解锁满级打倒皇冠大怪兽（`M`）。
  3. **咔哒电钻（`L`）与 ⚡ 超级电钻合体**：电钻钻碎裂纹岩石（`K`）；同时获得手枪与电钻（含双人各持一把协作）自动合体为 **超级电钻**，可直接击碎闪耀 **💎 金刚岩（`X`）**。
  4. **金钥匙（`E`）与 2 秒传送门（`T ↔ T`）**：每关 1 把金钥匙解锁终点门；站上传送门展示点到点光束倒计时 2 秒传送。

---

## 🛠️ 本地开发与部署

> 环境要求：Node.js 20+ 与 npm

```bash
npm install      # 安装依赖
npm run dev      # 启动本地开发服务器
npm run lan      # 启动局域网联机服务（端口 4173）
npm test         # 运行自动化单元测试
npm run build    # 构建生产包至 dist/
```

线上容器部署配置见 [Dockerfile](Dockerfile) 与 [deploy/compose.yaml](deploy/compose.yaml)，发版与线上更新流程详见 [AGENTS.md](AGENTS.md)。
