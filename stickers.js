/* stickers.js — стикер-паки: магазин, установка, свои пакеты с лимитами.
   Зависит от DB/saveDB (app.js) и t() (i18n.js). */
'use strict';

const STICKER_BUILTIN = {
  smile: { name: 'Смайлики', name_en: 'Smiles', stickers: ['😀','😂','😍','😎','🤔','😭','🥳','🤯','😴','😡'] },
  life:  { name: 'Жизнь',   name_en: 'Life',   stickers: ['🔥','❤️','👍','🎉','☕','🌙','✈️','🐶','🍕','⚽'] },
  work:  { name: 'Работа',  name_en: 'Work',   stickers: ['📌','✅','⏰','💡','📈','💬','🗂️','🚀','⚠️','🏁'] }
};

/* Лимиты против ошибок и вредоносных файлов */
const STICKER_LIMITS = {
  maxUserPacks: 3,
  maxPerPack: 10,
  maxFileKB: 256,
  maxTotalUser: 24,
  maxSide: 512
};

function ensureStickerState() {
  if (!DB.stickerInstalled) DB.stickerInstalled = ['smile'];
  if (!DB.userPacks) DB.userPacks = [];
}

function getPack(id) {
  if (STICKER_BUILTIN[id]) return Object.assign({ id: id, builtin: true }, STICKER_BUILTIN[id]);
  return (DB.userPacks || []).find(p => p.id === id) || null;
}

function packName(p) {
  return (currentLang === 'en' && p.name_en) ? p.name_en : p.name;
}

function isInstalled(packId) {
  return (DB.stickerInstalled || []).indexOf(packId) !== -1;
}

function totalUserStickers() {
  return (DB.userPacks || []).reduce((n, p) => n + p.stickers.length, 0);
}

/* ---------- панель выбора ---------- */
function toggleStickerPanel() {
  const p = document.getElementById('sticker-panel');
  if (!p) return;
  if (p.classList.contains('hidden')) { renderStickerPanel(); p.classList.remove('hidden'); }
  else p.classList.add('hidden');
}

function renderStickerPanel() {
  const p = document.getElementById('sticker-panel');
  if (!p) return;
  const mine = (DB.stickerInstalled || []).map(getPack).filter(Boolean);
  const all = Object.keys(STICKER_BUILTIN).map(getPack).concat(DB.userPacks || []);
  let html = '<div class="stk-tabs">' +
    '<button class="active" data-tab="my" onclick="stickerTab(this)">' + t('my_tab') + '</button>' +
    '<button data-tab="store" onclick="stickerTab(this)">' + t('store_tab') + '</button>' +
    '<button data-tab="create" onclick="stickerTab(this)">' + t('create_pack') + '</button></div>';
  html += '<div class="stk-tab" data-pane="my"><div class="stk-grid">' +
    mine.map(pk => '<div class="stk-pack" onclick="openPackPreview(\'' + pk.id + '\')">' +
      '<div class="stk-face">' + (pk.custom ? '<img src="' + pk.stickers[0] + '">' : esc(pk.stickers[0])) + '</div>' +
      '<span>' + esc(packName(pk)) + '</span></div>').join('') + '</div></div>';
  html += '<div class="stk-tab hidden" data-pane="store"><div class="stk-grid">' +
    all.map(pk => '<div class="stk-pack" onclick="openPackPreview(\'' + pk.id + '\')">' +
      '<div class="stk-face">' + (pk.custom ? '<img src="' + pk.stickers[0] + '">' : esc(pk.stickers[0])) + '</div>' +
      '<span>' + esc(packName(pk)) + '</span></div>').join('') + '</div></div>';
  html += '<div class="stk-tab hidden" data-pane="create">' +
    '<input id="pack-name" placeholder="' + t('pack_name') + '">' +
    '<div id="pack-preview" class="stk-grid"></div>' +
    '<div class="stk-create-row">' +
      '<button class="btn-primary" onclick="pickStickerFiles()">' + t('add_stickers') + '</button>' +
      '<button class="btn-primary" onclick="saveCustomPack()">' + t('save_pack') + '</button>' +
    '</div>' +
    '<input type="file" id="sticker-file-input" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden>' +
    '<p class="muted small">' + esc(t('lim_type')) + ' · ' + esc(t('lim_size')) + ' · ' + esc(t('lim_per_pack')) + '</p></div>';
  p.innerHTML = html;
}

function stickerTab(btn) {
  const pane = btn.dataset.tab;
  document.querySelectorAll('#sticker-panel .stk-tabs button').forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('#sticker-panel .stk-tab').forEach(d => d.classList.toggle('hidden', d.dataset.pane !== pane));
  if (pane === 'create') {
    const fi = document.getElementById('sticker-file-input');
    if (fi && !fi.dataset.bound) { fi.dataset.bound = '1'; fi.addEventListener('change', onStickerFiles); }
  }
}

