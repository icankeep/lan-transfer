let currentTexts = [];

async function loadTexts() {
  try {
    const res = await fetch('/api/text');
    currentTexts = await res.json();
    renderTexts();
  } catch {
    showToast('Failed to load snippets', 'error');
  }
}

function renderTexts() {
  const list = document.getElementById('text-list');
  if (!currentTexts.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📋</div><p>No snippets yet.</p></div>`;
    return;
  }
  list.innerHTML = currentTexts.map(textItem).join('');
}

function textItem(t) {
  const date = new Date(t.created_at * 1000).toLocaleString();
  return `
    <div class="text-item" id="text-${t.id}">
      <div style="flex:1">
        <div class="text-item-content">${escHtml(t.content)}</div>
        <div class="text-item-time">${date}</div>
      </div>
      <div class="text-item-actions">
        <button class="btn btn-ghost btn-sm" onclick="copyText('${t.id}')">Copy</button>
        <button class="btn btn-danger btn-sm" onclick="deleteText('${t.id}')">🗑</button>
      </div>
    </div>`;
}

async function shareText() {
  const textarea = document.getElementById('text-input');
  const content = textarea.value.trim();
  if (!content) return;
  try {
    const res = await fetch('/api/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) throw new Error();
    textarea.value = '';
    // WS event will update the list
  } catch {
    showToast('Failed to share text', 'error');
  }
}

async function deleteText(id) {
  try {
    const res = await fetch(`/api/text/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    removeTextItem(id);
  } catch {
    showToast('Delete failed', 'error');
  }
}

function copyText(id) {
  const item = currentTexts.find(t => t.id === id);
  if (!item) return;
  const text = item.content;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('Copied!', 'success')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  // execCommand fallback for HTTP (non-HTTPS) contexts
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.focus();
  el.select();
  try {
    document.execCommand('copy');
    showToast('Copied!', 'success');
  } catch {
    showToast('Could not copy text', 'error');
  }
  document.body.removeChild(el);
}

function addTextItem(item) {
  if (currentTexts.find(t => t.id === item.id)) return;
  currentTexts.unshift(item);
  renderTexts();
}

function removeTextItem(id) {
  currentTexts = currentTexts.filter(t => t.id !== id);
  const el = document.getElementById(`text-${id}`);
  if (el) el.remove();
  if (!currentTexts.length) renderTexts();
}

function initTextShare() {
  document.getElementById('share-btn').addEventListener('click', shareText);
  document.getElementById('text-input').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') shareText();
  });
  loadTexts();
}
