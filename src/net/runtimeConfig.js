export const DEFAULT_REMOTE_ORIGIN = 'https://youyou.light.baizhiedu.xin';

export function isNativeAppRuntime(win = globalThis.window) {
  if (!win) return false;
  if (win?.Capacitor?.isNativePlatform?.()) return true;
  const protocol = win?.location?.protocol;
  return protocol === 'capacitor:' || protocol === 'file:';
}

export function getRemoteOrigin() {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_RELAY_ORIGIN
      ? import.meta.env.VITE_RELAY_ORIGIN
      : DEFAULT_REMOTE_ORIGIN;
  return String(configured).replace(/\/+$/, '');
}

export function resolveRelayWsUrl(win = globalThis.window) {
  if (isNativeAppRuntime(win)) {
    const origin = getRemoteOrigin();
    const wsOrigin = origin.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
    return `${wsOrigin}/ws`;
  }
  const proto = win.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${win.location.host}/ws`;
}

export function resolveShareJoinUrl({
  game,
  code,
  win = globalThis.window,
  lanInfo = null,
  defaultPort = null
}) {
  if (isNativeAppRuntime(win)) {
    return `${getRemoteOrigin()}/?game=${game}&room=${code}`;
  }
  const hostname = win?.location?.hostname || '';
  const isLocalLoopback = ['localhost', '127.0.0.1', '::1'].includes(hostname);
  if (!isLocalLoopback) {
    return `${win.location.origin}/?game=${game}&room=${code}`;
  }
  const hostIp = lanInfo?.ips?.[0] || hostname || '127.0.0.1';
  const port =
    lanInfo?.port ||
    win?.location?.port ||
    defaultPort ||
    (win?.location?.protocol === 'https:' ? '443' : '80');
  const portPart = port && String(port) !== '80' && String(port) !== '443' ? `:${port}` : '';
  return `${win.location.protocol}//${hostIp}${portPart}/?game=${game}&room=${code}`;
}
