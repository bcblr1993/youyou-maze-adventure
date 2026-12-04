import os from 'node:os';
import { WebSocketServer } from 'ws';

function isPrivateLanIp(ip) {
  if (ip.startsWith('192.168.') || ip.startsWith('10.')) return true;
  if (ip.startsWith('172.')) {
    const second = Number(ip.split('.')[1]);
    return second >= 16 && second <= 31;
  }
  return false;
}

export function getLanAddresses() {
  const ifaces = os.networkInterfaces();
  const candidates = [];
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info && info.family === 'IPv4' && !info.internal) {
        candidates.push(info.address);
      }
    }
  }
  // 优先返回标准局域网 IP (192.168.x.x / 10.x.x.x / 172.16-31.x.x)
  candidates.sort((a, b) => Number(isPrivateLanIp(b)) - Number(isPrivateLanIp(a)));
  return [...new Set(candidates)];
}

export function createLanMiddleware(getPort) {
  return (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath === '/api/lan-info') {
      const port = Number(getPort?.() || (req.headers.host?.split(':')[1]) || 4173);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          ok: true,
          ips: getLanAddresses(),
          port
        })
      );
      return;
    }
    if (typeof next === 'function') next();
  };
}

export function attachRoomRelay(httpServer) {
  if (!httpServer) return null;
  if (httpServer.__roomRelayAttached) return httpServer.__roomRelayAttached;

  const wss = new WebSocketServer({ noServer: true });
  const rooms = new Map();

  function sendJson(ws, data) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(data));
    }
  }

  function generateCode() {
    for (let i = 0; i < 100; i++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      if (!rooms.has(code)) return code;
    }
    return String(Date.now()).slice(-4);
  }

  function cleanupSocket(ws) {
    const code = ws.__roomCode;
    if (!code) return;
    const room = rooms.get(code);
    ws.__roomCode = null;
    if (!room) return;

    if (room.host && room.host.ws === ws) {
      if (room.guest) sendJson(room.guest.ws, { type: 'peer_left', role: room.host.role });
      room.host = null;
    } else if (room.guest && room.guest.ws === ws) {
      if (room.host) sendJson(room.host.ws, { type: 'peer_left', role: room.guest.role });
      room.guest = null;
    }

    if (!room.host && !room.guest) {
      rooms.delete(code);
    }
  }

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      let msg = null;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'create_room') {
        cleanupSocket(ws);
        const role = msg.role === 'baba' ? 'baba' : 'youyou';
        const costume = msg.costume || (role === 'baba' ? 'classic' : 'explorer');
        const code = generateCode();
        rooms.set(code, {
          code,
          host: { ws, role, costume },
          guest: null
        });
        ws.__roomCode = code;
        ws.__roomRole = role;
        sendJson(ws, { type: 'room_created', code, role });
        return;
      }

      if (msg.type === 'join_room') {
        cleanupSocket(ws);
        const code = String(msg.code || '').trim();
        const room = rooms.get(code);
        if (!room || !room.host) {
          sendJson(ws, { type: 'room_error', message: '没有找到这个房间号，请检查后再试！' });
          return;
        }
        if (room.guest) {
          sendJson(ws, { type: 'room_error', message: '这个房间已经满员啦！' });
          return;
        }

        const guestRole = room.host.role === 'youyou' ? 'baba' : 'youyou';
        const costume = msg.costume || (guestRole === 'baba' ? 'classic' : 'explorer');
        room.guest = { ws, role: guestRole, costume };
        ws.__roomCode = code;
        ws.__roomRole = guestRole;

        sendJson(ws, {
          type: 'room_joined',
          code,
          role: guestRole,
          peerRole: room.host.role,
          peerCostume: room.host.costume
        });

        const readyPayload = {
          type: 'room_ready',
          code,
          hostRole: room.host.role,
          guestRole,
          costumes: {
            [room.host.role]: room.host.costume,
            [guestRole]: costume
          }
        };
        sendJson(room.host.ws, readyPayload);
        sendJson(room.guest.ws, readyPayload);
        return;
      }

      if (msg.type === 'leave_room') {
        cleanupSocket(ws);
        return;
      }

      if (msg.type === 'relay') {
        const room = rooms.get(ws.__roomCode);
        if (!room) return;
        const target = room.host?.ws === ws ? room.guest?.ws : room.host?.ws;
        if (target) {
          sendJson(target, {
            type: 'relay',
            fromRole: ws.__roomRole,
            payload: msg.payload
          });
        }
      }
    });

    ws.on('close', () => cleanupSocket(ws));
  });

  httpServer.on('upgrade', (req, socket, head) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath !== '/ws') return;
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  const api = { wss, rooms };
  httpServer.__roomRelayAttached = api;
  return api;
}
