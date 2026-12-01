/* ============================================================
   РЕДАКТОР ИЗОБРАЖЕНИЙ — встроен в лайтбокс (кнопка ✏️)
   Поворот, отражение, обрезка выделением, яркость/контраст/
   насыщенность, фильтры. «Готово» вживляет результат обратно
   в сообщение (с учётом шифрования чата).
   ============================================================ */
let edState = null;

function openEditor(){
  const imgEl = document.querySelector('#lb-media-wrap img');
  if (!imgEl || !imgEl.src) return;
  const img = new Image();
  img.onload = () => edShow(img);
  img.src = imgEl.src;
}

function edShow(img){
  closeEditor();
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'ed-modal';
  ov.onclick = e => { if (e.target === ov) closeEditor(); };
  ov.innerHTML = `
    <div class="modal ed-modal">
      <h3>${esc(t('ed_title'))}</h3>
      <div class="ed-canvas-wrap" id="ed-wrap">
        <canvas id="ed-canvas"></canvas>
        <div class="ed-sel" id="ed-sel"></div>
      </div>
      <div class="ed-tools">
        <button onclick="edRotate(-90)" title="${esc(t('ed_rotate_l'))}">↺</button>
        <button onclick="edRotate(90)" title="${esc(t('ed_rotate_r'))}">↻</button>
        <button onclick="edFlipH()" title="${esc(t('ed_flip'))}">⇋</button>
        <button onclick="edFlipV()" title="${esc(t('ed_flip_v'))}">⇅</button>
        <button id="ed-crop-btn" onclick="edToggleCrop()" title="${esc(t('ed_crop'))}">⬚</button>
        <button onclick="edReset()" title="${esc(t('ed_reset'))}">⟲</button>
      </div>
      <div id="ed-crop-bar" style="display:none;">
        <span class="set-note">${esc(t('ed_crop_hint'))}</span>
        <button onclick="edApplyCrop()">${esc(t('ed_apply'))}</button>
        <button class="modal-close" onclick="edToggleCrop()">${esc(t('cancel'))}</button>
      </div>
      <div class="ed-sliders">
        <label>${esc(t('ed_brightness'))} <input type="range" id="ed-br" min="50" max="150" value="100" oninput="edDraw()"></label>
        <label>${esc(t('ed_contrast'))} <input type="range" id="ed-co" min="50" max="150" value="100" oninput="edDraw()"></label>
        <label>${esc(t('ed_saturation'))} <input type="range" id="ed-sa" min="0" max="200" value="100" oninput="edDraw()"></label>
      </div>
      <div class="ed-filters" id="ed-filters">
        <button class="active" data-f="" onclick="edSetFilter(this)">${esc(t('ed_original'))}</button>
        <button data-f="grayscale(1)" onclick="edSetFilter(this)">${esc(t('ed_bw'))}</button>
        <button data-f="sepia(0.8)" onclick="edSetFilter(this)">${esc(t('ed_sepia'))}</button>
        <button data-f="invert(1)" onclick="edSetFilter(this)">${esc(t('ed_invert'))}</button>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">
        <button class="modal-close" onclick="closeEditor()">${esc(t('cancel'))}</button>
        <button onclick="edDone()">${esc(t('ed_done'))}</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('open')); /* фикс: без .open оверлей не отображается */
  edState = { img, rot:0, flipH:false, flipV:false, cropMode:false, sel:null, drag:null, filter:'' };
  document.addEventListener('keydown', edEscHandler);
  requestAnimationFrame(() => edLayout());
}

function edEscHandler(e){
  if (e.key === 'Escape' && $('ed-modal')) closeEditor();
}

function edLayout(){
  if (!edState) return;
  const wrap = $('ed-wrap');
  if (!wrap) return;
  edState.maxW = Math.max(200, Math.min(wrap.clientWidth - 4, 560));
  edState.maxH = Math.max(160, Math.min(window.innerHeight * 0.42, 460));
  edDraw();
}

function edFilterStr(){
  const st = edState;
  const br = +($('ed-br').value || 100);
  const co = +($('ed-co').value || 100);
  const sa = +($('ed-sa').value || 100);
  return ('brightness(' + br + '%) contrast(' + co + '%) saturate(' + sa + '%) ' + st.filter).trim();
}

function edDraw(){
  const st = edState; if (!st) return;
  const c = $('ed-canvas'); if (!c) return;
  const ctx = c.getContext('2d');
  const swap = (st.rot % 180 !== 0);
  const natW = swap ? st.img.height : st.img.width;
  const natH = swap ? st.img.width : st.img.height;
  const s = Math.min((st.maxW || 560) / natW, (st.maxH || 460) / natH, 1);
  c.width = Math.max(1, Math.round(natW * s));
  c.height = Math.max(1, Math.round(natH * s));
  c.style.width = c.width + 'px';
  c.style.height = c.height + 'px';
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(st.rot * Math.PI / 180);
  ctx.scale((st.flipH ? -1 : 1) * s, (st.flipV ? -1 : 1) * s);
  try { ctx.filter = edFilterStr(); } catch(e) {}
  ctx.drawImage(st.img, -st.img.width / 2, -st.img.height / 2);
  ctx.restore();
  try { ctx.filter = 'none'; } catch(e) {}
  // при трансформациях выделение обрезки сбрасываем
  if (edState.sel) { edState.sel = null; const el = $('ed-sel'); if (el) el.style.display = 'none'; }
}

function edRotate(a){ if(!edState) return; edState.rot = (edState.rot + a + 360) % 360; edDraw(); }
function edFlipH(){ if(!edState) return; edState.flipH = !edState.flipH; edDraw(); }
function edFlipV(){ if(!edState) return; edState.flipV = !edState.flipV; edDraw(); }

function edSetFilter(btn){
  if(!edState) return;
  edState.filter = btn.getAttribute('data-f') || '';
  const wrap = $('ed-filters');
  Array.from(wrap.children).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  edDraw();
}

function edReset(){
  if(!edState) return;
  edState.rot = 0; edState.flipH = false; edState.flipV = false; edState.filter = '';
  $('ed-br').value = 100; $('ed-co').value = 100; $('ed-sa').value = 100;
  const wrap = $('ed-filters');
  Array.from(wrap.children).forEach((b, i) => b.classList.toggle('active', i === 0));
  edDraw();
}

function edToggleCrop(){
  if(!edState) return;
  edState.cropMode = !edState.cropMode;
  const bar = $('ed-crop-bar');
  if (bar) bar.style.display = edState.cropMode ? 'flex' : 'none';
  const cb = $('ed-crop-btn');
  if (cb) cb.classList.toggle('active', edState.cropMode);
  const c = $('ed-canvas');
  if (c) c.style.touchAction = edState.cropMode ? 'none' : 'auto';
  if (!edState.cropMode) { edState.sel = null; const el = $('ed-sel'); if (el) el.style.display = 'none'; }
}

(function edBindCropEvents(){
  document.addEventListener('pointerdown', e => {
    if (!edState || !edState.cropMode) return;
    const c = $('ed-canvas'); if (!c) return;
    const r = c.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    edState.drag = { x0: e.clientX - r.left, y0: e.clientY - r.top };
  });
  document.addEventListener('pointermove', e => {
    if (!edState || !edState.drag) return;
    const c = $('ed-canvas'); if (!c) return;
    const r = c.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
    const y = Math.min(Math.max(e.clientY - r.top, 0), r.height);
    const sel = {
      x: Math.min(edState.drag.x0, x), y: Math.min(edState.drag.y0, y),
      w: Math.abs(x - edState.drag.x0), h: Math.abs(y - edState.drag.y0)
    };
    edState.sel = sel;
    const el = $('ed-sel');
    if (el) {
      el.style.display = 'block';
      el.style.left = sel.x + 'px'; el.style.top = sel.y + 'px';
      el.style.width = sel.w + 'px'; el.style.height = sel.h + 'px';
    }
  });
  document.addEventListener('pointerup', () => { if (edState) edState.drag = null; });
})();

function edApplyCrop(){
  if (!edState) return;
  const c = $('ed-canvas');
  const sel = edState.sel;
  if (!sel || sel.w < 8 || sel.h < 8) { alert(t('ed_crop_small')); return; }
  const tmp = document.createElement('canvas');
  tmp.width = Math.max(1, Math.round(sel.w)); tmp.height = Math.max(1, Math.round(sel.h));
  tmp.getContext('2d').drawImage(c, sel.x, sel.y, sel.w, sel.h, 0, 0, tmp.width, tmp.height);
  const img = new Image();
  img.onload = () => {
    edState.img = img; edState.rot = 0; edState.flipH = false; edState.flipV = false;
    edState.filter = ''; edState.sel = null;
    $('ed-br').value = 100; $('ed-co').value = 100; $('ed-sa').value = 100;
    const wrap = $('ed-filters');
    Array.from(wrap.children).forEach((b, i) => b.classList.toggle('active', i === 0));
    edToggleCrop();
    edLayout();
  };
  img.src = tmp.toDataURL('image/png');
}

function edMsgEncrypted(m){
  const enc = v => !!(v && typeof v === 'object' && v.ct);
  return enc(m.media) || (m.attachments || []).some(a => enc(a.media));
}

async function applyEditedMedia(newDataUrl){
  const item = currentLbItems[currentLbIndex];
  if (!item) return;
  const cid = currentLbChatId;
  const list = DB.chats[cid] || [];
  const i = list.findIndex(x => x.id === item.mid);
  if (i < 0) return;
  let m = list[i];
  try { if (edMsgEncrypted(m)) m = await decryptMessageFields(m); } catch(e) {}
  m = JSON.parse(JSON.stringify(m));
  const target = Array.isArray(m.attachments) && m.attachments[item.idx] ? m.attachments[item.idx] : m;
  if (typeof target.media !== 'string') return alert(t('decrypt_failed'));
  target.media = newDataUrl;
  let replacement = m;
  try { if (edMsgEncrypted(list[i])) replacement = await encryptMessageFields(m); } catch(e) {}
  list[i] = replacement;
  DB.chats[cid] = list;
  await DB.flush();
  item.media = newDataUrl;
  try { renderMessages(); } catch(e) {}
  try { renderLb(); } catch(e) {}
  try { showToast(me() || {name:t('you')}, t('img_edited')); } catch(e) {}
}

async function edDone(){
  if (!edState) return;
  const c = $('ed-canvas'); if (!c) return;
  const item = currentLbItems[currentLbIndex];
  const isPng = item && /^data:image\/png/.test(item.media || '');
  const out = isPng ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.92);
  await applyEditedMedia(out);
  closeEditor();
}

function closeEditor(){
  const m = $('ed-modal'); if (m) m.remove();
  document.removeEventListener('keydown', edEscHandler);
  edState = null;
}
