let currentFiles = [];

async function loadFiles() {
  const sort = document.getElementById('sort-select').value;
  try {
    const res = await fetch(`/api/files?sort=${sort}`);
    currentFiles = await res.json();
    renderFiles();
  } catch (e) {
    showToast('Failed to load files', 'error');
  }
}

function renderFiles() {
  const grid = document.getElementById('file-grid');
  if (!currentFiles.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state-icon">📂</div>
        <p>No files yet. Drop some files above to get started.</p>
      </div>`;
    return;
  }
  grid.innerHTML = currentFiles.map(fileCard).join('');
}

function fileCard(f) {
  return `
    <div class="file-card" id="card-${f.id}">
      ${f.is_image
        ? `<div class="file-card-thumb" style="cursor:pointer" onclick="previewFile('${f.id}', '${escHtml(f.mime)}', '${escHtml(f.filename)}')">
             <img loading="lazy" src="/api/files/${f.id}/preview" alt="${escHtml(f.filename)}" onerror="this.parentElement.style.cursor='default';this.parentElement.innerHTML='🖼️'">
           </div>`
        : `<div class="file-card-thumb">${f.icon || '📁'}</div>`
      }
      <div class="file-card-body">
        <div class="file-card-name" title="${escHtml(f.filename)}">${escHtml(f.filename)}</div>
        <div class="file-card-meta">${formatSize(f.size)}</div>
      </div>
      <div class="file-card-actions">
        ${f.previewable ? `<button class="btn btn-ghost btn-sm" onclick="previewFile('${f.id}', '${escHtml(f.mime)}', '${escHtml(f.filename)}')">👁</button>` : ''}
        <a class="btn btn-ghost btn-sm" href="/api/files/${f.id}/download" download="${escHtml(f.filename)}">⬇</a>
        <button class="btn btn-danger btn-sm" onclick="deleteFile('${f.id}')">🗑</button>
      </div>
    </div>`;
}

async function deleteFile(id) {
  try {
    const res = await fetch(`/api/files/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    // WS event will remove the card; remove optimistically too
    removeFileCard(id);
  } catch {
    showToast('Delete failed', 'error');
  }
}

function removeFileCard(id) {
  currentFiles = currentFiles.filter(f => f.id !== id);
  const card = document.getElementById(`card-${id}`);
  if (card) card.remove();
  if (!currentFiles.length) renderFiles();
}

function addFileCard(meta) {
  const existing = document.getElementById(`card-${meta.id}`);
  if (existing) return;
  currentFiles.unshift(meta);
  // Re-render to maintain sort; simple prepend may break sort order
  renderFiles();
}

function previewFile(id, mime, filename) {
  if (mime === 'application/pdf') {
    window.open(`/api/files/${id}/preview`, '_blank');
    return;
  }
  // Image lightbox
  const overlay = document.getElementById('lightbox-overlay');
  const img = document.getElementById('lightbox-img');
  img.src = `/api/files/${id}/preview`;
  img.alt = filename;
  overlay.classList.add('open');
}

function initFileList() {
  document.getElementById('sort-select').addEventListener('change', loadFiles);
  loadFiles();
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}
