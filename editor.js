/* editor.js — редактор фото. edShow(src, onDone) — onDone(dataURL) или onDone(null). Фикс: класс open. */
'use strict';

let edOv = null, edImg = null, edBase = null,
    edRot = 0, edFh = false, edFv = false,
    edBright = 100, edContrast = 100, edSatur = 100, edFilter = 'original',
    edSel = null, edDrag = false, edSx = 0, edSy = 0, edOnDone = null;

function edEnsure() {
  if (edOv) return;
  edOv = document.createElement('div');
  edOv.className = 'modal-overlay'; edOv.id = 'editor-modal';
  edOv.innerHTML =
    '<div class="modal ed-modal">' +
      '<div class="modal-head"><h3>' + t('edit_title') + '</h3><button class="x" onclick="edHide(false)">✕</button></div>' +
      '<div class="ed-canvas-wrap"><canvas id="ed-canvas"></canvas><canvas id="ed-sel"></canvas></div>' +
      '<div class="ed-tools">' +
        '<button onclick="edRotate(-1)" title="' + t('rotate_l') + '">↺</button>' +
        '<button onclick="edRotate(1)" title="' + t('rotate_r') + '">↻</button>' +
        '<button onclick="edFlip(1)" title="' + t('flip_h') + '">⇋</button>' +
        '<button onclick="edFlip(2)" title="' + t('flip_v') + '">⇅</button>' +
        '<button id="ed-crop-btn" onclick="edToggleCrop()">' + t('apply_crop') + '</button>' +
      '</div>' +
      '<div class="ed-sliders">' +
        '<label>' + t('brightness') + ' <input type="range" id="ed-b" min="0" max="200" value="100" oninput="edAdjust()"></label>' +
        '<label>' + t('contrast') + ' <input type="range" id="ed-c" min="0" max="200" value="100" oninput="edAdjust()"></label>' +
        '<label>' + t('saturation') + ' <input type="range" id="ed-s" min="0" max="200" value="100" oninput="edAdjust()"></label>' +
      '</div>' +
      '<div class="ed-filters">' +
        ['f_original', 'f_gray', 'f_sepia', 'f_invert'].map((k, i) =>
          '<button class="ed-fchip' + (i === 0 ? ' active' : '') + '" data-fx="' + ['original', 'grayscale(1)', 'sepia(0.7)', 'invert(1)'][i] + '" onclick="edSetFilter(this)">' + t(k) + '</button>').join('') +
      '</div>' +
      '<div class="modal-foot">' +
        '<button onclick="edReset()">' + t('reset_edits') + '</button>' +
        '<span class="spacer"></span>' +
        '<button onclick="edHide(false)">' + t('cancel') + '</button>' +
        '<button class="btn-primary" onclick="edHide(true)">' + t('done') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(edOv);
  const sel = edOv.querySelector('#ed-sel');
  sel.addEventListener('pointerdown', edSelDown);
  sel.addEventListener('pointermove', edSelMove);
  sel.addEventListener('pointerup', edSelUp);
}

function edShow(src, onDone) {
  edEnsure();
  edOnDone = onDone || null;
  const im = new Image();
  im.onload = function () { edImg = im; edReset(); edOv.classList.add('open'); };
  im.src = src;
}

function edReset() {
  edRot = 0; edFh = false; edFv = false;
  edBright = 100; edContrast = 100; edSatur = 100; edFilter = 'original';
  edSel = null;
  const b = edOv.querySelector('#ed-b'), c = edOv.querySelector('#ed-c'), s = edOv.querySelector('#ed-s');
  if (b) b.value = 100; if (c) c.value = 100; if (s) s.value = 100;
  edOv.querySelectorAll('.ed-fchip').forEach(x => x.classList.toggle('active', x.dataset.fx === 'original'));
  edDraw();
}

function edRotate(d) { edRot = (edRot + d + 360) % 360; edDraw(); }
function edFlip(k) { if (k === 1) edFh = !edFh; else edFv = !edFv; edDraw(); }
function edAdjust() {
  edBright = +edOv.querySelector('#ed-b').value;
  edContrast = +edOv.querySelector('#ed-c').value;
  edSatur = +edOv.querySelector('#ed-s').value;
  edDraw();
}
function edSetFilter(btn) {
  edFilter = btn.dataset.fx;
  edOv.querySelectorAll('.ed-fchip').forEach(x => x.classList.toggle('active', x === btn));
  edDraw();
}

