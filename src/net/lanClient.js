import { isNativeAppRuntime, resolveRelayWsUrl } from './runtimeConfig.js';

const CLIENT_ID_KEY = 'youyou_lan_client_id_v2';
const SESSION_KEY = 'youyou_lan_session_v2';
const SESSION_TTL_MS = 30 * 60 * 1000;

function getOrCreateClientId() {
  if (typeof localStorage === 'undefined') {
    return `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export class LanClient {
  constructor(handlers = {}, { sessionKey = SESSION_KEY } = {}) {
    this.handlers = handlers;
    this.sessionKey = sessionKey;
    this.clientId = getOrCreateClientId();
    this.ws = null;
    this.connected = false;
    this.roomCode = null;
    this.isHost = false;
    this.myRole = null;
    this.peerReady = false;
    this.lastCostume = 'explorer';
    this.manualLeave = false;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.pingInterval = null;
    this.pongTimeout = null;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this._onAppForeground();
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pageshow', () => this._onAppForeground());
      window.addEventListener('focus', () => this._onAppForeground());
      window.addEventListener('online', () => this._onAppForeground());
    }
  }

  _saveSession() {
    if (typeof localStorage === 'undefined' || !this.roomCode || this.manualLeave) return;
    try {
      localStorage.setItem(
        this.sessionKey,
        JSON.stringify({
          code: this.roomCode,
          role: this.myRole,
          costume: this.lastCostume,
          ts: Date.now()
        })
      );
    } catch {
      // ignore
    }
  }

  _clearSession() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(this.sessionKey);
    } catch {
      // ignore
    }
  }

  loadSavedSession() {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(this.sessionKey);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.code || Date.now() - (sess.ts || 0) > SESSION_TTL_MS) {
        this._clearSession();
        return null;
      }
      return sess;
    } catch {
      return null;
    }
  }

  async tryRestoreSession() {
    const sess = this.loadSavedSession();
    if (!sess) return false;
    this.roomCode = sess.code;
    this.myRole = sess.role || 'youyou';
    this.lastCostume = sess.costume || 'explorer';
    this.manualLeave = false;
    try {
      const ws = await this._ensureSocket();
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'rejoin_room',
            code: this.roomCode,
            clientId: this.clientId,
            role: this.myRole,
            costume: this.lastCostume
          })
        );
        return true;
      }
    } catch {
      this._scheduleReconnect();
    }
    return false;
  }

  _startHeartbeat() {
    this._stopHeartbeat();
    this.pingInterval = setInterval(() => {
      this._sendPingProbe();
    }, 5000);
  }

  _stopHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    if (this.pongTimeout) {
      clearTimeout(this.pongTimeout);
      this.pongTimeout = null;
    }
  }

  _sendPingProbe() {
    if (!this.roomCode || this.manualLeave) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this._clearReconnect();
      this._attemptReconnect();
      return;
    }
    try {
      this.ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
      if (this.pongTimeout) clearTimeout(this.pongTimeout);
      this.pongTimeout = setTimeout(() => {
        // 超过 1.5s 无响应说明是 iOS Safari 冻结僵死连接，立刻重建！
        if (this.ws) {
          const dead = this.ws;
          this.ws = null;
          this.connected = false;
          try {
            dead.close();
          } catch {
            // ignore
          }
          if (!this.manualLeave && this.roomCode) {
            this.handlers.onReconnecting?.(this.roomCode);
            this._attemptReconnect();
          }
        }
      }, 1500);
    } catch {
      this._attemptReconnect();
    }
  }

  _onAppForeground() {
    if (this.manualLeave || !this.roomCode) return;
    this._sendPingProbe();
  }

  _clearReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  _scheduleReconnect() {
    if (this.manualLeave || !this.roomCode || this.reconnectTimer) return;
    const delays = [600, 1200, 2000, 3500, 5000];
    const delay = delays[Math.min(delays.length - 1, this.reconnectAttempts)];
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this._attemptReconnect();
    }, delay);
  }

  async _attemptReconnect() {
    if (this.manualLeave || !this.roomCode) return;
    try {
      const ws = await this._ensureSocket();
      if (!this.manualLeave && this.roomCode && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'rejoin_room',
            code: this.roomCode,
            clientId: this.clientId,
            role: this.myRole,
            costume: this.lastCostume
          })
        );
      }
    } catch {
      this._scheduleReconnect();
    }
  }

  async fetchLanInfo() {
    if (isNativeAppRuntime()) return null;
    try {
      const res = await fetch('./api/lan-info');
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  _ensureSocket() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve(this.ws);
    }
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve, reject) => {
        this.ws.addEventListener('open', () => resolve(this.ws), { once: true });
        this.ws.addEventListener('error', reject, { once: true });
      });
    }

    const wsUrl = resolveRelayWsUrl();

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.addEventListener('open', () => {
        this.connected = true;
        this._startHeartbeat();
        resolve(ws);
      });

      ws.addEventListener('message', (ev) => {
        let msg = null;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        this._handleMessage(msg);
      });

      ws.addEventListener('error', (err) => {
        reject(err);
      });

      ws.addEventListener('close', () => {
        if (this.ws === ws) {
          this.ws = null;
          this.connected = false;
          this.peerReady = false;
          this._stopHeartbeat();
          if (!this.manualLeave && this.roomCode) {
            this.handlers.onReconnecting?.(this.roomCode);
            this._scheduleReconnect();
          }
        }
      });
    });
  }

  _handleMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'pong') {
      if (this.pongTimeout) {
        clearTimeout(this.pongTimeout);
        this.pongTimeout = null;
      }
      return;
    }
    if (msg.type === 'room_created') {
      this.reconnectAttempts = 0;
      this.manualLeave = false;
      this.roomCode = msg.code;
      this.isHost = true;
      this.myRole = msg.role;
      this.peerReady = false;
      this._saveSession();
      this.handlers.onCreated?.(msg);
    } else if (msg.type === 'room_joined') {
      this.reconnectAttempts = 0;
      this.manualLeave = false;
      this.roomCode = msg.code;
      this.isHost = false;
      this.myRole = msg.role;
      this._saveSession();
      this.handlers.onJoined?.(msg);
    } else if (msg.type === 'room_rejoined') {
      this.reconnectAttempts = 0;
      this.manualLeave = false;
      this.roomCode = msg.code;
      this.isHost = !!msg.isHost;
      this.myRole = msg.role;
      this.peerReady = !!msg.peerReady;
      this._saveSession();
      this.handlers.onRejoined?.(msg);
    } else if (msg.type === 'room_ready') {
      this.peerReady = true;
      this._saveSession();
      this.handlers.onReady?.(msg);
    } else if (msg.type === 'relay') {
      this.handlers.onRelay?.(msg.payload, msg.fromRole);
    } else if (msg.type === 'peer_reconnecting') {
      this.handlers.onPeerReconnecting?.(msg);
    } else if (msg.type === 'peer_back') {
      this.peerReady = true;
      this.handlers.onPeerBack?.(msg);
    } else if (msg.type === 'peer_left') {
      this.peerReady = false;
      if (msg.promotedToHost) {
        this.isHost = true;
      }
      this.handlers.onPeerLeft?.(msg);
    } else if (msg.type === 'room_error') {
      if (this.reconnectAttempts > 0 && !this.peerReady) {
        this._clearReconnect();
        this._clearSession();
        this.roomCode = null;
        this.isHost = false;
        this.myRole = null;
        this.handlers.onError?.(msg.message);
        this.handlers.onClose?.();
      } else {
        this.handlers.onError?.(msg.message);
      }
    }
  }

  async createRoom({ role = 'youyou', costume = 'explorer' } = {}) {
    this.manualLeave = false;
    this._clearReconnect();
    this.lastCostume = costume;
    const ws = await this._ensureSocket();
    ws.send(JSON.stringify({ type: 'create_room', clientId: this.clientId, role, costume }));
  }

  async joinRoom({ code, costume = 'classic' } = {}) {
    this.manualLeave = false;
    this._clearReconnect();
    this.lastCostume = costume;
    const ws = await this._ensureSocket();
    ws.send(
      JSON.stringify({
        type: 'join_room',
        code: String(code || '').trim(),
        clientId: this.clientId,
        costume
      })
    );
  }

  relay(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.roomCode) {
      this.ws.send(JSON.stringify({ type: 'relay', payload }));
    }
  }

  leaveRoom() {
    this.manualLeave = true;
    this._clearReconnect();
    this._stopHeartbeat();
    this._clearSession();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'leave_room' }));
      this.ws.close();
    }
    this.ws = null;
    this.connected = false;
    this.roomCode = null;
    this.isHost = false;
    this.myRole = null;
    this.peerReady = false;
  }
}
