/* app.js — Mainland: чат, запись «как в Telegram», стикеры, дропзона, профиль.
   Страница chat.html. Зависимости: i18n.js → stickers.js → editor.js → app.js */
'use strict';

/* ---------- БД ---------- */
const DBK = 'ml_db', SESSK = 'ml_session';
function loadDB() { try { return JSON.parse(localStorage.getItem(DBK)) || {}; } catch (e) { return {}; } }
function saveDB() { try { localStorage.setItem(DBK, JSON.stringify(DB)); } catch (e) {} }
let DB = loadDB();
const SESS = localStorage.getItem(SESSK) || '';
function ME() { return DB.users && DB.users[SESS]; }
if (!SESS || !ME()) { try { location.replace('auth.html'); } catch (e) {} }

const isDesktop = () => window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

/* ---------- утилиты ---------- */
function esc(s) { return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function fmtDur(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
function fmtTime(ts) { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
let toastT = null;
function toast(txt) {
  const el = document.getElementById('toast');
  el.textContent = txt; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2500);
}
function beep() {
  try {
    beep.ctx = beep.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = beep.ctx.createOscillator(), g = beep.ctx.createGain();
    o.frequency.value = 880; g.gain.value = 0.04;
    o.connect(g); g.connect(beep.ctx.destination);
    o.start(); o.stop(beep.ctx.currentTime + 0.12);
  } catch (e) {}
}

/* ---------- чаты ---------- */
const CHATS = [
  { id: 'notes', type: 'notes' },
  { id: 'bot', type: 'bot' },
  { id: 'friend', type: 'dm' }
];
function chatTitle(id) {
  const c = CHATS.find(x => x.id === id);
  if (!c) return id;
  if (c.type === 'notes') return t('notes_chat');
  if (c.type === 'bot') return t('bot_chat');
  return t('friend_chat');
}
function chatIcon(id) {
  const c = CHATS.find(x => x.id === id);
  if (!c) return '👤';
  return { notes: '📝', bot: '🤖', dm: '🧑' }[c.type] || '👤';
}
function ensureChats() {
  DB.chats = DB.chats || {};
  CHATS.forEach(c => { DB.chats[c.id] = DB.chats[c.id] || { messages: [] }; });
  DB.mute = DB.mute || []; DB.pinned = DB.pinned || [];
  if (!DB.users[SESS].color) DB.users[SESS].color = '#65aadd';
  if (!DB.users[SESS].packs) DB.users[SESS].packs = [];
}
function msg(chatId, m) {
  const mm = Object.assign({ id: uid(), ts: Date.now(), from: SESS }, m);
  DB.chats[chatId].messages.push(mm);
  saveDB();
  return mm;
}

/* ---------- список чатов ---------- */
let curChat = null;
function lastPreview(m) {
  switch (m.type) {
    case 'text': return esc(m.text);
    case 'image': return t('sent_img');
    case 'voice': return '🎤 ' + t('voice');
    case 'video': return '🎥 ' + t('video');
    case 'poll': return '📊 ' + (m.q || '');
    case 'sticker': return '🙂 ' + t('sticker_one');
    case 'file': return '📄 ' + esc(m.name || 'file');
    default: return '';
  }
}
function renderChatList() {
  const q = (document.getElementById('chat-search').value || '').toLowerCase();
  const list = document.getElementById('chat-list');
  list.innerHTML = '';
  const items = CHATS.slice().sort((a, b) =>
    (DB.pinned.indexOf(b.id) !== -1 ? 1 : 0) - (DB.pinned.indexOf(a.id) !== -1 ? 1 : 0));
  items.forEach(c => {
    const title = chatTitle(c.id);
    if (q && title.toLowerCase().indexOf(q) === -1) return;
    const ch = DB.chats[c.id];
    const last = ch.messages[ch.messages.length - 1];
    const li = document.createElement('div');
    li.className = 'chat-item' + (curChat === c.id ? ' active' : '');
    li.innerHTML =
      '<div class="ci-ava">' + chatIcon(c.id) + '</div>' +
      '<div class="ci-body"><div class="ci-top"><span>' + esc(title) + '</span>' +
      '<span class="ci-time">' + (last ? fmtTime(last.ts) : '') + '</span></div>' +
      '<div class="ci-last">' + (last ? lastPreview(last) : '') + '</div></div>' +
      (DB.mute.indexOf(c.id) !== -1 ? '<span class="ci-flag">🔇</span>' : '') +
      (DB.pinned.indexOf(c.id) !== -1 ? '<span class="ci-flag">📌</span>' : '');
    li.onclick = () => openChat(c.id);
    li.oncontextmenu = e => { e.preventDefault(); chatMenu(c.id, e.clientX, e.clientY); };
    list.appendChild(li);
  });
}
function chatMenu(chatId, x, y) {
  let m = document.getElementById('ctx-menu');
  if (!m) { m = document.createElement('div'); m.id = 'ctx-menu'; m.className = 'ctx-menu'; document.body.appendChild(m); }
  const muted = DB.mute.indexOf(chatId) !== -1, pinned = DB.pinned.indexOf(chatId) !== -1;
  m.innerHTML =
    '<div onclick="toggleMute(\'' + chatId + '\')">' + (muted ? t('unmute_chat') : t('mute_chat')) + '</div>' +
    '<div onclick="togglePin(\'' + chatId + '\')">' + (pinned ? t('unpin_chat') : t('pin_chat')) + '</div>';
  m.classList.remove('hidden');
  m.style.left = Math.min(x, window.innerWidth - 220) + 'px';
  m.style.top = y + 'px';
}
document.addEventListener('click', () => { const m = document.getElementById('ctx-menu'); if (m) m.classList.add('hidden'); });
function toggleMute(id) {
  const i = DB.mute.indexOf(id);
  if (i === -1) DB.mute.push(id); else DB.mute.splice(i, 1);
  saveDB(); renderChatList();
}
function togglePin(id) {
  const i = DB.pinned.indexOf(id);
  if (i === -1) DB.pinned.push(id); else DB.pinned.splice(i, 1);
  saveDB(); renderChatList();
}

/* ---------- сообщения ---------- */
function openChat(id) {
  curChat = id;
  if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('app').classList.add('chat-open');
  document.getElementById('cw-title').textContent = chatTitle(id);
  document.getElementById('sticker-panel').classList.add('hidden');
  renderMessages();
}
function renderMessages() {
  const wrap = document.getElementById('messages');
  const arr = DB.chats[curChat].messages;
  wrap.innerHTML = arr.length ? '' : '<div class="muted center">' + t('empty_chat') + '</div>';
  arr.forEach(m => wrap.appendChild(bubble(m)));
  wrap.scrollTop = wrap.scrollHeight;
}
function bubble(m) {
  const d = document.createElement('div');
  d.className = 'msg ' + (m.from === SESS ? 'out' : 'in');
  let inner = '';
  switch (m.type) {
    case 'text': inner = '<div class="txt">' + esc(m.text) + '</div>'; break;
    case 'image': inner = '<img class="msg-img" src="' + m.data + '" alt="photo" onclick="openLightbox(\'' + m.id + '\')">'; break;
    case 'voice': inner = voiceHTML(m); break;
    case 'video': inner = videoHTML(m); break;
    case 'poll': inner = pollHTML(m); break;
    case 'sticker': inner = stickerHTML(m); break;
    case 'file': inner = fileHTML(m); break;
  }
  d.innerHTML = inner + '<div class="meta">' + fmtTime(m.ts) + (m.expireAt ? ' ⏳' : '') + '</div>';
  return d;
}
/* Т-кнопка появляется ТОЛЬКО вместе с отправленным сообщением */
function voiceHTML(m) {
  return '<div class="voice"><span class="v-ic">🎤</span><span class="v-dur">' + fmtDur(m.dur) + '</span>' +
    '<button class="tr-btn" onclick="toggleTranscript(\'' + m.id + '\')">' + t('transcript_btn') + '</button></div>' +
    '<div class="tr-box hidden" id="tr-' + m.id + '"><b>' + t('transcript_title') + ':</b> ' + esc(m.transcript || t('no_transcript')) + '</div>';
}
function videoHTML(m) {
  return '<div class="video-wrap"><video class="vid-circle" src="' + m.data + '" loop autoplay muted playsinline></video>' +
    '<button class="tr-btn" onclick="toggleTranscript(\'' + m.id + '\')">' + t('transcript_btn') + '</button></div>' +
    '<div class="tr-box hidden" id="tr-' + m.id + '"><b>' + t('transcript_title') + ':</b> ' + esc(m.transcript || t('no_transcript')) + '</div>';
}
function fileHTML(m) {
  return '<div class="file-msg"><span>📄</span><div><b>' + esc(m.name) + '</b><br><span class="muted">' +
    Math.round(m.size / 1024) + ' КБ</span></div></div>' +
    (m.data ? '<a class="dl" href="' + m.data + '" download="' + esc(m.name) + '">⬇ ' + esc(m.name) + '</a>' : '');
}
function stickerHTML(m) {
  const pk = getPack(m.pack);
  const s = pk && pk.stickers[m.i];
  if (!s) return '<div class="txt">🙂</div>';
  if (pk.custom) return '<img class="stk-img" src="' + s + '" alt="sticker" onclick="stickerTap(\'' + m.pack + '\')">';
  return '<div class="stk" onclick="stickerTap(\'' + m.pack + '\')">' + s + '</div>';
}
function stickerTap(packId) { openPackPreview(packId); }
function appSendSticker(packId, i) { deliver({ type: 'sticker', pack: packId, i: i }); }
function toggleTranscript(id) {
  const box = document.getElementById('tr-' + id);
  if (box) box.classList.toggle('hidden');
}

/* ---------- отправка ---------- */
let pendingTtl = 0;
function deliver(m) {
  if (pendingTtl) m.expireAt = Date.now() + pendingTtl;
  msg(curChat, m);
  pendingTtl = 0; updateTtlChip();
  renderMessages(); renderChatList();
  botMaybeReply(m);
}
function sendText() {
  const inp = document.getElementById('msg-input');
  if (!inp.value.trim()) return;
  deliver({ type: 'text', text: inp.value.trim() });
  inp.value = '';
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && document.activeElement === document.getElementById('msg-input')) {
    e.preventDefault(); sendText();
  }
});

