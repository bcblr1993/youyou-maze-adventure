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
  candidates.sort((a, b) => Number(isPrivateLanIp(b)) - Number(isPrivateLanIp(a)));
  return [...new Set(candidates)];
}

export function createLanMiddleware(getPort) {
  return (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath === '/api/lan-info') {
      const port = Number(getPort?.() || req.headers.host?.split(':')[1] || 4173);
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

export function attachRoomRelay(
  httpServer,
  { graceMs = 20000, emptyRoomMs = 30 * 60 * 1000, maxRooms = 500, maxCreatesPerMin = 30 } = {}
) {
  if (!httpServer) return null;
  if (httpServer.__roomRelayAttached) return httpServer.__roomRelayAttached;

  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
  const rooms = new Map();
  const createRate = new Map();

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

  function clearSeatTimers(seat) {
    if (seat?.graceTimer) {
      clearTimeout(seat.graceTimer);
      seat.graceTimer = null;
    }
  }

  function scheduleEmptyCleanup(room) {
    if (room.emptyTimer) clearTimeout(room.emptyTimer);
    room.emptyTimer = setTimeout(() => {
      const cur = rooms.get(room.code);
      if (cur && !cur.host && !cur.guest) {
        rooms.delete(room.code);
      }
    }, emptyRoomMs);
    room.emptyTimer.unref?.();
  }

  function finalizeRemoval(room, seatKind) {
    const seat = room[seatKind];
    if (!seat || seat.ws) return;
    clearSeatTimers(seat);

    const leftRole = seat.role;
    if (seatKind === 'guest') {
      room.guest = null;
      if (room.host?.ws) {
        sendJson(room.host.ws, {
          type: 'peer_left',
          code: room.code,
          role: leftRole,
          promotedToHost: false
        });
      }
    } else if (seatKind === 'host') {
      if (room.guest) {
        room.host = room.guest;
        room.guest = null;
        room.lastHostRole = room.host.role;
        room.lastHostCostume = room.host.costume;
        if (room.host.ws) {
          sendJson(room.host.ws, {
            type: 'peer_left',
            code: room.code,
            role: leftRole,
            promotedToHost: true,
            newHostRole: room.host.role
          });
        }
      } else {
        room.host = null;
      }
    }

    if (!room.host && !room.guest) {
      scheduleEmptyCleanup(room);
    }
  }

  function cleanupSocket(ws, { explicit = false } = {}) {
    const code = ws.__roomCode;
    if (!code) return;
    const room = rooms.get(code);
    ws.__roomCode = null;
    if (!room) return;

    const seatKind =
      room.guest && room.guest.ws === ws
        ? 'guest'
        : room.host && room.host.ws === ws
          ? 'host'
          : null;
    if (!seatKind) return;

    const seat = room[seatKind];
    const other = seatKind === 'host' ? room.guest : room.host;

    if (explicit) {
      clearSeatTimers(seat);
      seat.ws = null;
      finalizeRemoval(room, seatKind);
      if (!room.host && !room.guest) {
        if (room.emptyTimer) clearTimeout(room.emptyTimer);
        rooms.delete(code);
      }
      return;
    }

    // 切后台 / 网络抖动断线：进入静默宽限期，不踢人也不打断房间
    seat.ws = null;
    seat.disconnectedAt = Date.now();
    if (other?.ws) {
      sendJson(other.ws, {
        type: 'peer_reconnecting',
        code,
        role: seat.role
      });
    }

    clearSeatTimers(seat);
    seat.graceTimer = setTimeout(() => {
      finalizeRemoval(room, seatKind);
    }, graceMs);
    seat.graceTimer.unref?.();
  }

  function bindSocketToRoom(ws, room, code, role) {
    ws.__roomCode = code;
    ws.__roomRole = role;
    if (room.emptyTimer) {
      clearTimeout(room.emptyTimer);
      room.emptyTimer = null;
    }
  }

  function makeReadyPayload(room, rejoined = false) {
    return {
      type: 'room_ready',
      code: room.code,
      hostRole: room.host.role,
      guestRole: room.guest.role,
      rejoined,
      costumes: {
        [room.host.role]: room.host.costume,
        [room.guest.role]: room.guest.costume
      }
    };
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

      if (msg.type === 'ping') {
        sendJson(ws, { type: 'pong', ts: msg.ts || Date.now() });
        return;
      }

      if (msg.type === 'create_room') {
        cleanupSocket(ws, { explicit: true });
        if (rooms.size >= maxRooms) {
          sendJson(ws, { type: 'room_error', message: '当前在线房间较多，请稍后再试！' });
          return;
        }
        const ip = ws.__clientIp || 'local';
        const now = Date.now();
        const recent = (createRate.get(ip) || []).filter((t) => now - t < 60_000);
        if (recent.length >= maxCreatesPerMin) {
          sendJson(ws, { type: 'room_error', message: '创建房间太频繁啦，请稍等一会再试！' });
          return;
        }
        recent.push(now);
        createRate.set(ip, recent);
        if (createRate.size > 1000) createRate.clear();

        const role = msg.role === 'baba' ? 'baba' : 'youyou';
        const costume = msg.costume || (role === 'baba' ? 'classic' : 'explorer');
        const clientId = String(msg.clientId || `${Date.now()}-${Math.random()}`);
        const code = generateCode();
        rooms.set(code, {
          code,
          host: { ws, clientId, role, costume, disconnectedAt: null, graceTimer: null },
          guest: null,
          hadPeer: false,
          lastHostRole: role,
          lastHostCostume: costume,
          lastSnap: null,
          emptyTimer: null
        });
        ws.__roomCode = code;
        ws.__roomRole = role;
        sendJson(ws, { type: 'room_created', code, role, clientId });
        return;
      }

      if (msg.type === 'rejoin_room') {
        const code = String(msg.code || '').trim();
        const clientId = String(msg.clientId || '');
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room_error', message: '没有找到这个房间号，请检查后再试！' });
          return;
        }

        const seatKind =
          room.host && room.host.clientId === clientId
            ? 'host'
            : room.guest && room.guest.clientId === clientId
              ? 'guest'
              : null;

        if (seatKind) {
          const seat = room[seatKind];
          clearSeatTimers(seat);
          seat.ws = ws;
          seat.disconnectedAt = null;
          if (msg.costume) seat.costume = msg.costume;
          bindSocketToRoom(ws, room, code, seat.role);

          const other = seatKind === 'host' ? room.guest : room.host;
          const peerOnline = !!(other && other.ws && other.ws.readyState === 1);
          sendJson(ws, {
            type: 'room_rejoined',
            code,
            role: seat.role,
            isHost: seatKind === 'host',
            peerReady: peerOnline,
            lastSnap: room.lastSnap
          });
          if (peerOnline) {
            sendJson(other.ws, { type: 'peer_back', code, role: seat.role });
            const ready = makeReadyPayload(room, true);
            sendJson(room.host.ws, ready);
            sendJson(room.guest.ws, ready);
          }
          return;
        }
        // Fallback to join_room if seat expired after >graceMs
        msg.type = 'join_room';
      }

      if (msg.type === 'join_room') {
        cleanupSocket(ws, { explicit: true });
        const code = String(msg.code || '').trim();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room_error', message: '没有找到这个房间号，请检查后再试！' });
          return;
        }
        const clientId = String(msg.clientId || `${Date.now()}-${Math.random()}`);

        if (!room.host) {
          const restoredRole =
            msg.role === 'youyou' || msg.role === 'baba' ? msg.role : room.lastHostRole;
          const costume =
            msg.costume || room.lastHostCostume || (restoredRole === 'baba' ? 'classic' : 'explorer');
          room.host = {
            ws,
            clientId,
            role: restoredRole,
            costume,
            disconnectedAt: null,
            graceTimer: null
          };
          room.lastHostRole = restoredRole;
          room.lastHostCostume = costume;
          bindSocketToRoom(ws, room, code, restoredRole);
          sendJson(ws, {
            type: 'room_created',
            code,
            role: restoredRole,
            rejoined: true,
            lastSnap: room.lastSnap
          });
          return;
        }

        if (room.guest) {
          // If old guest is still in 20s grace window with another clientId or dead ws, only reject if active
          if (room.guest.ws && room.guest.ws.readyState === 1 && room.guest.clientId !== clientId) {
            sendJson(ws, { type: 'room_error', message: '这个房间已经满员啦！' });
            return;
          }
          clearSeatTimers(room.guest);
          room.guest = null;
        }

        const guestRole = room.host.role === 'youyou' ? 'baba' : 'youyou';
        const costume = msg.costume || (guestRole === 'baba' ? 'classic' : 'explorer');
        const rejoined = !!room.hadPeer;
        room.hadPeer = true;
        room.guest = {
          ws,
          clientId,
          role: guestRole,
          costume,
          disconnectedAt: null,
          graceTimer: null
        };
        bindSocketToRoom(ws, room, code, guestRole);

        sendJson(ws, {
          type: 'room_joined',
          code,
          role: guestRole,
          peerRole: room.host.role,
          peerCostume: room.host.costume,
          rejoined,
          lastSnap: room.lastSnap
        });

        const readyPayload = makeReadyPayload(room, rejoined);
        sendJson(room.host.ws, readyPayload);
        sendJson(room.guest.ws, readyPayload);
        return;
      }

      if (msg.type === 'leave_room') {
        cleanupSocket(ws, { explicit: true });
        return;
      }

      if (msg.type === 'relay') {
        const room = rooms.get(ws.__roomCode);
        if (!room) return;
        if (msg.payload?.kind === 'start_level' || msg.payload?.kind === 'state_sync') {
          if (msg.payload.snap) room.lastSnap = msg.payload.snap;
        }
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

    ws.on('close', () => cleanupSocket(ws, { explicit: false }));
  });

  httpServer.on('upgrade', (req, socket, head) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath !== '/ws') return;
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local')
      .split(',')[0]
      .trim();
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.__clientIp = clientIp;
      wss.emit('connection', ws, req);
    });
  });

  const api = { wss, rooms };
  httpServer.__roomRelayAttached = api;
  return api;
}
