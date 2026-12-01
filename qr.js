/* qr.js — QR-вход (демо: детерминированный узор) и подключённые устройства */
'use strict';

function qrPattern(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  let s = h >>> 0;
  const cells = [];
  for (let i = 0; i < 625; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; cells.push((s >>> 16) & 1); }
  const finder = (r, c) => {
    for (let dr = 0; dr < 7; dr++) for (let dc = 0; dc < 7; dc++) {
      const edge = (dr === 0 || dr === 6 || dc === 0 || dc === 6);
      const core = (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
      cells[(r + dr) * 25 + (c + dc)] = edge || core ? 1 : 0;
    }
  };
  finder(0, 0); finder(0, 18); finder(18, 0);
  return cells;
}

function generateQRCode(data) {
  const canvas = document.createElement('canvas');
  canvas.width = 250; canvas.height = 250; canvas.className = 'qr-canvas';
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 250, 250);
  const cells = qrPattern(data);
  ctx.fillStyle = '#222';
  for (let r = 0; r < 25; r++) for (let c = 0; c < 25; c++)
    if (cells[r * 25 + c]) ctx.fillRect(c * 10, r * 10, 9, 9);
  return canvas;
}

let qrTimer = null;
function initQRLogin() {
  const container = document.getElementById('qr-container');
  if (!container) return;
  const data = 'ml-' + (localStorage.getItem('ml_session') || Math.random().toString(36).slice(2)) + '-' + Date.now();
  container.innerHTML = '';
  container.appendChild(generateQRCode(data));
  const lbl = document.getElementById('qr-status');
  if (lbl) lbl.textContent = '';
  clearTimeout(qrTimer);
  qrTimer = setTimeout(() => {
    const l = document.getElementById('qr-status');
    if (l) l.textContent = t('qr_expired');
    container.innerHTML = '';
  }, 120000);
}

function updateDevicesList() {
  const devicesList = document.getElementById('devices-list');
  if (!devicesList) return;
  const db = loadDB();
  const devs = db.devices || [];
  if (!devs.length) { devicesList.innerHTML = '<div class="muted">' + t('devices_hint') + '</div>'; return; }
  devicesList.innerHTML = devs.map(d =>
    '<div class="device-item"><span>' + esc(d.name) + (d.cur ? ' — ' + t('device_now') : '') + '</span>' +
    '<button onclick="terminateDevice(\'' + d.id + '\')">' + t('terminate') + '</button></div>'
  ).join('');
}

function getConnectedDevices() {
  return Promise.resolve((loadDB().devices || []));
}

function terminateDevice(deviceId) {
  if (!confirm(t('terminate_q'))) return;
  const db = loadDB();
  db.devices = (db.devices || []).filter(d => d.id !== deviceId);
  saveDB(db);
  updateDevicesList();
}