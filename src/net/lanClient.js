export class LanClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.ws = null;
    this.connected = false;
    this.roomCode = null;
    this.isHost = false;
    this.myRole = null;
    this.peerReady = false;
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
        const hadRoom = !!this.roomCode;
        this.connected = false;
        this.peerReady = false;
        this.roomCode = null;
        if (hadRoom) {
          this.handlers.onClose?.();
        }
      });
    });
  }

  _handleMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'room_created') {
      this.roomCode = msg.code;
      this.isHost = true;
      this.myRole = msg.role;
      this.peerReady = false;
      this.handlers.onCreated?.(msg);
    } else if (msg.type === 'room_joined') {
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
      this.handlers.onPeerLeft?.(msg);
    } else if (msg.type === 'room_error') {
      this.handlers.onError?.(msg.message);
    }
  }

  async createRoom({ role = 'youyou', costume = 'explorer' } = {}) {
    const ws = await this._ensureSocket();
    ws.send(JSON.stringify({ type: 'create_room', role, costume }));
  }

  async joinRoom({ code, costume = 'classic' } = {}) {
    const ws = await this._ensureSocket();
    ws.send(JSON.stringify({ type: 'join_room', code: String(code || '').trim(), costume }));
  }

  relay(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.roomCode) {
      this.ws.send(JSON.stringify({ type: 'relay', payload }));
    }
  }

  leaveRoom() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'leave_room' }));
      this.ws.close();
    }
    this.roomCode = null;
    this.isHost = false;
    this.myRole = null;
    this.peerReady = false;
  }
}
