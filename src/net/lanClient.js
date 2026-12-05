export class LanClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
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

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this._maybeQuickReconnect();
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this._maybeQuickReconnect());
    }
  }

  _clearReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  _maybeQuickReconnect() {
    if (this.manualLeave || !this.roomCode) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this._clearReconnect();
      this._attemptReconnect();
    }
  }

  _scheduleReconnect() {
    if (this.manualLeave || !this.roomCode || this.reconnectTimer) return;
    const delays = [1000, 2000, 3000, 5000];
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
            type: 'join_room',
            code: this.roomCode,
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

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws`;

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.addEventListener('open', () => {
        this.connected = true;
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
        if (this.ws === ws) this.ws = null;
        this.connected = false;
        this.peerReady = false;
        if (!this.manualLeave && this.roomCode) {
          this.handlers.onReconnecting?.(this.roomCode);
          this._scheduleReconnect();
        }
      });
    });
  }

  _handleMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'room_created') {
      this.reconnectAttempts = 0;
      this.manualLeave = false;
      this.roomCode = msg.code;
      this.isHost = true;
      this.myRole = msg.role;
      this.peerReady = false;
      this.handlers.onCreated?.(msg);
    } else if (msg.type === 'room_joined') {
      this.reconnectAttempts = 0;
      this.manualLeave = false;
      this.roomCode = msg.code;
      this.isHost = false;
      this.myRole = msg.role;
      this.handlers.onJoined?.(msg);
    } else if (msg.type === 'room_ready') {
      this.peerReady = true;
      this.handlers.onReady?.(msg);
    } else if (msg.type === 'relay') {
      this.handlers.onRelay?.(msg.payload, msg.fromRole);
    } else if (msg.type === 'peer_left') {
      this.peerReady = false;
      if (msg.promotedToHost) {
        this.isHost = true;
      }
      this.handlers.onPeerLeft?.(msg);
    } else if (msg.type === 'room_error') {
      if (this.reconnectAttempts > 0 && !this.peerReady) {
        this._clearReconnect();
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
    ws.send(JSON.stringify({ type: 'create_room', role, costume }));
  }

  async joinRoom({ code, costume = 'classic' } = {}) {
    this.manualLeave = false;
    this._clearReconnect();
    this.lastCostume = costume;
    const ws = await this._ensureSocket();
    ws.send(JSON.stringify({ type: 'join_room', code: String(code || '').trim(), costume }));
  }

  relay(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.roomCode) {
      this.ws.send(JSON.stringify({ type: 'relay', payload }));
    }
  }

  leaveRoom() {
    this.manualLeave = true;
    this._clearReconnect();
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