/* ---------- файлы: кнопка, drag&drop, Ctrl+V ---------- */
function onPickFiles(inp) { sendFiles(inp.files); inp.value = ''; }
function sendFiles(files) {
  Array.prototype.slice.call(files).forEach(f => {
    if (f.size > 5 * 1024 * 1024) { toast(t('file_big')); return; }
    const fr = new FileReader();
    fr.onload = () => {
      if (f.type.indexOf('image/') === 0) deliver({ type: 'image', data: fr.result });
      else deliver({ type: 'file', name: f.name, size: f.size, mime: f.type, data: f.size < 512 * 1024 ? fr.result : null });
    };
    fr.readAsDataURL(f);
  });
}
function hasFiles(e) {
  return e.dataTransfer && Array.prototype.slice.call(e.dataTransfer.types || []).indexOf('Files') !== -1;
}
function initDropzone() {
  const dz = document.getElementById('dropzone');
  window.addEventListener('dragover', e => { e.preventDefault(); if (hasFiles(e)) dz.classList.add('show'); });
  window.addEventListener('dragleave', e => { if (!e.relatedTarget) dz.classList.remove('show'); });
  window.addEventListener('drop', e => {
    e.preventDefault(); dz.classList.remove('show');
    if (e.dataTransfer && e.dataTransfer.files.length && curChat) sendFiles(e.dataTransfer.files);
  });
  document.addEventListener('paste', e => {
    const fs = (e.clipboardData && e.clipboardData.files) || [];
    if (fs.length && curChat) { e.preventDefault(); sendFiles(fs); }
  });
}

