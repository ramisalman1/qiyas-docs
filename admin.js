const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 4000;
const DOCS_DIR = path.join(__dirname, 'docs');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/img', express.static(path.join(DOCS_DIR, 'public', 'img')));

// Image upload
const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = req.body.folder || 'uploads';
    const dir = path.join(DOCS_DIR, 'public', 'img', folder);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage });

// Get file tree
function getFileTree(dir, base = '') {
  const items = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'public' || entry.name === 'node_modules') continue;
    const relPath = path.join(base, entry.name);
    if (entry.isDirectory()) {
      items.push({ type: 'dir', name: entry.name, path: relPath, children: getFileTree(path.join(dir, entry.name), relPath) });
    } else if (entry.name.endsWith('.md')) {
      items.push({ type: 'file', name: entry.name, path: relPath });
    }
  }
  return items;
}

// API: list files
app.get('/api/files', (_req, res) => {
  res.json(getFileTree(DOCS_DIR));
});

// API: read file
app.get('/api/file', (req, res) => {
  const filePath = path.join(DOCS_DIR, req.query.path);
  if (!filePath.startsWith(DOCS_DIR)) return res.status(403).json({ error: 'Forbidden' });
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
  res.json({ content: fs.readFileSync(filePath, 'utf-8'), path: req.query.path });
});

// API: save file
app.post('/api/file', (req, res) => {
  const filePath = path.join(DOCS_DIR, req.body.path);
  if (!filePath.startsWith(DOCS_DIR)) return res.status(403).json({ error: 'Forbidden' });
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, req.body.content, 'utf-8');
  res.json({ success: true });
});

// API: create new file
app.post('/api/new-file', (req, res) => {
  const filePath = path.join(DOCS_DIR, req.body.path);
  if (!filePath.startsWith(DOCS_DIR)) return res.status(403).json({ error: 'Forbidden' });
  if (fs.existsSync(filePath)) return res.status(409).json({ error: 'File exists' });
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, req.body.content || `# عنوان جديد\n\nمحتوى الصفحة هنا...\n`, 'utf-8');
  res.json({ success: true });
});

// API: delete file
app.delete('/api/file', (req, res) => {
  const filePath = path.join(DOCS_DIR, req.body.path);
  if (!filePath.startsWith(DOCS_DIR)) return res.status(403).json({ error: 'Forbidden' });
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
  fs.unlinkSync(filePath);
  res.json({ success: true });
});

// API: upload image
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const folder = req.body.folder || 'uploads';
  res.json({ success: true, path: `/img/${folder}/${req.file.originalname}` });
});

// API: list images in a folder
app.get('/api/images', (req, res) => {
  const imgDir = path.join(DOCS_DIR, 'public', 'img');
  const folder = req.query.folder;
  const targetDir = folder ? path.join(imgDir, folder) : imgDir;
  if (!fs.existsSync(targetDir)) return res.json([]);

  const items = [];
  const entries = fs.readdirSync(targetDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      items.push({ type: 'dir', name: entry.name });
    } else if (/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(entry.name)) {
      const relPath = folder ? `/img/${folder}/${entry.name}` : `/img/${entry.name}`;
      items.push({ type: 'file', name: entry.name, path: relPath });
    }
  }
  res.json(items);
});

