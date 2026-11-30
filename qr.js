/* ============================================================
   QR
   ============================================================ */
const QR = (() => {
  const ECC_M = { 1:{total:26,data:16,ecc:10},2:{total:44,data:28,ecc:16},3:{total:70,data:44,ecc:22},4:{total:100,data:64,ecc:28},5:{total:134,data:86,ecc:32},6:{total:172,data:108,ecc:36},7:{total:196,data:124,ecc:40},8:{total:242,data:154,ecc:44},9:{total:292,data:182,ecc:52},10:{total:346,data:216,ecc:60} };
  const CAP = {1:14,2:26,3:42,4:62,5:84,6:106,7:122,8:152,9:180,10:213};
  const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
  (function(){let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d;}for(let i=255;i<512;i++)EXP[i]=EXP[i-255];})();
  function mul(a,b){if(!a||!b)return 0;return EXP[LOG[a]+LOG[b]];}
  function gen(d){let p=[1];for(let i=0;i<d;i++){const n=new Array(p.length+1).fill(0);for(let j=0;j<p.length;j++){n[j]^=p[j];n[j+1]^=mul(p[j],EXP[i]);}p=n;}return p;}
  function rsEncode(data,eccLen){const g=gen(eccLen);const r=new Uint8Array(data.length+eccLen);r.set(data,0);for(let i=0;i<data.length;i++){const f=r[i];if(!f)continue;for(let j=0;j<g.length;j++)r[i+j]^=mul(g[j],f);}return r.slice(data.length);}
  function encode(text,ver){
    const bytes=new TextEncoder().encode(text);const bits=[];const push=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push((v>>i)&1);};
    push(4,4);push(bytes.length,ver<=9?8:16);for(const b of bytes)push(b,8);
    const total=ECC_M[ver].data*8;while(bits.length<total-4)bits.push(0);if(bits.length<total)push(0,total-bits.length);
    let pad=0xEC;while(bits.length<total){push(pad,8);pad=pad===0xEC?0x11:0xEC;}
    const out=new Uint8Array(ECC_M[ver].data);for(let i=0;i<out.length;i++){let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i*8+j];out[i]=v;}return out;
  }
  function finder(m,s,r,c){for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){const rr=r+dr,cc=c+dc;if(rr<0||rr>=s||cc<0||cc>=s)continue;const inside=dr>=0&&dr<=6&&dc>=0&&dc<=6;let d=false;if(inside){if(dr===0||dr===6||dc===0||dc===6)d=true;else if(dr>=2&&dr<=4&&dc>=2&&dc<=4)d=true;}m[rr][cc]=d?1:0;}}
  function alignment(m,s,ver){const positions={2:[6,18],3:[6,22]};const ps=positions[ver]||[];for(const r of ps)for(const c of ps){if(m[r][c]!=null)continue;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const d=Math.max(Math.abs(dr),Math.abs(dc));m[r+dr][c+dc]=(d===2||d===0)?1:0;}}}
  function timing(m,s){for(let i=8;i<s-8;i++){if(m[6][i]==null)m[6][i]=i%2===0?1:0;if(m[i][6]==null)m[i][6]=i%2===0?1:0;}}
  function reserve(m,s){for(let i=0;i<9;i++){if(m[8][i]==null)m[8][i]=0;if(m[i][8]==null)m[i][8]=0;}for(let i=0;i<8;i++){if(m[8][s-1-i]==null)m[8][s-1-i]=0;if(m[s-1-i][8]==null)m[s-1-i][8]=0;}m[s-8][8]=1;}
  function data(m,s,bits){let idx=0,dir=-1,row=s-1;for(let col=s-1;col>0;col-=2){if(col===6)col--;while(true){for(let i=0;i<2;i++){const c=col-i;if(m[row][c]==null)m[row][c]=idx<bits.length?bits[idx++]:0;}row+=dir;if(row<0||row>=s){row-=dir;dir=-dir;break;}}}}
  function maskFn(m,s,k){for(let r=0;r<s;r++)for(let c=0;c<s;c++){if(r<=8&&c<=8)continue;if(r<=8&&c>=s-9)continue;if(r>=s-9&&c<=8)continue;if(r===6||c===6)continue;let f=false;switch(k){case 0:f=(r+c)%2===0;break;case 1:f=r%2===0;break;case 2:f=c%3===0;break;case 3:f=(r+c)%3===0;break;case 4:f=(Math.floor(r/2)+Math.floor(c/3))%2===0;break;case 5:f=(r*c)%2+(r*c)%3===0;break;case 6:f=((r*c)%2+(r*c)%3)%2===0;break;case 7:f=((r+c)%2+(r*c)%3)%2===0;break;}if(f)m[r][c]^=1;}}
  function format(m,s,k){const ecc=0b00;const d=(ecc<<3)|k;let rem=d<<10;for(let i=14;i>=10;i--)if((rem>>i)&1)rem^=0b10100110111<<(i-10);const fmt=((d<<10)|rem)^0b101010000010010;const bits=[];for(let i=14;i>=0;i--)bits.push((fmt>>i)&1);const p1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];const p2=[];for(let i=0;i<8;i++)p2.push([s-1-i,8]);for(let i=0;i<7;i++)p2.push([8,s-7+i]);for(let i=0;i<15;i++){m[p1[i][0]][p1[i][1]]=bits[i];m[p2[i][0]][p2[i][1]]=bits[i];}}
  function build(text){let ver=1;const len=new TextEncoder().encode(text).length;for(let v=1;v<=10;v++){if(len<=CAP[v]){ver=v;break;}if(v===10)throw new Error(t('text_too_long'));}const d=encode(text,ver);const ecc=rsEncode(d,ECC_M[ver].ecc);const bits=[];for(const b of d)for(let i=7;i>=0;i--)bits.push((b>>i)&1);for(const b of ecc)for(let i=7;i>=0;i--)bits.push((b>>i)&1);const s=ver*4+17;const m=Array.from({length:s},()=>new Array(s).fill(null));finder(m,s,0,0);finder(m,s,0,s-7);finder(m,s,s-7,0);alignment(m,s,ver);timing(m,s);reserve(m,s);data(m,s,bits);maskFn(m,s,0);format(m,s,0);return {matrix:m,size:s};}
  function render(canvas,text,opts={}){const {matrix,size}=build(text);const scale=opts.scale||Math.floor((opts.size||220)/(size+8));const margin=opts.margin!=null?opts.margin:4;const dim=(size+margin*2)*scale;canvas.width=dim;canvas.height=dim;const ctx=canvas.getContext('2d');ctx.fillStyle=opts.background||'#fff';ctx.fillRect(0,0,dim,dim);ctx.fillStyle=opts.color||'#1e2433';for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(matrix[r][c])ctx.fillRect((c+margin)*scale,(r+margin)*scale,scale,scale);}
  return {build,render};
})();