/* ---------- запись (зажал → запись, отпустил → отправилось) ---------- */
const rec = { active: false, paused: false, swipe: false, mr: null, stream: null, chunks: [],
  startTs: 0, pausedMs: 0, pauseTs: 0, timer: null, kind: null, transcript: '', recog: null, manualStop: false, sendFlag: false };

function bindHolds() {
  bindHold(document.getElementById('btn-voice'), 'voice');
  bindHold(document.getElementById('btn-video'), 'video');
}
function bindHold(btn, kind) {
  if (!btn) return;
  btn.addEventListener('pointerdown', e => {
    if (rec.active) return;
    try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    rec.startX = e.clientX;
    startRec(kind);
  });
  btn.addEventListener('pointermove', e => {
    if (!rec.active || rec.swipe) return;
    if (e.clientX - rec.startX < -60) { rec.swipe = true; document.getElementById('rec-hint').textContent = t('rec_cancel'); }
  });
  const end = () => {
    if (!rec.active) return;
    if (rec.swipe) { cancelRec(); return; }
    if (rec.paused) return; /* на паузе отпускание не отправляет */
    stopRec(true);
  };
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
}
function startRec(kind) {
  navigator.mediaDevices.getUserMedia(kind === 'voice' ? { audio: true } : { audio: true, video: { facingMode: 'user' } })
    .then(stream => {
      rec.stream = stream; rec.kind = kind;
      rec.active = true; rec.paused = false; rec.swipe = false;
      rec.chunks = []; rec.startTs = Date.now(); rec.pausedMs = 0;
      rec.transcript = ''; rec.sendFlag = false; rec.manualStop = false;
      rec.mr = new MediaRecorder(stream);
      rec.mr.ondataavailable = e => { if (e.data.size) rec.chunks.push(e.data); };
      rec.mr.onstop = finishRec;
      rec.mr.start();
      const ov = document.getElementById('rec-overlay');
      ov.classList.remove('hidden');
      document.getElementById('rec-hint').textContent = t('rec_swipe');
      document.getElementById('rec-pause').textContent = '⏸';
      document.getElementById('rec-paused-lbl').classList.add('hidden');
      document.getElementById('rec-send').classList.add('hidden');
      rec.timer = setInterval(tickRec, 200);
      startRecognition();
    })
    .catch(() => toast(t('rec_denied')));
}
function tickRec() {
  if (rec.paused) return;
  const el = document.getElementById('rec-timer');
  if (el) el.textContent = fmtDur((Date.now() - rec.startTs - rec.pausedMs) / 1000);
}
function toggleRecPause() {
  if (!rec.active) return;
  const lbl = document.getElementById('rec-paused-lbl'), pb = document.getElementById('rec-pause'), sb = document.getElementById('rec-send');
  if (!rec.paused) {
    rec.paused = true; rec.pauseTs = Date.now();
    if (rec.mr && rec.mr.state === 'recording') rec.mr.pause();
    stopRecognition();
    pb.textContent = '▶'; lbl.classList.remove('hidden'); sb.classList.remove('hidden');
  } else {
    rec.pausedMs += Date.now() - rec.pauseTs; rec.paused = false;
    if (rec.mr && rec.mr.state === 'paused') rec.mr.resume();
    startRecognition();
    pb.textContent = '⏸'; lbl.classList.add('hidden'); sb.classList.add('hidden');
  }
}
function sendRecNow() { stopRec(true); }
function stopRec(send) {
  if (!rec.active) return;
  rec.sendFlag = !!send;
  clearInterval(rec.timer);
  stopRecognition();
  try { if (rec.mr.state === 'paused') rec.mr.resume(); rec.mr.stop(); }
  catch (e) { finishRec(); }
}
function cancelRec() { rec.swipe = true; stopRec(false); }
function finishRec() {
  rec.active = false;
  if (rec.stream) rec.stream.getTracks().forEach(tr => tr.stop());
  document.getElementById('rec-overlay').classList.add('hidden');
  if (!rec.sendFlag || rec.swipe) { rec.chunks = []; return; }
  const blob = new Blob(rec.chunks, { type: rec.kind === 'voice' ? 'audio/webm' : 'video/webm' });
  rec.chunks = [];
  if (blob.size < 1000) return;
  const fr = new FileReader();
  fr.onload = () => {
    msg(curChat, {
      type: rec.kind === 'voice' ? 'voice' : 'video',
      data: fr.result,
      dur: (Date.now() - rec.startTs - rec.pausedMs) / 1000,
      transcript: (rec.transcript || '').trim()
    });
    renderMessages(); renderChatList();
  };
  fr.readAsDataURL(blob);
}
function startRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  try {
    const r = new SR();
    r.lang = currentLang === 'en' ? 'en-US' : 'ru-RU';
    r.continuous = true; r.interimResults = true;
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) rec.transcript += ' ' + e.results[i][0].transcript;
    };
    r.onend = () => { if (rec.active && !rec.paused && !rec.manualStop) { try { r.start(); } catch (err) {} } };
    rec.recog = r; rec.manualStop = false;
    r.start();
  } catch (e) {}
}
function stopRecognition() { rec.manualStop = true; try { if (rec.recog) rec.recog.stop(); } catch (e) {} }

