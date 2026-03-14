// ── Utilities ──────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Tabs ───────────────────────────────────────────────────────────────────

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

// ── QR Modal ───────────────────────────────────────────────────────────────

async function loadServerInfo() {
  try {
    const res = await fetch('/api/info');
    const info = await res.json();
    document.getElementById('header-url').textContent = `${info.ip}:${info.port}`;
    document.getElementById('qr-img').src = `data:image/png;base64,${info.qr}`;
    document.getElementById('qr-url').textContent = info.url;
    document.getElementById('qr-url').href = info.url;
  } catch (_) {}
}

function initQrModal() {
  const overlay = document.getElementById('qr-overlay');
  document.getElementById('qr-btn').addEventListener('click', () => overlay.classList.add('open'));
  document.getElementById('qr-close').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });
}

// ── Lightbox ───────────────────────────────────────────────────────────────

function initLightbox() {
  const overlay = document.getElementById('lightbox-overlay');
  document.getElementById('lightbox-close').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });
}

// ── WebSocket Reconnect Callback ───────────────────────────────────────────

function onWsReconnect() {
  loadFiles();
  loadTexts();
}

// ── WebSocket Event Handlers ───────────────────────────────────────────────

function initWsHandlers() {
  wsOn('file_added', (data) => addFileCard(data));
  wsOn('file_deleted', (data) => removeFileCard(data.id));
  wsOn('text_added', (data) => addTextItem(data));
  wsOn('text_deleted', (data) => removeTextItem(data.id));
}

// ── Boot ───────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initQrModal();
  initLightbox();
  initUpload();
  initFileList();
  initTextShare();
  initWsHandlers();
  loadServerInfo();
});
