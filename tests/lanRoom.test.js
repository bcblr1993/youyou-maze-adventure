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

test('LAN room relay pairs two devices and syncs level + guest moves cleanly', async () => {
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

    const createdPromise = waitForMessage(hostWs, (m) => m.type === 'room_created');
    hostWs.send(JSON.stringify({ type: 'create_room', role: 'youyou', costume: 'dino' }));
    const created = await createdPromise;
    assert.match(created.code, /^\d{4}$/);
    assert.equal(created.role, 'youyou');

    const hostReadyPromise = waitForMessage(hostWs, (m) => m.type === 'room_ready');
    const guestJoinedPromise = waitForMessage(guestWs, (m) => m.type === 'room_joined');
    const guestReadyPromise = waitForMessage(guestWs, (m) => m.type === 'room_ready');

    guestWs.send(JSON.stringify({ type: 'join_room', code: created.code, costume: 'chef' }));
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

    // 自动找出爸爸周围可走的一格，避免关卡微调破坏测试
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
    assert.equal(guestEngine.state.baba.r, initBabaR);
    assert.equal(guestEngine.state.baba.c, initBabaC);

    const guestInputPromise = waitForMessage(hostWs, (m) => m.type === 'relay' && m.payload.kind === 'guest_input');
    guestWs.send(JSON.stringify({ type: 'relay', payload: { kind: 'guest_input', action: 'move', dir: openDir } }));
    const inputMsg = await guestInputPromise;
    assert.equal(inputMsg.fromRole, 'baba');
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

test('LAN room persists when peer leaves, allows rejoin with same code, and promotes guest when host leaves', async () => {
  const server = http.createServer();
  attachRoomRelay(server);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const hostWs = new WebSocket(wsUrl);
  const guestWs = new WebSocket(wsUrl);
  let guestRejoinWs = null;
  let hostRejoinWs = null;

  try {
    await Promise.all([
      new Promise((r) => hostWs.once('open', r)),
      new Promise((r) => guestWs.once('open', r))
    ]);

    const createdPromise = waitForMessage(hostWs, (m) => m.type === 'room_created');
    hostWs.send(JSON.stringify({ type: 'create_room', role: 'youyou', costume: 'explorer' }));
    const { code } = await createdPromise;

    const firstReady = waitForMessage(hostWs, (m) => m.type === 'room_ready');
    guestWs.send(JSON.stringify({ type: 'join_room', code, costume: 'classic' }));
    await firstReady;

    // 1. Guest disconnects -> Host gets peer_left (promotedToHost: false), room remains active
    const hostPeerLeftPromise = waitForMessage(hostWs, (m) => m.type === 'peer_left');
    guestWs.close();
    const peerLeft = await hostPeerLeftPromise;
    assert.equal(peerLeft.code, code);
    assert.equal(peerLeft.promotedToHost, false);

    // 2. Guest rejoins SAME room code -> both receive room_ready with rejoined=true
    guestRejoinWs = new WebSocket(wsUrl);
    await new Promise((r) => guestRejoinWs.once('open', r));

    const hostRejoinReadyPromise = waitForMessage(hostWs, (m) => m.type === 'room_ready');
    const guestJoinedPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'room_joined');
    const guestRejoinReadyPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'room_ready');
    guestRejoinWs.send(JSON.stringify({ type: 'join_room', code, costume: 'chef' }));
    const [guestJoined, hostRejoinReady, guestRejoinReady] = await Promise.all([
      guestJoinedPromise,
      hostRejoinReadyPromise,
      guestRejoinReadyPromise
    ]);

    assert.equal(guestJoined.role, 'baba');
    assert.equal(guestJoined.rejoined, true);
    assert.equal(hostRejoinReady.rejoined, true);
    assert.equal(guestRejoinReady.code, code);

    // 3. Host disconnects while Guest stays -> Guest is promoted to Host on the same room code!
    const guestPromotedPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'peer_left');
    hostWs.close();
    const promoted = await guestPromotedPromise;
    assert.equal(promoted.code, code);
    assert.equal(promoted.promotedToHost, true);
    assert.equal(promoted.newHostRole, 'baba');

    // 4. Original Host rejoins SAME room code -> rejoins as youyou (opposite of promoted Host baba)
    hostRejoinWs = new WebSocket(wsUrl);
    await new Promise((r) => hostRejoinWs.once('open', r));

    const newHostReadyPromise = waitForMessage(guestRejoinWs, (m) => m.type === 'room_ready');
    const rejoinedAsGuestPromise = waitForMessage(hostRejoinWs, (m) => m.type === 'room_joined');
    hostRejoinWs.send(JSON.stringify({ type: 'join_room', code, costume: 'hero' }));
    const [rejoinedAsGuest, newHostReady] = await Promise.all([
      rejoinedAsGuestPromise,
      newHostReadyPromise
    ]);

    assert.equal(rejoinedAsGuest.role, 'youyou');
    assert.equal(newHostReady.rejoined, true);
    assert.equal(newHostReady.hostRole, 'baba');
    assert.equal(newHostReady.guestRole, 'youyou');
  } finally {
    hostWs.close();
    guestWs.close();
    guestRejoinWs?.close();
    hostRejoinWs?.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
