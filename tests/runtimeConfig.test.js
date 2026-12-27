import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REMOTE_ORIGIN,
  isNativeAppRuntime,
  resolveRelayWsUrl,
  resolveShareJoinUrl
} from '../src/net/runtimeConfig.js';

test('isNativeAppRuntime detects Capacitor native bridge and native protocols', () => {
  assert.equal(isNativeAppRuntime({ location: { protocol: 'capacitor:' } }), true);
  assert.equal(isNativeAppRuntime({ location: { protocol: 'file:' } }), true);
  assert.equal(
    isNativeAppRuntime({
      Capacitor: { isNativePlatform: () => true },
      location: { protocol: 'https:' }
    }),
    true
  );
  assert.equal(
    isNativeAppRuntime({
      Capacitor: { isNativePlatform: () => false },
      location: { protocol: 'https:' }
    }),
    false
  );
  assert.equal(isNativeAppRuntime({ location: { protocol: 'https:' } }), false);
});

test('resolveRelayWsUrl resolves remote wss URL for native app and host URL for web', () => {
  assert.equal(
    resolveRelayWsUrl({ location: { protocol: 'capacitor:', host: 'localhost' } }),
    'wss://youyou.light.baizhiedu.xin/ws'
  );
  assert.equal(
    resolveRelayWsUrl({
      location: { protocol: 'https:', host: 'youyou.light.baizhiedu.xin' }
    }),
    'wss://youyou.light.baizhiedu.xin/ws'
  );
  assert.equal(
    resolveRelayWsUrl({
      location: { protocol: 'http:', host: '127.0.0.1:5173' }
    }),
    'ws://127.0.0.1:5173/ws'
  );
});

test('resolveShareJoinUrl handles native app, production web, and local loopback', () => {
  assert.equal(
    resolveShareJoinUrl({
      game: 'maze',
      code: '1234',
      win: { location: { protocol: 'capacitor:', hostname: 'localhost', origin: 'capacitor://localhost' } }
    }),
    `${DEFAULT_REMOTE_ORIGIN}/?game=maze&room=1234`
  );

  assert.equal(
    resolveShareJoinUrl({
      game: 'maze',
      code: '5678',
      win: {
        location: {
          protocol: 'https:',
          hostname: 'example.com',
          origin: 'https://example.com'
        }
      }
    }),
    'https://example.com/?game=maze&room=5678'
  );

  assert.equal(
    resolveShareJoinUrl({
      game: 'tank',
      code: '9012',
      win: {
        location: {
          protocol: 'http:',
          hostname: '127.0.0.1',
          port: '5173',
          origin: 'http://127.0.0.1:5173'
        }
      },
      lanInfo: { ips: ['192.168.1.25'], port: 4173 },
      defaultPort: '4173'
    }),
    'http://192.168.1.25:4173/?game=tank&room=9012'
  );

  assert.equal(
    resolveShareJoinUrl({
      game: 'maze',
      code: '4321',
      win: {
        location: {
          protocol: 'https:',
          hostname: 'localhost',
          port: '',
          origin: 'https://localhost'
        }
      }
    }),
    'https://localhost/?game=maze&room=4321'
  );
});