// Serve admin UI
app.get('/{*path}', (_req, res) => {
  res.send(ADMIN_HTML);
});

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>لوحة تحرير الويكي - قياس الامتثال</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/easymde/dist/easymde.min.css">
<script src="https://cdn.jsdelivr.net/npm/easymde/dist/easymde.min.js"><\/script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --teal: #32807A;
    --teal-light: rgba(50, 128, 122, 0.08);
    --teal-border: rgba(50, 128, 122, 0.15);
    --green: #96C269;
    --dark: #040A09;
    --bg: #fafbfc;
    --sidebar-bg: #ffffff;
    --card-bg: #ffffff;
    --border: #e8eaed;
    --text: #1a1a1a;
    --text-secondary: #575b5b;
    --radius: 12px;
    --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    --shadow-lg: 0 8px 30px rgba(0,0,0,0.08);
  }

  body {
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    background: var(--bg);
    color: var(--text);
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* ── Sidebar ── */
  .sidebar {
    width: 300px;
    min-width: 300px;
    background: var(--sidebar-bg);
    border-left: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  .sidebar-header {
    padding: 20px;
    border-bottom: 1px solid var(--border);
    background: linear-gradient(135deg, var(--teal), #2a6e69);
    color: white;
  }

  .sidebar-header h1 {
    font-size: 1.1rem;
    font-weight: 700;
    margin-bottom: 4px;
  }

  .sidebar-header p {
    font-size: 0.8rem;
    opacity: 0.8;
  }

  .sidebar-actions {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    gap: 8px;
  }

  .sidebar-actions button {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--teal-border);
    background: var(--teal-light);
    color: var(--teal);
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    transition: all 0.2s;
  }

  .sidebar-actions button:hover {
    background: var(--teal);
    color: white;
  }

  .file-tree {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
  }

  .file-tree::-webkit-scrollbar { width: 4px; }
  .file-tree::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 4px; }

  .tree-item {
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.15s;
    color: var(--text);
  }

  .tree-item:hover { background: var(--teal-light); }
  .tree-item.active { background: var(--teal); color: white; }
  .tree-item .icon { font-size: 1rem; flex-shrink: 0; }

  .tree-dir-label {
    padding: 8px 12px;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--teal);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-top: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .tree-dir-label .arrow {
    transition: transform 0.2s;
    cursor: pointer;
  }

  .tree-dir-label .arrow.collapsed { transform: rotate(-90deg); }

  .tree-children { padding-right: 12px; }
  .tree-children.hidden { display: none; }

  /* ── Main ── */
  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .toolbar {
    padding: 12px 24px;
    background: var(--card-bg);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .toolbar .file-path {
    font-size: 0.85rem;
    color: var(--text-secondary);
    direction: ltr;
    text-align: left;
    font-family: monospace;
    background: var(--bg);
    padding: 6px 12px;
    border-radius: 6px;
    flex: 1;
  }

  .toolbar-btns {
    display: flex;
    gap: 8px;
  }

  .btn {
    padding: 8px 20px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .btn-primary {
    background: var(--teal);
    color: white;
  }

  .btn-primary:hover { background: #2a6e69; }

  .btn-secondary {
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--border);
  }

  .btn-secondary:hover { background: var(--teal-light); color: var(--teal); }

  .btn-danger {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }

  .btn-danger:hover { background: #dc2626; color: white; }

  .btn-wiki {
    background: linear-gradient(135deg, var(--teal), var(--green));
    color: white;
  }

  .btn-wiki:hover { opacity: 0.9; }

  .editor-wrap {
    flex: 1;
    overflow: hidden;
    padding: 0;
  }

  .editor-wrap .EasyMDEContainer {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .editor-wrap .EasyMDEContainer .CodeMirror {
    flex: 1;
    border: none;
    border-radius: 0;
    font-family: 'IBM Plex Sans Arabic', monospace;
    font-size: 0.95rem;
    direction: rtl;
    text-align: right;
  }

  .editor-wrap .editor-toolbar {
    border: none;
    border-bottom: 1px solid var(--border);
    background: var(--card-bg);
    opacity: 1;
  }

  .editor-wrap .editor-preview,
  .editor-wrap .editor-preview-side {
    direction: rtl;
    text-align: right;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    padding: 24px;
  }

  .editor-wrap .editor-preview img,
  .editor-wrap .editor-preview-side img {
    max-width: 100%;
    border-radius: 8px;
    margin: 12px 0;
  }

  /* ── Welcome ── */
  .welcome {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .welcome-inner {
    max-width: 400px;
  }

  .welcome-inner .emoji { font-size: 3rem; margin-bottom: 16px; }
  .welcome-inner h2 { font-size: 1.4rem; margin-bottom: 8px; color: var(--teal); }
  .welcome-inner p { color: var(--text-secondary); line-height: 1.8; }

  /* ── Toast ── */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%) translateY(100px);
    background: var(--dark);
    color: white;
    padding: 12px 24px;
    border-radius: 10px;
    font-size: 0.85rem;
    font-weight: 500;
    z-index: 1000;
    transition: transform 0.3s ease;
    box-shadow: var(--shadow-lg);
  }

  .toast.show { transform: translateX(-50%) translateY(0); }
  .toast.success { background: var(--teal); }
  .toast.error { background: #dc2626; }

  /* ── Modal ── */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.4);
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 999;
    backdrop-filter: blur(4px);
  }

  .modal-overlay.show { display: flex; }

  .modal {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 28px;
    min-width: 400px;
    max-width: 500px;
    box-shadow: var(--shadow-lg);
  }

  .modal h3 {
    font-size: 1.1rem;
    margin-bottom: 16px;
    color: var(--teal);
  }

  .modal input, .modal select {
    width: 100%;
    padding: 10px 14px;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-family: inherit;
    font-size: 0.9rem;
    margin-bottom: 12px;
    direction: ltr;
    text-align: left;
  }

  .modal input:focus, .modal select:focus {
    outline: none;
    border-color: var(--teal);
    box-shadow: 0 0 0 3px rgba(50, 128, 122, 0.1);
  }

  .modal label {
    display: block;
    font-size: 0.8rem;
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--text-secondary);
  }

  .modal-btns {
    display: flex;
    gap: 8px;
    margin-top: 8px;
    justify-content: flex-start;
  }

  /* ── Status dot ── */
  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
    margin-left: 6px;
  }

  .status-dot.saved { background: var(--green); }
  .status-dot.unsaved { background: #f59e0b; }
</style>
</head>
<body>

<div class="sidebar">
  <div class="sidebar-header">
    <h1>لوحة تحرير الويكي</h1>
    <p>قياس الامتثال - Jodayn</p>
  </div>
  <div class="sidebar-actions">
    <button onclick="showNewFileModal()">+ صفحة جديدة</button>
    <button onclick="window.open('http://localhost:3333', '_blank')">معاينة الويكي</button>
  </div>
  <div class="file-tree" id="fileTree"></div>
</div>

<div class="main">
  <div class="toolbar" id="toolbar" style="display: none;">
    <div class="file-path" id="filePath"></div>
    <div class="toolbar-btns">
      <span class="status-dot saved" id="statusDot"></span>
      <button class="btn btn-secondary" onclick="previewFile()">معاينة</button>
      <button class="btn btn-danger" onclick="deleteFile()">حذف</button>
      <button class="btn btn-primary" onclick="saveFile()">حفظ التغييرات</button>
    </div>
  </div>

  <div class="welcome" id="welcome">
    <div class="welcome-inner">
      <div class="emoji">📝</div>
      <h2>مرحبًا بك في لوحة التحرير</h2>
      <p>اختر ملفًا من القائمة الجانبية لبدء التحرير. يمكنك تعديل المحتوى مباشرة وحفظ التغييرات. التغييرات تظهر فورًا في الويكي.</p>
    </div>
  </div>

  <div class="editor-wrap" id="editorWrap" style="display: none;">
    <textarea id="editor"></textarea>
  </div>
</div>

<div class="toast" id="toast"></div>

<div class="modal-overlay" id="newFileModal">
  <div class="modal">
    <h3>إنشاء صفحة جديدة</h3>
    <label>المجلد</label>
    <select id="newFileFolder">
      <option value="">الجذر</option>
      <option value="main-supervisor">المشرف الرئيسي</option>
      <option value="regular-supervisor">المشرف العادي</option>
      <option value="department-manager">مدير القسم</option>
      <option value="auditor">المدقق</option>
      <option value="employee">الموظف</option>
    </select>
    <label>اسم الملف (بالإنجليزية، بدون .md)</label>
    <input type="text" id="newFileName" placeholder="my-new-page">
    <div class="modal-btns">
      <button class="btn btn-primary" onclick="createNewFile()">إنشاء</button>
      <button class="btn btn-secondary" onclick="hideNewFileModal()">إلغاء</button>
    </div>
  </div>
</div>

<script>
let easyMDE = null;
let currentFile = null;
let isDirty = false;

// Folder name mapping
const folderNames = {
  'main-supervisor': 'المشرف الرئيسي',
  'regular-supervisor': 'المشرف العادي',
  'department-manager': 'مدير القسم',
  'auditor': 'المدقق',
  'employee': 'الموظف',
};

async function loadFileTree() {
  const res = await fetch('/api/files');
  const tree = await res.json();
  const el = document.getElementById('fileTree');
  el.innerHTML = renderTree(tree);
}

function renderTree(items, depth = 0) {
  let html = '';
  for (const item of items) {
    if (item.type === 'dir') {
      const label = folderNames[item.name] || item.name;
      html += '<div class="tree-dir-label" onclick="toggleDir(this)">'
        + '<span class="arrow">&#9662;</span> ' + label
        + '</div>';
      html += '<div class="tree-children">' + renderTree(item.children, depth + 1) + '</div>';
    } else {
      const label = item.name.replace('.md', '');
      html += '<div class="tree-item" data-path="' + item.path + '" onclick="openFile(this)">'
        + '<span class="icon">📄</span> ' + label
        + '</div>';
    }
  }
  return html;
}

function toggleDir(el) {
  const children = el.nextElementSibling;
  const arrow = el.querySelector('.arrow');
  if (children) {
    children.classList.toggle('hidden');
    arrow.classList.toggle('collapsed');
  }
}

async function openFile(el) {
  if (isDirty && !confirm('لديك تغييرات غير محفوظة. هل تريد المتابعة؟')) return;

  const filePath = el.dataset.path;
  const res = await fetch('/api/file?path=' + encodeURIComponent(filePath));
  const data = await res.json();

  document.querySelectorAll('.tree-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');

  currentFile = filePath;
  document.getElementById('filePath').textContent = filePath;
  document.getElementById('toolbar').style.display = '';
  document.getElementById('welcome').style.display = 'none';
  document.getElementById('editorWrap').style.display = '';

  if (easyMDE) easyMDE.toTextArea();

  easyMDE = new EasyMDE({
    element: document.getElementById('editor'),
    spellChecker: false,
    autofocus: true,
    direction: 'rtl',
    initialValue: data.content,
    toolbar: [
      'bold', 'italic', 'heading', '|',
      'unordered-list', 'ordered-list', '|',
      'link', 'image', 'table', '|',
      'preview', 'side-by-side', '|',
      'guide'
    ],
    previewImagesInEditor: true,
    status: false,
    minHeight: '100%',
  });

  isDirty = false;
  updateStatus();

  easyMDE.codemirror.on('change', () => {
    isDirty = true;
    updateStatus();
  });
}

function updateStatus() {
  const dot = document.getElementById('statusDot');
  dot.className = 'status-dot ' + (isDirty ? 'unsaved' : 'saved');
}

async function saveFile() {
  if (!currentFile || !easyMDE) return;
  const content = easyMDE.value();
  const res = await fetch('/api/file', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: currentFile, content }),
  });
  const data = await res.json();
  if (data.success) {
    isDirty = false;
    updateStatus();
    showToast('تم الحفظ بنجاح', 'success');
  } else {
    showToast('فشل الحفظ', 'error');
  }
}