/* ---------- таймер самоуничтожения (long-press «Отправить») ---------- */
let ttlPress = null, ttlOpen = false;
function bindSendHold() {
  const btn = document.getElementById('btn-send');
  btn.addEventListener('pointerdown', () => {
    ttlPress = setTimeout(() => { ttlOpen = true; showTtlMenu(); }, 500);
  });
  btn.addEventListener('pointerup', () => {
    clearTimeout(ttlPress);
    if (ttlOpen) { ttlOpen = false; return; }
    sendText();
  });
  btn.addEventListener('pointerleave', () => clearTimeout(ttlPress));
}
function showTtlMenu() {
  document.getElementById('ttl-menu').classList.remove('hidden');
}
function setTtl(sec) {
  pendingTtl = sec;
  document.getElementById('ttl-menu').classList.add('hidden');
  updateTtlChip();
}
function updateTtlChip() {
  const chip = document.getElementById('ttl-chip');
  const names = { 0: t('ttl_none'), 20: t('ttl_20s'), 60: t('ttl_1m'), 300: t('ttl_5m'), 3600: t('ttl_1h'), 86400: t('ttl_1d') };
  chip.textContent = '⏳ ' + (names[pendingTtl] || t('ttl_none'));
  chip.classList.toggle('hidden', !pendingTtl);
}
function sweepExpired() {
  let changed = false;
  CHATS.forEach(c => {
    const arr = DB.chats[c.id].messages;
    for (let i = arr.length - 1; i >= 0; i--)
      if (arr[i].expireAt && arr[i].expireAt <= Date.now()) { arr.splice(i, 1); changed = true; }
  });
  if (changed) { saveDB(); renderMessages(); renderChatList(); }
}
setInterval(sweepExpired, 1000);

