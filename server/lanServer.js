import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { attachRoomRelay, createLanMiddleware, getLanAddresses } from './roomRelay.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.m4a': 'audio/mp4',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.log('正在自动构建生产包 dist/ ...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
}

const lanMiddleware = createLanMiddleware(() => PORT);

const server = http.createServer((req, res) => {
  lanMiddleware(req, res, () => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    const safeRel = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(distDir, safeRel);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    if (safeRel.startsWith('/assets/') || safeRel.startsWith('/audio/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (path.basename(filePath) === 'index.html') {
      res.setHeader('Cache-Control', 'no-cache');
    }
    fs.createReadStream(filePath).pipe(res);
  });
});

attachRoomRelay(server);

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLanAddresses();
  const primaryIp = ips[0] || '127.0.0.1';
  console.log('\n======================================================');
  console.log('🎮 《佑佑救爸爸 · 调皮迷宫大冒险》局域网联机服务器已启动！');
  console.log(`💻 本机电脑打开：http://127.0.0.1:${PORT}`);
  console.log(`📱 平板/手机同一Wi-Fi打开：http://${primaryIp}:${PORT}`);
  console.log('======================================================\n');
});
