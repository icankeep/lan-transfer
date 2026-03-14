function initUpload() {
  const zone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const progressList = document.getElementById('progress-list');

  // Click to browse — must call fileInput.click() synchronously (iOS Safari requirement)
  zone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) uploadFiles(fileInput.files);
    fileInput.value = '';
  });

  // Drag and drop
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files);
  });

  // Clipboard paste (screenshots)
  document.addEventListener('paste', (e) => {
    const items = Array.from(e.clipboardData.items || []);
    const files = items.filter(i => i.kind === 'file').map(i => i.getAsFile()).filter(Boolean);
    if (files.length) uploadFiles(files);
  });

  function uploadFiles(files) {
    Array.from(files).forEach(uploadSingle);
  }

  function uploadSingle(file) {
    const itemId = `prog-${Date.now()}-${Math.random()}`;
    const item = createProgressItem(itemId, file.name);
    progressList.prepend(item);

    const fd = new FormData();
    fd.append('files', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/files/upload');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        updateProgress(itemId, pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        updateProgress(itemId, 100);
        setTimeout(() => item.remove(), 1200);
        // WS broadcast will update the list automatically
      } else {
        markProgressError(itemId);
        showToast(`Upload failed: ${file.name}`, 'error');
      }
    };

    xhr.onerror = () => {
      markProgressError(itemId);
      showToast(`Upload failed: ${file.name}`, 'error');
    };

    xhr.send(fd);
  }

  function createProgressItem(id, name) {
    const div = document.createElement('div');
    div.className = 'progress-item';
    div.id = id;
    div.innerHTML = `
      <div class="progress-header">
        <span class="progress-name">${escHtml(name)}</span>
        <span class="progress-pct" id="${id}-pct">0%</span>
      </div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" id="${id}-bar" style="width:0%"></div></div>
    `;
    return div;
  }

  function updateProgress(id, pct) {
    const bar = document.getElementById(`${id}-bar`);
    const pctEl = document.getElementById(`${id}-pct`);
    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
  }

  function markProgressError(id) {
    const item = document.getElementById(id);
    if (item) {
      item.style.borderColor = 'var(--danger)';
      const pctEl = document.getElementById(`${id}-pct`);
      if (pctEl) pctEl.textContent = 'Error';
    }
  }
}