/* ============================================================
   QR-ВХОД И ПОДКЛЮЧЁННЫЕ УСТРОЙСТВА
   ============================================================ */
function deviceName(){
  const ua = navigator.userAgent;
  let os = 'Устройство';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return os + ' · ' + br;
}
function getMyDeviceId(){
  let id = localStorage.getItem('ml_device_id');
  if (!id) { id = 'dev_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('ml_device_id', id); }
  return id;
}
function registerDevice(u){
  if (!u) return;
  u.devices = Array.isArray(u.devices) ? u.devices : [];
  const id = getMyDeviceId();
  let d = u.devices.find(x => x.id === id);
  if (!d) { u.devices.push({ id, name: deviceName(), addedAt: Date.now() }); d = u.devices[u.devices.length - 1]; }
  d.lastSeen = Date.now();
}
function renderDevices(){
  const u = me(); const box = $('devices-list'); if (!box) return;
  if (!u) { box.innerHTML = ''; return; }
  registerDevice(u);
  const myId = getMyDeviceId();
  box.innerHTML = u.devices.map(d => {
    const cur = d.id === myId;
    return `<div class="device-item"${cur ? '' : ` onclick="terminateDevice('${d.id}')" style="cursor:pointer;"`}><div><b>${esc(d.name)}</b>${cur ? ` <span class="device-tag">${esc(t('device_this'))}</span>` : ''}<div style="font-size:12px;color:var(--muted);">${d.addedAt ? new Date(d.addedAt).toLocaleString() : ''}</div></div>${cur ? '' : `<span style="font-size:12px;color:var(--danger);">${t('device_terminate')}</span>`}</div>`;
  }).join('');
}
function terminateDevice(id){
  const u = me(); if (!u) return;
  if (!confirm(t('device_terminate_confirm'))) return;
  u.devices = (u.devices || []).filter(d => d.id !== id);
  DB.flush(); renderDevices();
}

/* ---------- Вход по QR (экран входа) ---------- */
let qrLoginPoll = null, qrLoginCode = null;
function ensureQrLoginModal(){
  if ($('qr-login-modal')) return;
  const d = document.createElement('div');
  d.className = 'modal-overlay'; d.id = 'qr-login-modal';
  d.onclick = e => { if (e.target === d) closeQrLoginModal(); };
  d.innerHTML = `<div class="modal" style="padding:18px;text-align:center;">
    <h3>${t('qr_login')}</h3>
    <div class="qr-wrap"><canvas id="qr-login-canvas" width="220" height="220"></canvas></div>
    <div style="font-size:16px;font-weight:700;letter-spacing:2px;margin:6px 0;" id="qr-login-code"></div>
    <div class="set-note" id="qr-login-status">${t('qr_login_waiting')}</div>
    <div class="set-note" style="font-size:12px;">${esc(t('qr_login_hint'))}</div>
    <button class="modal-close" onclick="closeQrLoginModal()">${t('close')}</button>
  </div>`;
  document.body.appendChild(d);
}
async function startQRLogin(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  qrLoginCode = code;
  const all = ((await IDB.kvGet('ml_qrLogins')) || []).filter(x => Date.now() - (x.createdAt || 0) < 5 * 60 * 1000 && x.status !== 'used');
  all.push({ code, status: 'pending', createdAt: Date.now(), device: deviceName() });
  await IDB.kvSet('ml_qrLogins', all);
  ensureQrLoginModal();
  $('qr-login-code').textContent = code;
  $('qr-login-status').textContent = t('qr_login_waiting');
  $('qr-login-modal').classList.add('open');
  try { QR.render($('qr-login-canvas'), 'mainland://login/' + code); } catch (e) {}
  if (qrLoginPoll) clearInterval(qrLoginPoll);
  qrLoginPoll = setInterval(checkQRLogin, 1500);
}
async function checkQRLogin(){
  if (!qrLoginCode) return;
  const all = (await IDB.kvGet('ml_qrLogins')) || [];
  const rec = all.find(x => x.code === qrLoginCode);
  if (!rec) return qrLoginFail(t('qr_code_not_found'));
  if (rec.status === 'pending' && Date.now() - rec.createdAt > 120000) {
    rec.status = 'expired'; await IDB.kvSet('ml_qrLogins', all);
    return qrLoginFail(t('code_expired'));
  }
  if (rec.status !== 'approved') return;
  clearInterval(qrLoginPoll); qrLoginPoll = null;
  rec.status = 'used'; await IDB.kvSet('ml_qrLogins', all);
  const u = DB.users.find(x => x.id === rec.userId && !x.deleted);
  if (!u) return qrLoginFail(t('user_not_found'));
  $('qr-login-status').textContent = t('qr_login_approved');
  DB.session = u.id;
  registerDevice(u);
  await DB.flush();
  await initEncryption(u.pass || '');
  closeQrLoginModal();
  await enterApp();
}
function qrLoginFail(msg){
  if (qrLoginPoll) { clearInterval(qrLoginPoll); qrLoginPoll = null; }
  qrLoginCode = null;
  const st = $('qr-login-status'); if (st) st.textContent = msg;
}
function closeQrLoginModal(){
  if (qrLoginPoll) { clearInterval(qrLoginPoll); qrLoginPoll = null; }
  qrLoginCode = null;
  const m = $('qr-login-modal'); if (m) m.classList.remove('open');
}

/* ---------- Подтверждение входа (Настройки → Устройства) ---------- */
function ensureQrApproveModal(){
  if ($('qr-approve-modal')) return;
  const d = document.createElement('div');
  d.className = 'modal-overlay'; d.id = 'qr-approve-modal';
  d.onclick = e => { if (e.target === d) closeQRApprove(); };
  d.innerHTML = `<div class="modal" style="padding:18px;">
    <h3>${t('qr_login')}</h3>
    <div id="qr-approve-list"></div>
    <label>${t('qr_enter_code')}</label>
    <input id="qr-approve-code" maxlength="6" style="text-transform:uppercase;" placeholder="A1B2C3">
    <button onclick="approveByCode()">${t('qr_approve')}</button>
    <button class="modal-close" onclick="closeQRApprove()">${t('close')}</button>
  </div>`;
  document.body.appendChild(d);
}
async function openQRApprove(){
  ensureQrApproveModal();
  await renderQrApproveList();
  $('qr-approve-modal').classList.add('open');
}
async function renderQrApproveList(){
  const all = ((await IDB.kvGet('ml_qrLogins')) || []).filter(x => x.status === 'pending' && Date.now() - x.createdAt < 120000);
  const box = $('qr-approve-list'); if (!box) return;
  box.innerHTML = all.length
    ? all.map(x => `<div class="device-item"><div><b>${esc(x.code)}</b><div style="font-size:12px;color:var(--muted);">${esc(x.device || '')}</div></div><button style="margin:0;width:auto;padding:8px 12px;" onclick="approveQrCode('${esc(x.code)}')">${t('qr_approve')}</button></div>`).join('')
    : `<div class="empty" style="padding:12px 0;">${t('qr_no_pending')}</div>`;
}
async function approveQrCode(code){
  code = String(code || '').trim().toUpperCase();
  const all = (await IDB.kvGet('ml_qrLogins')) || [];
  const rec = all.find(x => x.code === code && x.status === 'pending');
  if (!rec) return alert(t('qr_code_not_found'));
  rec.status = 'approved'; rec.userId = DB.session; rec.approvedAt = Date.now();
  await IDB.kvSet('ml_qrLogins', all);
  await renderQrApproveList();
  alert(t('qr_approved'));
}
async function approveByCode(){
  const v = ($('qr-approve-code').value || '').trim().toUpperCase();
  if (!v) return;
  await approveQrCode(v);
  $('qr-approve-code').value = '';
}
function closeQRApprove(){ const m = $('qr-approve-modal'); if (m) m.classList.remove('open'); }
