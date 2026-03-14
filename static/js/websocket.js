const WS_MIN_DELAY = 1000;
const WS_MAX_DELAY = 30000;

let ws = null;
let wsDelay = WS_MIN_DELAY;
let wsReconnectTimer = null;
let wsHandlers = {};

function wsOn(type, fn) { wsHandlers[type] = fn; }

function wsConnect() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}/ws`);

  ws.onopen = () => {
    wsDelay = WS_MIN_DELAY;
    clearTimeout(wsReconnectTimer);
    setWsStatus(true);
    // Refresh state on reconnect to catch missed events
    if (typeof onWsReconnect === 'function') onWsReconnect();
  };

  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      const handler = wsHandlers[msg.type];
      if (handler) handler(msg.data);
    } catch (_) {}
  };

  ws.onclose = ws.onerror = () => {
    setWsStatus(false);
    wsReconnectTimer = setTimeout(() => {
      wsDelay = Math.min(wsDelay * 2, WS_MAX_DELAY);
      wsConnect();
    }, wsDelay);
  };
}

function setWsStatus(connected) {
  const el = document.getElementById('ws-status');
  if (!el) return;
  el.className = connected ? 'connected' : 'disconnected';
  el.title = connected ? 'Connected' : 'Disconnected — reconnecting…';
}

// Reconnect when tab becomes visible (iOS kills background JS)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wsConnect();
});

wsConnect();