function edRenderBase() {
  const iw = edImg.width, ih = edImg.height;
  const swap = edRot % 180 !== 0;
  const W = swap ? ih : iw, H = swap ? iw : ih;
  const base = document.createElement('canvas');
  base.width = W; base.height = H;
  const bx = base.getContext('2d');
  bx.filter = 'brightness(' + (edBright / 100) + ') contrast(' + (edContrast / 100) + ') saturate(' + (edSatur / 100) + ') ' + (edFilter === 'original' ? '' : edFilter);
  bx.translate(W / 2, H / 2);
  bx.rotate(edRot * Math.PI / 180);
  if (edFh) bx.scale(-1, 1);
  if (edFv) bx.scale(1, -1);
  bx.drawImage(edImg, -iw / 2, -ih / 2);
  bx.filter = 'none';
  return base;
}

function edDraw() {
  const cv = edOv.querySelector('#ed-canvas'), selC = edOv.querySelector('#ed-sel');
  edBase = edRenderBase();
  const maxW = Math.min(window.innerWidth * 0.85, 640);
  const maxH = window.innerHeight * 0.55;
  const k = Math.min(maxW / edBase.width, maxH / edBase.height, 1);
  cv.width = Math.round(edBase.width * k); cv.height = Math.round(edBase.height * k);
  cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
  cv.getContext('2d').drawImage(edBase, 0, 0, cv.width, cv.height);
  selC.width = cv.width; selC.height = cv.height;
  selC.style.width = cv.width + 'px'; selC.style.height = cv.height + 'px';
  const sctx = selC.getContext('2d');
  sctx.clearRect(0, 0, selC.width, selC.height);
  if (edSel) {
    const { x, y, w, h } = edSel;
    sctx.fillStyle = 'rgba(0,0,0,0.35)';
    sctx.fillRect(0, 0, selC.width, y);
    sctx.fillRect(0, y + h, selC.width, selC.height - y - h);
    sctx.fillRect(0, y, x, h);
    sctx.fillRect(x + w, y, selC.width - x - w, h);
    sctx.strokeStyle = '#4cc2ff'; sctx.lineWidth = 2;
    sctx.strokeRect(x, y, w, h);
  }
}

function edToggleCrop() {
  if (edSel) {
    const k = edBase.width / edOv.querySelector('#ed-canvas').width;
    const r = { x: edSel.x * k, y: edSel.y * k, w: edSel.w * k, h: edSel.h * k };
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(r.w)); out.height = Math.max(1, Math.round(r.h));
    out.getContext('2d').drawImage(edBase, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
    edImg = out; edRot = 0; edFh = false; edFv = false; edSel = null;
    edOv.querySelector('#ed-crop-btn').textContent = t('apply_crop');
    edDraw();
  } else {
    edSel = { x: 10, y: 10, w: 60, h: 60 };
    edOv.querySelector('#ed-crop-btn').textContent = '✓';
    edDraw();
  }
}

function edSelPos(e) {
  const r = e.target.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function edSelDown(e) { if (!edSel) return; edDrag = true; const p = edSelPos(e); edSx = p.x; edSy = p.y; }
function edSelMove(e) {
  if (!edDrag) return;
  const p = edSelPos(e);
  edSel = { x: Math.min(edSx, p.x), y: Math.min(edSy, p.y), w: Math.abs(p.x - edSx), h: Math.abs(p.y - edSy) };
  if (edSel.w < 8 || edSel.h < 8) { toast('ed_crop_small' in TRANSLATIONS.ru ? t('ed_crop_small') : 'Выделение слишком маленькое'); }
  edDraw();
}
function edSelUp() { edDrag = false; }

function edHide(apply) {
  edOv.classList.remove('open');
  let out = null;
  if (apply && edBase) {
    try { out = edBase.toDataURL('image/jpeg', 0.9); } catch (e) { out = null; }
  }
  if (edOnDone) edOnDone(out);
}

window.edShow = edShow; window.edHide = edHide;