async function deleteFile() {
  if (!currentFile) return;
  if (!confirm('هل أنت متأكد من حذف هذا الملف؟')) return;
  const res = await fetch('/api/file', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: currentFile }),
  });
  const data = await res.json();
  if (data.success) {
    showToast('تم الحذف', 'success');
    currentFile = null;
    isDirty = false;
    if (easyMDE) easyMDE.toTextArea();
    document.getElementById('toolbar').style.display = 'none';
    document.getElementById('editorWrap').style.display = 'none';
    document.getElementById('welcome').style.display = '';
    loadFileTree();
  }
}

function previewFile() {
  if (!currentFile) return;
  const wikiPath = currentFile.replace('.md', '').replace('/index', '/');
  window.open('http://localhost:3333/' + wikiPath, '_blank');
}

function showNewFileModal() {
  document.getElementById('newFileModal').classList.add('show');
}

function hideNewFileModal() {
  document.getElementById('newFileModal').classList.remove('show');
}

async function createNewFile() {
  const folder = document.getElementById('newFileFolder').value;
  const name = document.getElementById('newFileName').value.trim();
  if (!name) return showToast('أدخل اسم الملف', 'error');

  const filePath = folder ? folder + '/' + name + '.md' : name + '.md';
  const res = await fetch('/api/new-file', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: filePath }),
  });
  const data = await res.json();
  if (data.success) {
    showToast('تم إنشاء الملف', 'success');
    hideNewFileModal();
    document.getElementById('newFileName').value = '';
    await loadFileTree();
  } else {
    showToast(data.error || 'فشل الإنشاء', 'error');
  }
}

function showToast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show ' + type;
  setTimeout(() => el.className = 'toast', 2500);
}

// Keyboard shortcut: Ctrl/Cmd+S to save
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    saveFile();
  }
});

loadFileTree();
<\/script>
</body>
</html>`;

app.listen(PORT, () => {
  console.log('');
  console.log('  Admin Editor: http://localhost:' + PORT);
  console.log('  Wiki Preview: http://localhost:3333');
  console.log('');
});
