import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { WebSocket } from 'ws';
import { attachRoomRelay, getLanAddresses } from '../server/roomRelay.js';
import { GameEngine } from '../src/core/gameEngine.js';
import { LEVELS } from '../src/levels/levels.js';
import { DIRS } from '../src/core/constants.js';

function waitForMessage(ws, predicate) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for WS message')), 4000);
    function onMsg(raw) {
      const msg = JSON.parse(String(raw));
      if (predicate(msg)) {
        clearTimeout(timer);
        ws.off('message', onMsg);
        resolve(msg);
      }
    }
    ws.on('message', onMsg);
  });
}

test('getLanAddresses returns an array of IPv4 strings', () => {
  const ips = getLanAddresses();
  assert.ok(Array.isArray(ips));
  for (const ip of ips) {
    assert.match(ip, /^\d+\.\d+\.\d+\.\d+$/);
  }
});

test('LAN room relay pairs two devices, supports ping/pong, and caches state snapshot', async () => {
  const server = http.createServer();
  attachRoomRelay(server);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const hostWs = new WebSocket(wsUrl);
  const guestWs = new WebSocket(wsUrl);

  try {
    await Promise.all([
      new Promise((r) => hostWs.once('open', r)),
      new Promise((r) => guestWs.once('open', r))
    ]);

    const pongPromise = waitForMessage(hostWs, (m) => m.type === 'pong');
    hostWs.send(JSON.stringify({ type: 'ping', ts: 12345 }));
    const pong = await pongPromise;
    assert.equal(pong.ts, 12345);

    const createdPromise = waitForMessage(hostWs, (m) => m.type === 'room_created');
    hostWs.send(JSON.stringify({ type: 'create_room', clientId: 'host-dev', role: 'youyou', costume: 'dino' }));
    const created = await createdPromise;
    assert.match(created.code, /^\d{4}$/);

    const hostReadyPromise = waitForMessage(hostWs, (m) => m.type === 'room_ready');
    const guestJoinedPromise = waitForMessage(guestWs, (m) => m.type === 'room_joined');
    const guestReadyPromise = waitForMessage(guestWs, (m) => m.type === 'room_ready');

    guestWs.send(JSON.stringify({ type: 'join_room', code: created.code, clientId: 'guest-dev', costume: 'chef' }));
    const [guestJoined, hostReady, guestReady] = await Promise.all([
      guestJoinedPromise,
      hostReadyPromise,
      guestReadyPromise
    ]);

    assert.equal(guestJoined.role, 'baba');
    assert.equal(hostReady.code, created.code);
    assert.equal(guestReady.costumes.youyou, 'dino');
    assert.equal(guestReady.costumes.baba, 'chef');

    const hostEngine = new GameEngine();
    const guestEngine = new GameEngine();
    hostEngine.loadLevel(LEVELS[0], { mode: '2p', youyouCostume: 'dino', babaCostume: 'chef' });
    const initBabaR = hostEngine.state.baba.r;
    const initBabaC = hostEngine.state.baba.c;

    const openDir = Object.entries(DIRS).find(([, d]) => {
      const nr = initBabaR + d.dr;
      const nc = initBabaC + d.dc;
      return hostEngine.state.grid[nr]?.[nc] === '.';
    })[0];
    const delta = DIRS[openDir];

    const startRelayPromise = waitForMessage(guestWs, (m) => m.type === 'relay' && m.payload.kind === 'start_level');
    hostWs.send(JSON.stringify({ type: 'relay', payload: { kind: 'start_level', snap: hostEngine.serializeState() } }));
    const startMsg = await startRelayPromise;
    guestEngine.applySnapshot(startMsg.payload.snap);

    const guestInputPromise = waitForMessage(hostWs, (m) => m.type === 'relay' && m.payload.kind === 'guest_input');
    guestWs.send(JSON.stringify({ type: 'relay', payload: { kind: 'guest_input', action: 'move', dir: openDir } }));
    const inputMsg = await guestInputPromise;
    hostEngine.tryMovePlayer('baba', inputMsg.payload.dir);

    const syncPromise = waitForMessage(guestWs, (m) => m.type === 'relay' && m.payload.kind === 'state_sync');
    hostWs.send(JSON.stringify({ type: 'relay', payload: { kind: 'state_sync', snap: hostEngine.serializeState() } }));
    const syncMsg = await syncPromise;
    guestEngine.applySnapshot(syncMsg.payload.snap);

    assert.equal(guestEngine.state.baba.r, initBabaR + delta.dr);
    assert.equal(guestEngine.state.baba.c, initBabaC + delta.dc);
  } finally {
    hostWs.close();
    guestWs.close();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('room relay enforces maxRooms limit cleanly with room_error', async () => {
  const server = http.createServer();
  attachRoomRelay(server, { maxRooms: 1 });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const ws1 = new WebSocket(wsUrl);
  const ws2 = new WebSocket(wsUrl);
  try {
    await Promise.all([
      new Promise((r) => ws1.once('open', r)),
      new Promise((r) => ws2.once('open', r))
    ]);
    const c1 = waitForMessage(ws1, (m) => m.type === 'room_created');
    ws1.send(JSON.stringify({ type: 'create_room', clientId: 'r1' }));
    await c1;

    const err2 = waitForMessage(ws2, (m) => m.type === 'room_error');
    ws2.send(JSON.stringify({ type: 'create_room', clientId: 'r2' }));
    const errMsg = await err2;
    assert.ok(errMsg.message.includes('房间'));
  } finally {
    ws1.close();
    ws2.close();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('LAN room silently holds seat during grace window, restores lastSnap on clientId rejoin, and promotes guest after grace timeout', async () => {
  const server = http.createServer();
  // Short graceMs=120ms for fast deterministic test
  attachRoomRelay(server, { graceMs: 120, emptyRoomMs: 5000 });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const hostWs = new WebSocket(wsUrl);
  const guestWs = new WebSocket(wsUrl);
  let guestRejoinWs = null;

  try {
    await Promise.all([
      new Promise((r) => hostWs.once('open', r)),
      new Promise((r) => guestWs.once('open', r))
    ]);

    const createdPromise = waitForMessage(hostWs, (m) => m.type === 'room_created');
    hostWs.send(JSON.stringify({ type: 'create_room', clientId: 'host-abc', role: 'youyou' }));
    const { code } = await createdPromise;

    const firstReady = waitForMessage(hostWs, (m) => m.type === 'room_ready');
    guestWs.send(JSON.stringify({ type: 'join_room', code, clientId: 'guest-xyz' }));
    await firstReady;

    // Cache a game state snapshot in the room
    const eng = new GameEngine();
    eng.loadLevel(LEVELS[4], { mode: '2p' });
    const startRelay = waitForMessage(guestWs, (m) => m.type === 'relay');
    hostWs.send(JSON.stringify({ type: 'relay', payload: { kind: 'start_level', snap: eng.serializeState() } }));
    await startRelay;

    // 1. Guest backgrounds/drops -> Host gets peer_reconnecting (NOT peer_left!)
    const hostReconnectingPromise = waitForMessage(hostWs, (m) => m.type === 'peer_reconnecting');
    guestWs.close();
    const reconnecting = await hostReconnectingPromise;
    assert.equal(reconnecting.code, code);
    assert.equal(reconnecting.role, 'baba');

    // 2. Guest comes back within grace window with same clientId -> restores lastSnap & seat!
    guestRejoinWs = new WebSocket(wsUrl);
    await new Promise((r) => guestRejoinWs.once('open', r));

    const rejoinedPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'room_rejoined');
    const hostBackPromise = waitForMessage(hostWs, (m) => m.type === 'peer_back');
    guestRejoinWs.send(JSON.stringify({ type: 'rejoin_room', code, clientId: 'guest-xyz' }));

    const [rejoinedMsg, hostBackMsg] = await Promise.all([rejoinedPromise, hostBackPromise]);
    assert.equal(rejoinedMsg.role, 'baba');
    assert.equal(rejoinedMsg.peerReady, true);
    assert.equal(rejoinedMsg.lastSnap.level.id, 5);
    assert.equal(hostBackMsg.role, 'baba');

    // 3. Host drops and stays away >120ms -> Guest receives peer_left and is promoted to Host!
    const guestPromotedPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'peer_left');
    hostWs.close();
    const promoted = await guestPromotedPromise;
    assert.equal(promoted.code, code);
    assert.equal(promoted.promotedToHost, true);
    assert.equal(promoted.newHostRole, 'baba');
  } finally {
    hostWs.close();
    guestWs.close();
    guestRejoinWs?.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