/* ---------- опросы ---------- */
function openPollModal() {
  const m = document.getElementById('poll-modal');
  m.classList.add('open');
  if (!m.dataset.built) {
    m.dataset.built = '1';
    addPollOption();
  }
}
function closePollModal() { document.getElementById('poll-modal').classList.remove('open'); }
function addPollOption() {
  const box = document.getElementById('poll-opts');
  const row = document.createElement('input');
  row.className = 'poll-opt';
  row.placeholder = t('poll_o') + ' ' + (box.children.length + 1);
  box.appendChild(row);
}
function createPoll() {
  const q = document.getElementById('poll-q').value.trim();
  const opts = Array.prototype.slice.call(document.querySelectorAll('#poll-opts .poll-opt'))
    .map(i => i.value.trim()).filter(Boolean);
  if (!q || opts.length < 2) return;
  deliver({ type: 'poll', q: q, opts: opts.map(o => ({ text: o, votes: [] })) });
  closePollModal();
}
function pollHTML(m) {
  const total = m.opts.reduce((n, o) => n + o.votes.length, 0);
  return '<div class="poll"><b>' + esc(m.q) + '</b><div class="poll-rows">' +
    m.opts.map((o, i) => {
      const pct = total ? Math.round(o.votes.length * 100 / total) : 0;
      const voted = o.votes.indexOf(SESS) !== -1;
      return '<div class="poll-row' + (voted ? ' voted' : '') + '" onclick="votePoll(\'' + m.id + '\',' + i + ')">' +
        '<span>' + esc(o.text) + '</span><span>' + pct + '% · ' + o.votes.length + ' ' + t('votes') + '</span></div>';
    }).join('') + '</div></div>';
}
function votePoll(mid, idx) {
  const m = DB.chats[curChat].messages.find(x => x.id === mid);
  if (!m) return;
  m.opts.forEach((o, i) => {
    const at = o.votes.indexOf(SESS);
    if (at !== -1) o.votes.splice(at, 1);
    if (i === idx) o.votes.push(SESS);
  });
  saveDB(); renderMessages();
}

/* ---------- лайтбокс ---------- */
let lbList = [], lbIdx = 0;
function openLightbox(mid) {
  lbList = DB.chats[curChat].messages.filter(m => m.type === 'image');
  lbIdx = Math.max(0, lbList.findIndex(m => m.id === mid));
  const lb = document.getElementById('lightbox');
  lb.classList.add('open');
  lbShow();
}
function lbShow() {
  const img = document.getElementById('lb-img');
  img.src = lbList[lbIdx].data;
}
function lbPrev() { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; lbShow(); }
function lbNext() { lbIdx = (lbIdx + 1) % lbList.length; lbShow(); }
function lbEdit() {
  editor.edShow(lbList[lbIdx].data, out => {
    if (out) { lbList[lbIdx].data = out; saveDB(); renderMessages(); toast(t('img_edited')); }
  });
}
function closeLightbox() { document.getElementById('lightbox').classList.remove('open'); }
function bindLightbox() {
  let x0 = null;
  const lb = document.getElementById('lightbox');
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (dx < -50) lbNext(); else if (dx > 50) lbPrev();
    x0 = null;
  });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') lbPrev();
    else if (e.key === 'ArrowRight') lbNext();
    else if (e.key === 'Escape') closeLightbox();
  });
}