/* ---------- превью пакета (открывается тапом по любому стикеру) ---------- */
function openPackPreview(packId) {
  const pk = getPack(packId);
  if (!pk) return;
  let m = document.getElementById('pack-modal');
  if (!m) { m = document.createElement('div'); m.id = 'pack-modal'; m.className = 'modal-overlay'; document.body.appendChild(m); }
  m.innerHTML = '<div class="modal">' +
    '<div class="modal-head"><h3>' + esc(packName(pk)) + '</h3><button class="x" onclick="closePackModal()">✕</button></div>' +
    '<div class="stk-grid big">' + pk.stickers.map((s, i) =>
      '<div class="stk-face big" onclick="useSticker(\'' + pk.id + '\',' + i + ')">' +
      (pk.custom ? '<img src="' + s + '">' : esc(s)) + '</div>').join('') + '</div>' +
    '<div class="modal-foot">' +
      (isInstalled(pk.id)
        ? '<button onclick="uninstallPack(\'' + pk.id + '\')">' + t('uninstall') + '</button>' +
          '<span class="spacer"></span><span class="ok">' + t('installed_ok') + '</span>'
        : '<button class="btn-primary" onclick="installPack(\'' + pk.id + '\')">' + t('install') + '</button>') +
    '</div></div>';
  m.classList.add('open');
}

function closePackModal() {
  const m = document.getElementById('pack-modal');
  if (m) m.classList.remove('open');
}

function installPack(packId) {
  if (!getPack(packId)) return;
  if (!isInstalled(packId)) { DB.stickerInstalled = DB.stickerInstalled || []; DB.stickerInstalled.push(packId); saveDB(); }
  closePackModal();
  if (!document.getElementById('sticker-panel').classList.contains('hidden')) renderStickerPanel();
  toast(t('installed_ok'));
}

function uninstallPack(packId) {
  DB.stickerInstalled = (DB.stickerInstalled || []).filter(x => x !== packId);
  saveDB();
  closePackModal();
  if (!document.getElementById('sticker-panel').classList.contains('hidden')) renderStickerPanel();
}

function useSticker(packId, i) {
  if (!isInstalled(packId)) installPack(packId);
  closePackModal();
  sendSticker(packId, i);
}

/* ---------- свои пакеты ---------- */
let newPackStickers = [];

function pickStickerFiles() {
  if ((DB.userPacks || []).length >= STICKER_LIMITS.maxUserPacks) { toast(t('lim_packs')); return; }
  if (totalUserStickers() >= STICKER_LIMITS.maxTotalUser) { toast(t('lim_total')); return; }
  const fi = document.getElementById('sticker-file-input');
  if (fi) fi.click();
}

function onStickerFiles(e) {
  const files = Array.prototype.slice.call(e.target.files || []);
  e.target.value = '';
  const room = Math.min(STICKER_LIMITS.maxPerPack - newPackStickers.length, STICKER_LIMITS.maxTotalUser - totalUserStickers());
  if (room <= 0) { toast(files.length > STICKER_LIMITS.maxPerPack ? t('lim_per_pack') : t('lim_total')); return; }
  let done = 0;
  files.slice(0, room).forEach(f => {
    validateStickerFile(f, ok => {
      if (ok) newPackStickers.push(ok);
      else toast(t('lim_type') + ' / ' + t('lim_size'));
      if (++done === Math.min(files.length, room)) renderPackPreview();
    });
  });
}

function renderPackPreview() {
  const g = document.getElementById('pack-preview');
  if (g) g.innerHTML = newPackStickers.map(s => '<div class="stk-face"><img src="' + s + '"></div>').join('');
}

function validateStickerFile(file, cb) {
  const okTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  if (okTypes.indexOf(file.type) === -1) return cb(null);
  if (file.size > STICKER_LIMITS.maxFileKB * 1024) return cb(null);
  const fr = new FileReader();
  fr.onload = function () {
    const buf = new Uint8Array(fr.result);
    let kind = null;
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) kind = 'image/png';
    else if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) kind = 'image/jpeg';
    else if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) kind = 'image/gif';
    else if (buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57 && buf[9] === 0x45) kind = 'image/webp';
    if (!kind) return cb(null);
    const fr2 = new FileReader();
    fr2.onload = function () {
      const img = new Image();
      img.onload = function () {
        if (img.width < STICKER_LIMITS.minDim || img.height < STICKER_LIMITS.minDim) return cb(null);
        let out;
        const needScale = Math.max(img.width, img.height) > STICKER_LIMITS.maxSide;
        if (needScale || kind !== 'image/gif') {
          const k = needScale ? STICKER_LIMITS.maxSide / Math.max(img.width, img.height) : 1;
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          out = cv.toDataURL(kind === 'image/gif' ? 'image/png' : kind, 0.9);
        } else {
          out = fr2.result;
        }
        if (out && out.length > STICKER_LIMITS.maxFileKB * 1024 * 1.37) return cb(null);
        cb(out);
      };
      img.onerror = function () { cb(null); };
      img.src = fr2.result;
    };
    fr2.readAsDataURL(file);
  };
  fr.readAsArrayBuffer(file);
}

function saveCustomPack() {
  const nameEl = document.getElementById('pack-name');
  const name = (nameEl && nameEl.value.trim()) || 'Мой пакет';
  if (!newPackStickers.length) { toast(t('lim_per_pack')); return; }
  if ((DB.userPacks || []).length >= STICKER_LIMITS.maxUserPacks) { toast(t('lim_packs')); return; }
  DB.userPacks = DB.userPacks || [];
  const id = 'u' + Date.now().toString(36);
  DB.userPacks.push({ id: id, name: name, custom: true, stickers: newPackStickers.slice(0, STICKER_LIMITS.maxPerPack) });
  DB.stickerInstalled = DB.stickerInstalled || [];
  DB.stickerInstalled.push(id);
  newPackStickers = [];
  saveDB();
  toast(t('installed_ok'));
  renderStickerPanel();
}

window.toggleStickerPanel = toggleStickerPanel;
window.openPackPreview = openPackPreview;