/* ---------- уведомления ---------- */
function notifyIncoming(chatId, body) {
  if (DB.mute.indexOf(chatId) !== -1) return;
  beep();
  toast('💬 ' + chatTitle(chatId));
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification('Mainland — ' + chatTitle(chatId), { body: body }); } catch (e) {}
  }
}
function requestNotifPermission() {
  if ('Notification' in window && Notification.permission === 'default')
    try { Notification.requestPermission(); } catch (e) {}
}

/* ---------- эхо-бот ---------- */
function botMaybeReply(m) {
  if (curChat !== 'bot') return;
  setTimeout(() => {
    const rep = t('bot_replies');
    const r = rep[Math.floor(Math.random() * rep.length)];
    msg('bot', { type: 'text', text: r, from: 'bot' });
    if (curChat === 'bot') renderMessages();
    renderChatList();
    notifyIncoming('bot', r);
  }, 900);
}

/* ---------- профиль: ⋯-меню на ПК, прямой «Выйти» на телефоне ---------- */
function showProfile() {
  const me = ME();
  document.getElementById('pf-ava').textContent = (me.name || '?').slice(0, 1).toUpperCase();
  document.getElementById('pf-ava').style.background = me.color;
  document.getElementById('pf-name').textContent = me.name;
  document.getElementById('pf-phone').textContent = me.phone;
  document.getElementById('pf-more').classList.toggle('hidden', !isDesktop());
  document.getElementById('pf-logout-direct').classList.toggle('hidden', isDesktop());
  document.getElementById('profile-modal').classList.add('open');
}
function closeProfile() { document.getElementById('profile-modal').classList.remove('open'); }
function toggleMoreMenu(e) {
  e.stopPropagation();
  document.getElementById('more-menu').classList.toggle('hidden');
}
function doLogout() {
  if (!confirm(t('logout_q'))) return;
  DB.me = null; saveDB();
  localStorage.removeItem(SESSK);
  try { location.replace('auth.html'); } catch (e) { location.href = 'auth.html'; }
}
document.addEventListener('click', e => {
  const mm = document.getElementById('more-menu');
  if (mm && !mm.classList.contains('hidden') && !mm.contains(e.target)) mm.classList.add('hidden');
});
function closeChatWindow() { document.getElementById('app').classList.remove('chat-open'); }

/* ---------- устройства ---------- */
function deviceName() {
  const ua = navigator.userAgent;
  const kind = isDesktop() ? 'ПК' : 'Телефон';
  const m = /Edg|OPR|Chrome|Firefox|Safari/.exec(ua);
  return kind + ' · ' + (m ? m[0] : 'Browser');
}
function registerDevice() {
  DB.devices = DB.devices || [];
  let d = localStorage.getItem('ml_device');
  if (!d) { d = uid(); localStorage.setItem('ml_device', d); }
  const ex = DB.devices.find(x => x.id === d);
  if (ex) ex.added = Date.now();
  else DB.devices.push({ id: d, name: deviceName(), added: Date.now(), cur: true });
  saveDB();
}
function showDevices() {
  closeProfile();
  const list = document.getElementById('devices-list');
  const devs = DB.devices || [];
  list.innerHTML = devs.length ? devs.map(d =>
    '<div class="device-item"><span>' + esc(d.name) + (d.cur ? ' — ' + t('device_now') : '') + '</span>' +
    '<button onclick="terminateDevice(\'' + d.id + '\')">' + t('terminate') + '</button></div>').join('')
    : '<div class="muted">' + t('devices_hint') + '</div>';
  document.getElementById('devices-modal').classList.add('open');
}
function closeDevices() { document.getElementById('devices-modal').classList.remove('open'); }
function terminateDevice(id) {
  if (!confirm(t('terminate_q'))) return;
  DB.devices = DB.devices.filter(d => d.id !== id);
  saveDB(); showDevices();
}

/* ---------- инициализация ---------- */
function initApp() {
  ensureChats();
  ensureStickerState();
  if (DB.language && TRANSLATIONS[DB.language]) { currentLang = DB.language; }
  applyLanguage();
  renderChatList();
  openChat('notes');
  registerDevice();
  initDropzone();
  bindHolds();
  bindSendHold();
  bindLightbox();
  requestNotifPermission();
  if (!DB.welcomed) { DB.welcomed = true; saveDB(); toast(t('welcome')); }
}
document.addEventListener('DOMContentLoaded', initApp);