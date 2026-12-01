let currentLbChatId = null;
let currentLbItems = [];

/* ============================================================
   DESKTOP HELPER
   ============================================================ */
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;

/* ============================================================
   IndexedDB
   ============================================================ */
const IDB = (() => {
  const DB_NAME='mainland',DB_VERSION=1;let dbPromise=null;
  function open(){if(dbPromise)return dbPromise;dbPromise=new Promise((res,rej)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=e=>{const db=e.target.result;if(!db.objectStoreNames.contains('kv'))db.createObjectStore('kv');if(!db.objectStoreNames.contains('chats'))db.createObjectStore('chats',{keyPath:'cid'});if(!db.objectStoreNames.contains('scheduled'))db.createObjectStore('scheduled',{keyPath:'id',autoIncrement:true});};req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);});return dbPromise;}
  async function tx(store,mode='readonly'){const db=await open();return db.transaction(store,mode).objectStore(store);}
  function p(req){return new Promise((res,rej)=>{req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);});}
  async function kvGet(k){return p((await tx('kv')).get(k));}
  async function kvSet(k,v){return p((await tx('kv','readwrite')).put(v,k));}
  async function kvDel(k){return p((await tx('kv','readwrite')).delete(k));}
  async function kvAll(){const s=await tx('kv');const keys=await p(s.getAllKeys());const vals=await p(s.getAll());const out={};keys.forEach((k,i)=>out[k]=vals[i]);return out;}
  async function getChat(cid){const r=await p((await tx('chats')).get(cid));return r?r.msgs:null;}
  async function setChat(cid,msgs){return p((await tx('chats','readwrite')).put({cid,msgs}));}
  async function deleteChat(cid){return p((await tx('chats','readwrite')).delete(cid));}
  async function getAllChats(){const arr=await p((await tx('chats')).getAll());const out={};arr.forEach(x=>out[x.cid]=x.msgs);return out;}
  async function addScheduled(cid,msg,sendAt,ownerId){return p((await tx('scheduled','readwrite')).add({cid,msg,sendAt,ownerId}));}
  async function getDueScheduled(now){const all=await p((await tx('scheduled')).getAll());return all.filter(x=>x.sendAt<=now);}
  async function deleteScheduled(id){return p((await tx('scheduled','readwrite')).delete(id));}
  async function migrateFromLocalStorage(){if(!(await kvGet('_migrated'))){const keys=['ml_users','ml_convos','ml_contacts','ml_activity','ml_read','ml_typing','ml_hiddenChats'];for(const k of keys){const v=localStorage.getItem(k);if(v){try{await kvSet(k,JSON.parse(v));}catch(e){}}}const simple=['ml_theme','ml_mute','ml_notif','ml_encryption','ml_fontSize','ml_wallpaper','ml_autoLoad','ml_clickOpen','ml_language'];for(const k of simple){const v=localStorage.getItem(k);if(v!=null)await kvSet(k,v);}await kvSet('_migrated',true);}if(!(await kvGet('_chats_migrated'))){let parsed=await kvGet('ml_chats');if(!parsed){const legacyChats=localStorage.getItem('ml_chats');if(legacyChats){try{parsed=JSON.parse(legacyChats);}catch(e){console.warn('Legacy chat migration failed',e);}}}if(parsed&&typeof parsed==='object'){for(const [cid,msgs] of Object.entries(parsed)){if(Array.isArray(msgs)&&!(await getChat(cid)))await setChat(cid,msgs);}}await kvSet('_chats_migrated',true);}}
  return {kvGet,kvSet,kvDel,kvAll,getChat,setChat,deleteChat,getAllChats,addScheduled,getDueScheduled,deleteScheduled,migrateFromLocalStorage};
})();

/* ============================================================
   DB
   ============================================================ */
const DB = {
  _cache:{users:[],convos:[],contacts:{},chats:{},activity:{},read:{},typing:{},hiddenChats:{},encryptedChats:{},chatPrefs:{},session:null,theme:'light',mute:'0',notif:'0',encryption:'0',fontSize:'medium',wallpaper:'default',autoLoad:'wifi',clickOpen:'1',language:'ru',ready:false},
  _saveQueue:new Set(), _debounce:null, _flushPromise:null,
  async init(){
    if(this._cache.ready)return; await IDB.migrateFromLocalStorage(); const all=await IDB.kvAll(); const c=this._cache;
    c.users=all['ml_users']||[]; c.convos=all['ml_convos']||[]; c.contacts=all['ml_contacts']||{}; c.activity=all['ml_activity']||{}; c.read=all['ml_read']||{}; c.typing=all['ml_typing']||{}; c.hiddenChats=all['ml_hiddenChats']||{}; c.encryptedChats=all['ml_encryptedChats']||{}; c.chatPrefs=all['ml_chatPrefs']||{}; c.session=all['ml_session']||null; c.theme=all['ml_theme']||'light'; c.mute=all['ml_mute']||'0'; c.notif=all['ml_notif']||'0'; c.encryption=all['ml_encryption']||'0';
    c.fontSize=all['ml_fontSize']||'medium'; c.wallpaper=all['ml_wallpaper']||'default'; c.autoLoad=all['ml_autoLoad']||'wifi'; c.clickOpen=all['ml_clickOpen']||'1'; c.language=all['ml_language']||'ru';
    c.chats=await IDB.getAllChats(); c.ready=true;
  },
  _mark(key){
    this._saveQueue.add(key);
    clearTimeout(this._debounce);
    this._debounce=setTimeout(()=>this._flush().catch(e=>console.error('Database save failed:',e)),50);
  },
  async _flush(){
    if(this._flushPromise){
      await this._flushPromise;
      if(this._saveQueue.size) return this._flush();
      return;
    }
    this._flushPromise=(async()=>{
      while(this._saveQueue.size){
        const keys=[...this._saveQueue];
        this._saveQueue.clear();
        for(let i=0;i<keys.length;i++){
          const k=keys[i];
          try{
            if(k==='chats'){
              for(const [cid,msgs] of Object.entries(this._cache.chats)) await IDB.setChat(cid,msgs);
            } else {
              const map={users:'ml_users',convos:'ml_convos',contacts:'ml_contacts',activity:'ml_activity',read:'ml_read',typing:'ml_typing',hiddenChats:'ml_hiddenChats',encryptedChats:'ml_encryptedChats',chatPrefs:'ml_chatPrefs',session:'ml_session',theme:'ml_theme',mute:'ml_mute',notif:'ml_notif',encryption:'ml_encryption',fontSize:'ml_fontSize',wallpaper:'ml_wallpaper',autoLoad:'ml_autoLoad',clickOpen:'ml_clickOpen',language:'ml_language'};
              if(map[k]) await IDB.kvSet(map[k],this._cache[k]);
            }
          } catch(e) {
            for(let j=i;j<keys.length;j++) this._saveQueue.add(keys[j]);
            throw e;
          }
        }
      }
    })();
    try { await this._flushPromise; }
    finally { this._flushPromise=null; }
  },
  async flush(){
    clearTimeout(this._debounce);
    await this._flush();
  },
};
['users','convos','contacts','chats','activity','read','typing','hiddenChats','encryptedChats','chatPrefs','theme','mute','notif','encryption','fontSize','wallpaper','autoLoad','clickOpen','language'].forEach(k=>{
  Object.defineProperty(DB,k,{get(){return this._cache[k];},set(v){this._cache[k]=v;this._mark(k);}});
});
Object.defineProperty(DB, 'session', {
  get() { return this._cache.session; },
  set(v) {
    this._cache.session = v;
    this._mark('session');
    if (v) localStorage.setItem('ml_session_fallback', v);
    else localStorage.removeItem('ml_session_fallback');
  }
});

/* ============================================================
   Crypto
   ============================================================ */
const Crypto=(()=>{
  const enc=new TextEncoder(),dec=new TextDecoder();const ITER=150000;const KEY_CACHE=new Map();
  function b2b(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s);}
  function b2u(b64){const s=atob(b64);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer;}
  function rnd(n){const b=new Uint8Array(n);crypto.getRandomValues(b);return b;}
  async function derive(password,saltB64){const salt=saltB64?new Uint8Array(b2u(saltB64)):rnd(16);const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);return {key,salt:b2b(salt)};}
  async function encryptString(text,key){if(text==null)return null;const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(String(text)));return {v:1,iv:b2b(iv),ct:b2b(ct)};}
  async function decryptString(payload,key){if(payload==null)return null;if(typeof payload==='string')return payload;try{const iv=new Uint8Array(b2u(payload.iv));const ct=b2u(payload.ct);return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,ct));}catch(e){return t('decrypt_failed');}}
  function setKey(uid,key,salt){KEY_CACHE.set(uid,{key,salt});}
  function getKey(uid){return KEY_CACHE.get(uid);}
  function clearAll(){KEY_CACHE.clear();}
  return {derive,encryptString,decryptString,setKey,getKey,clearAll};
})();

/* ============================================================
   Константы и состояние
   ============================================================ */
const EMOJIS=['👍','❤️','😂','😮','😢','🔥','🎉','👏'];
const ONLINE_MS=60000; const EDIT_MS=5*60*1000; const DELETE_ALL_MS=5*60*1000; const RESTORE_DAYS=5; const SUPPORT_ID_PREFIX='support:'; const SAVED_PREFIX='saved:';
function supportChatId(){return SUPPORT_ID_PREFIX+(DB.session||'guest');}
function savedChatId(){return SAVED_PREFIX+(DB.session||'guest');}

const TTL_OPTIONS = [
  { labelKey: 'ttl_off', value: 0 },
  { labelKey: 'ttl_20s', value: 20_000 },
  { labelKey: 'ttl_1m',  value: 60_000 },
  { labelKey: 'ttl_5m',  value: 5 * 60_000 },
  { labelKey: 'ttl_1h',  value: 60 * 60_000 },
  { labelKey: 'ttl_1d',  value: 24 * 60 * 60_000 }
];
let selectedTTL = 0;
const pollShowResults = new Set();
const pollExpanded = new Set();
function togglePollExpand(mid){ if (pollExpanded.has(mid)) pollExpanded.delete(mid); else pollExpanded.add(mid); renderMessages(); }

function formatTTL(ms){
  if (!ms) return '';
  if (ms < 1000) return t('ttl_0s');
  if (ms < 60_000) return Math.ceil(ms / 1000) + t('ttl_s');
  if (ms < 3_600_000) return Math.round(ms / 60_000) + t('ttl_m');
  if (ms < 86_400_000) return Math.round(ms / 3_600_000) + t('ttl_h');
  return Math.round(ms / 86_400_000) + t('ttl_d');
}
function ttlRemaining(m){
  if (!m || !m.ttl || !m.ts) return 0;
  return Math.max(0, (m.ts + m.ttl) - Date.now());
}
function messageIsExpired(m){
  if (!m || !m.ttl || !m.ts) return false;
  return Date.now() >= m.ts + m.ttl;
}

let regState={}, currentChatId=null, currentOtherId=null, currentConvo=null, currentTab='chats', knownMsgIds=new Set(), newMessagesBoundary=0, replyTarget=null, forwardTarget=null, deleteTargetId=null, profileMediaCat='media', chosenMedia=[], forgotCode=null, forgotAttempts=0, forgotContact=null, forgotCodeAt=0, sessionKey=null, encryptEnabled=false, contactCodeState=null, incomingTimer=null, newConvoKind='group', joinTargetId=null, currentLbMedia=null, currentLbMsgId=null, currentLbAttachments=null, currentLbIndex=0;

/* ---------- Утилиты ---------- */
const $=id=>document.getElementById(id);
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $(id).classList.add('active');
  const isAuthScreen = /scr-(login|reg-step\d)/.test(id);
  const loggedIn = !!DB.session && !isAuthScreen;
  document.body.classList.toggle('app-ready', loggedIn);
  if (!loggedIn) document.body.classList.remove('chat-open');
}
function err(id,msg){const e=$(id);if(e)e.textContent=msg;}
function isEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function isPhone(v){return /^\+?[0-9\s\-()]{10,16}$/.test(v);}
function normContact(v){
  v=String(v||'').trim();
  if(isEmail(v)) return v.toLowerCase();
  return v;
}
function phoneLoginKey(v){
  const digits=String(v||'').replace(/\\D/g,'');
  if(!digits) return '';
  const cc=String((typeof authCountry!=='undefined'&&authCountry?authCountry.code:'7')||'7').replace(/\\D/g,'');
  // Экран входа показывает код страны отдельно — принимаем местный номер.
  if(cc==='7'){
    if(digits.length===10) return '7'+digits;
    if(digits.length===11 && (digits[0]==='8'||digits[0]==='7')) return '7'+digits.slice(1);
  }
  const len=+((typeof authCountry!=='undefined'&&authCountry?authCountry.len:10)||10);
  if(digits.length===len) return cc+digits;
  return digits;
}
function contactsMatch(a,b){
  const aa=normContact(a), bb=normContact(b);
  if(aa.toLowerCase()===bb.toLowerCase()) return true;
  const pa=phoneLoginKey(aa), pb=phoneLoginKey(bb);
  return !!pa && !!pb && pa===pb;
}
function makeVerificationCode(){const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);return String(100000+(bytes[0]%900000));}
const VERIFICATION_TTL=5*60*1000;
const MAX_CODE_ATTEMPTS=5;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function me(){return DB.users.find(u=>u.id===DB.session);}
function avatarHTML(u){if(!u)return '?'; return u.avatar?`<img src="${u.avatar}" alt="">`:esc((u.name||'?')[0].toUpperCase());}
function convoAvatarHTML(c){return c?.avatar?`<img src="${c.avatar}" alt="">`:esc((c?.title||'?')[0].toUpperCase());}
function isConvoAdmin(c,uid=DB.session){return !!c&&(c.ownerId===uid||(c.settings?.admins||[]).includes(uid));}
function canManageConvo(c,uid=DB.session){return isConvoAdmin(c,uid);}
function logConvoEvent(cid,text){const msg={id:'sys'+Date.now()+Math.random().toString(36).slice(2,6),from:'system',text,ts:Date.now(),system:true,reactions:{}};pushMessage(cid,msg).then(()=>{if(currentChatId===cid)renderMessages();renderList();});}
function isDeleted(uid){const u=DB.users.find(x=>x.id===uid);return !!(u&&u.deleted);}
function myContacts(){return DB.contacts[DB.session]||[];}
function hashColor(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%360;return `hsl(${h},60%,45%)`;}
function fmtDur(ms){const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function mediaSizeClass(w,h){if(!w||!h)return 'media-m';const m=Math.max(w,h);if(m<=200)return 'media-s';if(m<=800)return 'media-m';return 'media-l';}
function readMediaDims(file){return new Promise(resolve=>{const url=URL.createObjectURL(file);if(file.type.startsWith('video')){const v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>{resolve({w:v.videoWidth,h:v.videoHeight});URL.revokeObjectURL(url);};v.onerror=()=>{resolve({w:0,h:0});URL.revokeObjectURL(url);};v.src=url;}else if(file.type.startsWith('image/')){const img=new Image();img.onload=()=>{resolve({w:img.naturalWidth,h:img.naturalHeight});URL.revokeObjectURL(url);};img.onerror=()=>{resolve({w:0,h:0});URL.revokeObjectURL(url);};img.src=url;}else{resolve({w:0,h:0});}});}

/* ---------- Шифрование ---------- */
async function initEncryption(password){
  const u=me();if(!u)return;
  const saltKey='salt_'+u.id;let saltB64=await IDB.kvGet(saltKey);
  if(!saltB64){const r=await Crypto.derive(password,null);saltB64=r.salt;await IDB.kvSet(saltKey,saltB64);sessionKey=r.key;}
  else{const r=await Crypto.derive(password,saltB64);sessionKey=r.key;}
  Crypto.setKey(u.id,sessionKey,saltB64);
}
async function encField(p){if(!sessionKey||p==null)return p;if(p&&typeof p==='object'&&p.ct)return p;return Crypto.encryptString(String(p),sessionKey);}
async function decField(p){if(p&&typeof p==='object'&&p.ct){if(!sessionKey)return t('encrypted_tag');return Crypto.decryptString(p,sessionKey);}return p;}
async function encryptMessageFields(m){
  const out={...m};if(m.text!=null)out.text=await encField(m.text);
  if(m.media&&typeof m.media==='string'&&m.media.startsWith('data:'))out.media=await encField(m.media);
  if(Array.isArray(m.attachments)){out.attachments=[];for(const a of m.attachments){const copy={...a};if(copy.media&&typeof copy.media==='string'&&copy.media.startsWith('data:'))copy.media=await encField(copy.media);out.attachments.push(copy);}}
  return out;
}
async function decryptMessageFields(m){
  const out={...m};if(m.text!=null)out.text=await decField(m.text);
  if(m.media&&typeof m.media==='object'&&m.media.ct)out.media=await decField(m.media);
  if(Array.isArray(m.attachments)){out.attachments=[];for(const a of m.attachments){const copy={...a};if(copy.media&&typeof copy.media==='object'&&copy.media.ct)copy.media=await decField(copy.media);out.attachments.push(copy);}}
  return out;
}
function hasEncryptedMessages(){
  const encrypted=value=>!!(value&&typeof value==='object'&&value.ct&&value.iv);
  return Object.values(DB.chats||{}).some(messages=>(messages||[]).some(m=>
    encrypted(m.text)||encrypted(m.media)||(m.attachments||[]).some(a=>encrypted(a.media))
  ));
}

/* ---------- Приватность ---------- */
function priv(uid,k){const u=DB.users.find(x=>x.id===uid);return (u&&u.privacy&&u.privacy[k])||'all';}
function myContactsOf(uid){return DB.contacts[uid]||[];}
function canFindMe(u){if(u.deleted)return false;const p=priv(u.id,'find');if(p==='all')return true;if(p==='none')return false;return myContactsOf(u.id).includes(DB.session);}
function lastSeenVisible(v,uid){const p=priv(uid,'lastseen');if(p==='all')return true;if(p==='none')return false;return myContactsOf(uid).includes(v);}

/* ---------- Тема / звук / оформление ---------- */
function applyTheme(){document.body.classList.toggle('dark',DB.theme==='dark');const b=$('theme-btn');if(b)b.textContent=DB.theme==='dark'?'☀':'☾';}
function toggleTheme(){DB.theme=DB.theme==='dark'?'light':'dark';applyTheme();DB.flush();}
function applyMute(){const b=$('mute-btn');if(b)b.textContent=DB.mute==='1'?'🔇':'🔊';}
function toggleMute(){DB.mute=DB.mute==='1'?'0':'1';applyMute();DB.flush();}
function applyFontSize(){const size=DB.fontSize||'medium';document.body.classList.remove('font-small','font-large');if(size==='small')document.body.classList.add('font-small');if(size==='large')document.body.classList.add('font-large');}
function applyWallpaper(){const wp=DB.wallpaper||'default';document.body.setAttribute('data-wallpaper',wp);}
const DEFAULT_CUSTOM_CHAT_THEME={bg:'#eef2fa',me:'#7b61ff',them:'#ffffff',text:'#202536'};
function readCustomChatTheme(){
  try { return {...DEFAULT_CUSTOM_CHAT_THEME,...JSON.parse(localStorage.getItem('ml_custom_chat_theme')||'{}')}; }
  catch(e){ return {...DEFAULT_CUSTOM_CHAT_THEME}; }
}
function applyCustomChatTheme(theme=readCustomChatTheme()){
  const root=document.documentElement;
  root.style.setProperty('--chat-custom-bg',theme.bg);
  root.style.setProperty('--chat-custom-me',theme.me);
  root.style.setProperty('--chat-custom-them',theme.them);
  root.style.setProperty('--chat-custom-text',theme.text);
  document.body.classList.toggle('custom-chat-theme',!!localStorage.getItem('ml_custom_chat_theme'));
}
function previewCustomChatTheme(){
  const theme={
    bg:$('custom-chat-bg')?.value||DEFAULT_CUSTOM_CHAT_THEME.bg,
    me:$('custom-chat-me')?.value||DEFAULT_CUSTOM_CHAT_THEME.me,
    them:$('custom-chat-them')?.value||DEFAULT_CUSTOM_CHAT_THEME.them,
    text:$('custom-chat-text')?.value||DEFAULT_CUSTOM_CHAT_THEME.text
  };
  applyCustomChatTheme(theme);
}
function loadCustomChatThemeInputs(){
  const t=readCustomChatTheme();
  [['custom-chat-bg',t.bg],['custom-chat-me',t.me],['custom-chat-them',t.them],['custom-chat-text',t.text]]
    .forEach(([id,value])=>{const el=$(id);if(el)el.value=value;});
}
function saveCustomChatTheme(){
  const theme={
    bg:$('custom-chat-bg')?.value||DEFAULT_CUSTOM_CHAT_THEME.bg,
    me:$('custom-chat-me')?.value||DEFAULT_CUSTOM_CHAT_THEME.me,
    them:$('custom-chat-them')?.value||DEFAULT_CUSTOM_CHAT_THEME.them,
    text:$('custom-chat-text')?.value||DEFAULT_CUSTOM_CHAT_THEME.text
  };
  localStorage.setItem('ml_custom_chat_theme',JSON.stringify(theme));
  applyCustomChatTheme(theme);
  if(typeof toast==='function')toast('Тема чата сохранена');
}
function resetCustomChatTheme(){
  localStorage.removeItem('ml_custom_chat_theme');
  loadCustomChatThemeInputs();
  applyCustomChatTheme(DEFAULT_CUSTOM_CHAT_THEME);
  if(typeof toast==='function')toast('Стандартная тема восстановлена');
}


let audioCtx=null;
function playNotifSound(){if(DB.mute==='1')return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const t=audioCtx.currentTime;[[880,0],[1174.66,0.13]].forEach(([f,d])=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.22,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.28);o.connect(g);g.connect(audioCtx.destination);o.start(t+d);o.stop(t+d+0.3);});}catch(e){}}

/* ---------- Непрочитанные ---------- */
function markRead(cid){const r=DB.read;(r[DB.session]=r[DB.session]||{})[cid]=Date.now();DB.read=r;}
function myHidden(){return DB.hiddenChats[DB.session]||[];}
function amIParticipant(cid){if(cid===supportChatId()||cid===savedChatId())return true;if(cid.includes(DB.session))return true;const c=DB.convos.find(x=>x.id===cid);return !!(c&&c.members.includes(DB.session));}
function unreadCount(cid,msgs){if(myHidden().includes(cid))return 0;const since=(DB.read[DB.session]||{})[cid]||0;return msgs.filter(m=>m.from!==DB.session&&m.ts>since&&!m.deletedForAll&&!(m.deletedFor||[]).includes(DB.session)).length;}
function totalUnread(){let n=0;for(const [cid,msgs] of Object.entries(DB.chats))if(amIParticipant(cid)&&cid!==savedChatId())n+=unreadCount(cid,msgs);return n;}
function updateTabBadge(){const n=totalUnread();const b=$('tab-badge');if(!b)return;b.textContent=n>99?'99+':n;b.style.display=n>0?'inline-block':'none';}
function unhideChat(cid){const h=DB.hiddenChats;if((h[DB.session]||[]).includes(cid)){h[DB.session]=h[DB.session].filter(x=>x!==cid);DB.hiddenChats=h;}}

/* ---------- Активность ---------- */
function ping(){if(!DB.session)return;const a=DB.activity;a[DB.session]=Date.now();DB.activity=a;}
function isOnline(uid){return !isDeleted(uid)&&(DB.activity[uid]||0)>Date.now()-ONLINE_MS;}
function lastSeenText(uid){if(!lastSeenVisible(DB.session,uid))return t('hidden_privacy');if(isOnline(uid))return t('online');const ts=DB.activity[uid]||(DB.users.find(u=>u.id===uid)||{}).created||Date.now();return t('last_seen')+' '+new Date(ts).toLocaleString(DB.language||'ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});}

/* ---------- Поддержка и Избранное ---------- */
function chatBelongsToUser(cid,uid){if(cid===SUPPORT_ID_PREFIX+uid||cid===SAVED_PREFIX+uid||String(cid).split('|').includes(uid))return true;const c=DB.convos.find(x=>x.id===cid);return !!(c&&Array.isArray(c.members)&&c.members.includes(uid));}

function ensureSupportChat(){
  if(!DB.session)return;
  if(!DB.users.some(u=>u.id==='support')){
    DB.users=[...DB.users,{id:'support',nick:'support',name:t('support'),contact:'support@mainland',pass:'',created:Date.now(),system:true}];
  }
  const chats=DB.chats;
  if(!chats[supportChatId()]){
    chats[supportChatId()]=[{id:'m'+Date.now(),from:'support',system:true,text:t('support_welcome'),ts:Date.now(),reactions:{}}];
    DB.chats=chats;
  }
}
function ensureSavedChat(){
  if(!DB.session)return;
  if(!DB.users.some(u=>u.id==='saved')){
    DB.users=[...DB.users,{id:'saved',nick:'saved',name:t('saved_notes'),contact:'saved@mainland',pass:'',created:Date.now(),system:true}];
  }
  const chats=DB.chats;
  if(!chats[savedChatId()]){
    chats[savedChatId()]=[{
      id:'m'+Date.now(),from:'saved',system:true,
      text:t('saved_desc'),
      ts:Date.now(),reactions:{}
    }];
    DB.chats=chats;
  }
}

/* ---------- Тосты ---------- */
function showToast(sender,preview,onClick){
  const toast=document.createElement('div');toast.className='toast';
  toast.innerHTML=`<div class="avatar">${avatarHTML(sender)}</div><div class="t-info"><div class="t-name">${esc(sender.name)}</div><div class="t-text">${preview}</div></div>`;
  const dismiss=()=>{toast.classList.add('out');setTimeout(()=>toast.remove(),300);};
  toast.onclick=()=>{dismiss();onClick&&onClick();};$('toasts').appendChild(toast);setTimeout(dismiss,5000);
}
function msgPreview(m){
  if(!m)return '';if(m.system)return esc(m.text);if(m.deletedForAll)return t('msg_deleted');
  if(m.mediaType === 'contact') return '👤 ' + t('contact_sent');
  if(m.mediaType === 'location') return '📍 ' + t('geo_location');
  if(Array.isArray(m.attachments)&&m.attachments.length)return `📎 ${m.attachments.length} ${t('attachments')}`;
  if(m.mediaType==='voice')return '🎤 '+t('voice');if(m.mediaType==='videocircle')return '📹 '+t('videocircle');
  if(m.mediaType==='document')return '📄 '+esc(m.fileName||t('document'));
  if(m.media)return m.mediaType==='video'?'🎬 '+t('video'):'📷 '+t('photo');
  if(m.forwarded)return '↪ '+esc(typeof m.text==='string'?m.text:t('media'));return esc(typeof m.text==='string'?m.text:'');
}

/* ============================================================
   ВХОД / РЕГИСТРАЦИЯ
   ============================================================ */
function sendCode(){
  let raw=$('reg-id').value.trim();err('reg1-err','');
  if(!isEmail(raw) && !isPhone(raw)) return err('reg1-err', t('real_phone_err'));
  if(!isEmail(raw) && raw[0] !== '+'){
    const d=raw.replace(/\\D/g,'');
    const cc=(typeof authCountry!=='undefined'&&authCountry)?authCountry.code:'7';
    const ln=(typeof authCountry!=='undefined'&&authCountry)?authCountry.len:10;
    if(d.length===ln) raw='+'+cc+d;
  }
  const v=normContact(raw);const exist=DB.users.find(u=>normContact(u.contact).toLowerCase()===v.toLowerCase());
  if(exist&&exist.deleted)return err('reg1-err',t('contact_deleted'));
  if(exist)return err('reg1-err',t('contact_exists'));
  regState={contact:v,code:makeVerificationCode(),createdAt:Date.now(),attempts:0};
  $('reg-dest').textContent=v;$('demo-code').textContent=regState.code;$('reg-code').value='';err('reg2-err','');showScreen('scr-reg-step2');
  setTimeout(() => alert(`[${t('sms_simulation')}]\n${t('code')} ${regState.code}\n\n${t('sent_to')} ${v}`), 300);
}
function verifyCode(){
  err('reg2-err','');
  if(!regState?.code)return err('reg2-err',t('get_code_first'));
  if(Date.now()-regState.createdAt>VERIFICATION_TTL){regState={};return err('reg2-err',t('code_expired'));}
  if(regState.attempts>=MAX_CODE_ATTEMPTS)return err('reg2-err',t('too_many_attempts'));
  if($('reg-code').value.trim()!==regState.code){regState.attempts++;return err('reg2-err',t('invalid_code'));}
  regState.verified=true;err('reg3-err','');showScreen('scr-reg-step3');
}
async function doRegister(){
  err('reg3-err','');const nick=$('reg-nick').value.trim().toLowerCase();const name=$('reg-name').value.trim();const p1=$('reg-pass').value,p2=$('reg-pass2').value;
  if(nick.length<3||!/^[a-z0-9_\.]+$/.test(nick))return err('reg3-err',t('nick_err'));
  if(DB.users.some(u=>u.nick===nick))return err('reg3-err',t('nick_taken'));if(!name)return err('reg3-err',t('name_req'));
  if(p1.length<6)return err('reg3-err',t('pass_short'));if(p1!==p2)return err('reg3-err',t('pass_mismatch'));
  if(!regState||!regState.contact||!regState.verified||Date.now()-regState.createdAt>VERIFICATION_TTL)return err('reg3-err',t('contact_req'));
  const contact=normContact(regState.contact);if(DB.users.some(u=>normContact(u.contact).toLowerCase()===contact.toLowerCase()))return err('reg3-err',t('contact_exists'));
  const user={id:'u'+Date.now(),contact,nick,name,pass:p1,created:Date.now(),privacy:{find:'all',lastseen:'all',groups:'all'}};
  DB.users=[...DB.users,user];DB.session=user.id;localStorage.setItem('ml_session_fallback',user.id);encryptEnabled=(DB.encryption==='1');
  await initEncryption(p1);await DB.flush();ping();await enterApp();
}
/* ---------- Страны и язык на экранах входа/регистрации ---------- */
const COUNTRIES=[
  ['RU','🇷🇺','7','Russia',10],['KZ','🇰🇿','7','Kazakhstan',10],['BY','🇧🇾','375','Belarus',9],['UA','🇺🇦','380','Ukraine',9],
  ['US','🇺🇸','1','USA / Canada',10],['GB','🇬🇧','44','United Kingdom',10],['IE','🇮🇪','353','Ireland',9],['DE','🇩🇪','49','Germany',11],
  ['FR','🇫🇷','33','France',9],['ES','🇪🇸','34','Spain',9],['IT','🇮🇹','39','Italy',10],['PT','🇵🇹','351','Portugal',9],
  ['NL','🇳🇱','31','Netherlands',9],['BE','🇧🇪','32','Belgium',9],['CH','🇨🇭','41','Switzerland',9],['AT','🇦🇹','43','Austria',10],
  ['PL','🇵🇱','48','Poland',9],['CZ','🇨🇿','420','Czechia',9],['SK','🇸🇰','421','Slovakia',9],['HU','🇭🇺','36','Hungary',9],
  ['RO','🇷🇴','40','Romania',9],['BG','🇧🇬','359','Bulgaria',9],['GR','🇬🇷','30','Greece',10],['RS','🇷🇸','381','Serbia',9],
  ['HR','🇭🇷','385','Croatia',9],['SI','🇸🇮','386','Slovenia',8],['BA','🇧🇦','387','Bosnia & Herzegovina',8],['ME','🇲🇪','382','Montenegro',8],
  ['MK','🇲🇰','389','North Macedonia',8],['AL','🇦🇱','355','Albania',9],['TR','🇹🇷','90','Turkiye',10],['GE','🇬🇪','995','Georgia',9],
  ['AM','🇦🇲','374','Armenia',8],['AZ','🇦🇿','994','Azerbaijan',9],['MD','🇲🇩','373','Moldova',8],['IL','🇮🇱','972','Israel',9],
  ['AE','🇦🇪','971','UAE',9],['SA','🇸🇦','966','Saudi Arabia',9],['QA','🇶🇦','974','Qatar',8],['KW','🇰🇼','965','Kuwait',8],
  ['EG','🇪🇬','20','Egypt',10],['CN','🇨🇳','86','China',11],['JP','🇯🇵','81','Japan',10],['KR','🇰🇷','82','South Korea',10],
  ['IN','🇮🇳','91','India',10],['TH','🇹🇭','66','Thailand',9],['VN','🇻🇳','84','Vietnam',9],['ID','🇮🇩','62','Indonesia',10],
  ['MY','🇲🇾','60','Malaysia',9],['SG','🇸🇬','65','Singapore',8],['PH','🇵🇭','63','Philippines',10],['AU','🇦🇺','61','Australia',9],
  ['NZ','🇳🇿','64','New Zealand',9],['BR','🇧🇷','55','Brazil',10],['MX','🇲🇽','52','Mexico',10],['AR','🇦🇷','54','Argentina',10],
  ['CL','🇨🇱','56','Chile',9],['CO','🇨🇴','57','Colombia',10],['PE','🇵🇪','51','Peru',9],['ZA','🇿🇦','27','South Africa',9],
  ['LT','🇱🇹','370','Lithuania',8],['LV','🇱🇻','371','Latvia',8],['EE','🇪🇪','372','Estonia',8],['FI','🇫🇮','358','Finland',10],
  ['SE','🇸🇪','46','Sweden',9],['NO','🇳🇴','47','Norway',8],['DK','🇩🇰','45','Denmark',8],['IS','🇮🇸','354','Iceland',7]
];
let authCountry=null,countryTarget='login';
function initAuthLocale(){
  let saved=null;
  try{const s=JSON.parse(localStorage.getItem('ml_country')||'null');if(Array.isArray(s)&&COUNTRIES.some(c=>c[0]===s[0]))saved=s;}catch(e){}
  applyCountry(saved||COUNTRIES[0],false);
}
function applyCountry(c,save){
  authCountry={code:c[2],len:c[4],flag:c[1],name:c[3]};
  if(save){try{localStorage.setItem('ml_country',JSON.stringify(c));}catch(e){}}
  document.querySelectorAll('.phone-flag').forEach(f=>{f.textContent=c[1];f.title=c[3]+' (+'+c[2]+')';});
  document.querySelectorAll('.phone-code').forEach(f=>f.textContent='+'+c[2]);
  const ri=$('reg-id');
  if(ri&&!ri.value)ri.placeholder=Array(c[4]+1).join('0').replace(/(\d{3})(\d{3})(\d{2})(\d{2})/,'$1 $2-$3-$4');
}
function openCountryPicker(target){
  countryTarget=target||'login';
  const m=$('country-modal');if(!m)return;
  const s=$('country-search');if(s)s.value='';
  renderCountryList();
  m.classList.add('open');
}
function closeCountryPicker(){const m=$('country-modal');if(m)m.classList.remove('open');}
function renderCountryList(){
  const q=($('country-search')?.value||'').trim().toLowerCase();
  const list=$('country-list');if(!list)return;
  list.innerHTML=COUNTRIES
    .filter(c=>!q||c[3].toLowerCase().includes(q)||('+'+c[2]).includes(q)||c[0].toLowerCase()===q)
    .map(c=>`<div class="country-item" onclick="pickCountry('${c[0]}')"><span>${c[1]}</span><span class="country-name">${c[3]}</span><span class="country-code">+${c[2]}</span></div>`)
    .join('')||`<div class="empty">${t('no_results')}</div>`;
}
function pickCountry(iso){
  const c=COUNTRIES.find(x=>x[0]===iso);if(!c)return;
  applyCountry(c,true);
  closeCountryPicker();
  if(countryTarget==='reg'){
    const ri=$('reg-id');if(ri){const d=ri.value.replace(/\D/g,'');if(d&&d.length===c[4])ri.value='+'+c[2]+' '+d;}
  }
}
function getLoginFields(){
  const scr = $('scr-login') || document;
  let idEl = $('login-id') || scr.querySelector('.phone-input') || scr.querySelector('input[type="tel"]');
  if (!idEl) idEl = scr.querySelector('input:not([type="password"]):not([type="checkbox"]):not([type="file"])');
  const passEl = $('login-pass') || scr.querySelector('input[type="password"]');
  return { idEl, passEl };
}
function bindLoginButton(){
  if (bindLoginButton.done) return;
  const scr = $('scr-login') || document;
  const btn = $('login-btn') || scr.querySelector('.login-btn') ||
    Array.from(scr.querySelectorAll('button')).find(b => /продолжить|войти|continue|log in/i.test(b.textContent || ''));
  if (!btn) return;
  bindLoginButton.done = true;
  if (!btn.getAttribute('onclick')) btn.addEventListener('click', doLogin);
  const { idEl, passEl } = getLoginFields();
  [idEl, passEl].forEach(el => el && el.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); doLogin(); }
  }));
}
async function doLogin(){
  err('login-err','');
  const { idEl, passEl } = getLoginFields();
  const raw = String(idEl?.value || '').trim();
  const v = raw.toLowerCase();
  const pass = String(passEl?.value || '');
  if(!raw||!pass) return err('login-err',t('login_pass_req'));
  const u=DB.users.find(x=>
    String(x.nick||'').toLowerCase()===v ||
    contactsMatch(x.contact,raw)
  );
  if(!u||u.pass!==pass) return err('login-err',t('invalid_login'));
  if(u.deleted){
    const left=RESTORE_DAYS*24*60*60*1000-(Date.now()-(u.deletedAt||0));
    if(left>0){const days=Math.ceil(left/(24*60*60*1000));if(confirm(`${t('acc_deleted')}\n${t('reason')}: ${u.deletedReason||t('no_reason')}\n\n${t('can_restore')} (~${days} ${t('days')}). ${t('restore_q')}`)){const users=DB.users;const acc=users.find(x=>x.id===u.id);acc.deleted=false;acc.deletedReason=null;acc.deletedAt=null;DB.users=users;}else return;}
    else{return err('login-err',t('acc_deleted_long'));}
  }
  DB.session=u.id;localStorage.setItem('ml_session_fallback',u.id);encryptEnabled=(DB.encryption==='1');
  await initEncryption(pass);await DB.flush();ping();await enterApp();
}
async function doLogout(){
  if(incomingTimer){clearInterval(incomingTimer);incomingTimer=null;}
  DB.session=null;localStorage.removeItem('ml_session_fallback');
  await DB.flush();
  Crypto.clearAll();sessionKey=null;$('login-pass').value='';
  document.body.classList.remove('app-ready','chat-open');
  showScreen('scr-login');
}
function deleteAccount(){
  const reason=prompt(t('del_reason_prompt'));
  if(reason===null)return;if(!reason.trim())return alert(t('reason_req'));
  if(!confirm(t('del_acc_confirm')))return;
  const users=DB.users;const u=users.find(x=>x.id===DB.session);
  u.deleted=true;u.deletedReason=reason.trim();u.deletedAt=Date.now();DB.users=users;
  DB.flush().then(()=>doLogout());alert(t('acc_deleted_alert'));
}
async function enterApp(){
  const u=me();if(!u||u.deleted)return doLogout();
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  registerDevice(u);
  $('drawer-nick').textContent='@'+u.nick;
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
  ensureSupportChat();ensureSavedChat();await DB.flush();await processScheduled();
  applyTheme();applyMute();applyFontSize();applyWallpaper();applyCustomChatTheme();loadCustomChatThemeInputs();setLanguage(DB.language);
  document.body.classList.add('app-ready');
  for (const msgs of Object.values(DB.chats)) msgs.forEach(m=>knownMsgIds.add(m.id));
  openMain();startTimers();
}

/* ============================================================
   ГЛАВНЫЙ ИНТЕРФЕЙС
   ============================================================ */
function openMain(){
  if(me()&&me().deleted)return doLogout();
  currentChatId=null;currentConvo=null;currentOtherId=null;cancelReply();
  closeProfileMenu();
  ['scr-settings','scr-profile'].forEach(id=>{const el=$(id);if(el)el.classList.remove('active')});
  if (isDesktop()) {
    document.body.classList.remove('chat-open');
    renderList();updateTabBadge();
  } else {
    showScreen('scr-main');renderList();updateTabBadge();
  }
}
function switchTab(tab){
  currentTab=tab;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  const tabEl=$('tab-'+tab); if(tabEl) tabEl.classList.add('active');
  document.querySelectorAll('.rail-btn[data-view]').forEach(b=>{
    b.classList.toggle('active', b.getAttribute('data-view')===tab);
  });
  $('search-box-wrap').style.display=(tab==='chats')?'none':'block';
  $('create-row').style.display=(tab==='search')?'flex':'none';
  $('search-input').placeholder=tab==='contacts'?t('search_contacts'):t('search_placeholder');
  renderList();
}
function statusBadge(uid){
  if(uid==='support')return `<div class="sub">${t('support_private')}</div>`;
  if(uid==='saved')return `<div class="sub">${t('saved_notes_sub')}</div>`;
  if(isDeleted(uid))return `<div class="sub deleted">${t('deleted_acc')}</div>`;
  return isOnline(uid)?`<div class="sub onl">${t('online')}</div>`:`<div class="sub">${esc(lastSeenText(uid))}</div>`;
}
function renderList(){
  const q=$('search-input').value.trim().toLowerCase();const list=$('list');let html='';
  if(currentTab==='search'){
    const found=DB.users.filter(u=>u.id!==DB.session&&u.id!=='support'&&u.id!=='saved'&&canFindMe(u)&&(!q||u.nick.toLowerCase().includes(q)||u.name.toLowerCase().includes(q)||normContact(u.contact).toLowerCase().includes(q)));
    const foundConvos=DB.convos.filter(c=>!c.hidden&&(!q||c.title.toLowerCase().includes(q)));
    if(!found.length&&!foundConvos.length){list.innerHTML=`<div class="empty">${t('nothing_found')}</div>`;return;}
    if(foundConvos.length){
      html+=`<div class="sec-title">${t('groups_channels')}</div>`;
      html+=foundConvos.map(c=>{const member=c.members.includes(DB.session);return `<div class="item" onclick="${member?`openConvoChat('${c.id}')`:`openJoinConvo('${c.id}')`}"><div class="avatar sq">${convoAvatarHTML(c)}</div><div class="info"><div class="name">${esc(c.title)}</div><div class="sub">${c.kind==='channel'?'📢 '+t('channel'):'👥 '+t('group')} · ${c.members.length}</div></div><div class="action">${member?t('open')+' →':'＋ '+t('join')}</div></div>`;}).join('');
    }
    if(found.length){
      html+=`<div class="sec-title">${t('people')}</div>`;
      html+=found.map(u=>{const inContacts=myContacts().includes(u.id);const sub=u.deleted?`<div class="sub deleted">${t('deleted_acc')}</div>`:`<div class="sub">@${esc(u.nick)} · ${esc(u.contact)}</div>`;return `<div class="item" onclick="userClick('${u.id}')"><div class="avatar ${u.deleted?'deleted':''}">${avatarHTML(u)}<div class="dot ${isOnline(u.id)?'on':''}"></div></div><div class="info"><div class="name">${esc(u.name)}</div>${sub}</div><div class="action">${u.deleted?'—':(inContacts?t('write')+' →':'+ '+t('add'))}</div></div>`;}).join('');
    }
  }
  if(currentTab==='contacts'){
    const contacts=myContacts().map(id=>DB.users.find(u=>u.id===id)).filter(Boolean).filter(u=>!q||u.nick.toLowerCase().includes(q)||u.name.toLowerCase().includes(q)||normContact(u.contact).toLowerCase().includes(q));
    if(!contacts.length){list.innerHTML=`<div class="empty">${t('no_contacts')}</div>`;return;}
    html=contacts.map(u=>`<div class="item" onclick="openProfile('${u.id}')"><div class="avatar ${u.deleted?'deleted':''}">${avatarHTML(u)}<div class="dot ${isOnline(u.id)?'on':''}"></div></div><div class="info"><div class="name">${esc(u.name)}</div>${statusBadge(u.id)}</div>${u.deleted?'':`<div class="action" onclick="event.stopPropagation();openChat('${u.id}')">${t('write')} →</div>`}</div>`).join('');
  }
  if(currentTab==='chats'){
    const entries=[];ensureSupportChat();ensureSavedChat();
    const sMsgs=DB.chats[supportChatId()]||[];if(sMsgs.length)entries.push({cid:supportChatId(),kind:'support',msgs:sMsgs,last:sMsgs[sMsgs.length-1]});
    const svMsgs=DB.chats[savedChatId()]||[];if(svMsgs.length)entries.push({cid:savedChatId(),kind:'saved',msgs:svMsgs,last:svMsgs[svMsgs.length-1]});
    for(const [cid,msgs] of Object.entries(DB.chats)){
      if(cid===supportChatId()||cid===savedChatId())continue;if(!amIParticipant(cid)||myHidden().includes(cid)||!msgs.length)continue;
      if(cid.includes('|')){const otherId=cid.split('|').find(x=>x!==DB.session);const u=DB.users.find(x=>x.id===otherId);if(u)entries.push({cid,kind:'user',u,msgs,last:msgs[msgs.length-1]});}
      else{const c=DB.convos.find(x=>x.id===cid);if(c&&c.members.includes(DB.session))entries.push({cid,kind:c.kind,convo:c,msgs,last:msgs[msgs.length-1]});}
    }
    const filtered=entries.filter(c=>{if(!q)return true;if(c.kind==='support')return 'техподдержка'.includes(q);if(c.kind==='saved')return 'избранное'.includes(q);if(c.u)return c.u.nick.toLowerCase().includes(q)||c.u.name.toLowerCase().includes(q);return c.convo.title.toLowerCase().includes(q);}).sort((a,b)=>{const pa=DB.chatPrefs?.[a.cid]?.pin==='1',pb=DB.chatPrefs?.[b.cid]?.pin==='1';if(pa!==pb)return pa?-1:1;if(a.kind==='support')return -1;if(b.kind==='support')return 1;if(a.kind==='saved')return -1;if(b.kind==='saved')return 1;return b.last.ts-a.last.ts;});
    if(!filtered.length){list.innerHTML=`<div class="empty">${t('no_chats')}</div>`;return;}
    html=filtered.map(c=>{
      if(c.kind==='support'){const un=unreadCount(c.cid,c.msgs);return `<div class="item ${un?'unread':''}" onclick="openSupport()"><div class="avatar sq" style="background:#2ecc71;">🛟</div><div class="info"><div class="name">${t('support')}</div><div class="sub">${msgPreview(c.last)}</div></div>${un?`<div class="unread-badge">${un}</div>`:''}</div>`;}
      if(c.kind==='saved'){
        const un=unreadCount(c.cid,c.msgs);
        return `<div class="item ${un?'unread':''}" onclick="openSaved()">
          <div class="avatar sq" style="background:linear-gradient(135deg,#f5a623,#ff7b3d);">⭐</div>
          <div class="info"><div class="name">${t('saved_notes')}</div><div class="sub">${msgPreview(c.last)}</div></div>
          ${un?`<div class="unread-badge">${un}</div>`:''}
        </div>`;
      }
      const un=unreadCount(c.cid,c.msgs);
      if(c.kind==='user'){
        const u=c.u;let preview,subCls='';if(u.deleted){preview=t('deleted_acc');subCls='deleted';}else{preview=msgPreview(c.last);if(c.last.replyTo)preview='↩ '+preview;}
        return `<div class="item ${un?'unread':''}" onclick="openChat('${u.id}')"><div class="avatar ${u.deleted?'deleted':''}">${avatarHTML(u)}<div class="dot ${isOnline(u.id)?'on':''}"></div></div><div class="info"><div class="name">${esc(u.name)}</div><div class="sub ${subCls}">${preview}</div></div>${un?`<div class="unread-badge">${un}</div>`:''}</div>`;
      }
      const convo=c.convo;let preview=msgPreview(c.last);if(c.last.replyTo)preview='↩ '+preview;
      return `<div class="item ${un?'unread':''}" onclick="openConvoChat('${convo.id}')"><div class="avatar sq">${convoAvatarHTML(convo)}</div><div class="info"><div class="name">${esc(convo.title)}</div><div class="sub">${convo.kind==='channel'?'📢':'👥'} ${preview}</div></div>${un?`<div class="unread-badge">${un}</div>`:''}</div>`;
    }).join('');
  }
  list.innerHTML=html;
}
function userClick(userId){
  if(isDeleted(userId))return;
  const c=DB.contacts;const mine=c[DB.session]||[];
  if(!mine.includes(userId)){c[DB.session]=[...mine,userId];DB.contacts=c;renderList();}else openChat(userId);
}

/* ---------- Меню профиля ---------- */
function toggleProfileMenu(e){
  if (e) e.stopPropagation();
  const m = $('profile-menu');
  if (!m) return;
  m.classList.toggle('open');
}
function closeProfileMenu(){
  const m = $('profile-menu');
  if (m) m.classList.remove('open');
}
document.addEventListener('click', (e) => {
  const m = $('profile-menu');
  if (!m || !m.classList.contains('open')) return;
  if (!e.target.closest('#profile-menu') && !e.target.closest('button[onclick*="toggleProfileMenu"]')) {
    m.classList.remove('open');
  }
});

/* ---------- Группы/каналы ---------- */
function openCreate(kind){
  newConvoKind=kind;$('nc-title-h').textContent=kind==='channel'?t('create_channel'):t('create_group');
  $('nc-title').placeholder=t('title_label');
  $('nc-title').value='';$('nc-private').checked=false;$('newconvo-modal').classList.add('open');setTimeout(()=>$('nc-title').focus(),60);
}
async function createConvo(){
  const title=$('nc-title').value.trim();if(title.length<2)return alert(t('title_err'));
  const convo={id:'g'+Date.now(),kind:newConvoKind,title,ownerId:DB.session,members:[DB.session],hidden:$('nc-private').checked,created:Date.now(),description:'',avatar:'',joinedAt:{[DB.session]:Date.now()},settings:{whoCanPost:newConvoKind==='channel'?'admins':'members',whoCanAdd:'admins',media:true,links:true,stickers:true,pin:true,invite:true,history:'visible',slowMode:0,approval:false,forwarding:true,admins:[],banned:[]}};
  DB.convos=[...DB.convos,convo];$('newconvo-modal').classList.remove('open');
  await pushMessage(convo.id,{id:'m'+Date.now(),from:'system',text:newConvoKind==='channel'?t('toast_channel_created'):t('toast_group_created'),ts:Date.now(),reactions:{},system:true});
  if(newConvoKind==='group')openConvoProfile(convo.id);else openConvoChat(convo.id);
}
function openJoinConvo(id){
  const c=DB.convos.find(x=>x.id===id);if(!c)return;joinTargetId=id;
  $('join-title').textContent=(c.kind==='channel'?'📢 ':'👥 ')+c.title;
  $('join-note').textContent=(c.kind==='channel'?t('channel'):t('group'))+' · '+c.members.length+(c.hidden?' · '+t('private'):' · '+t('public'));
  $('join-modal').classList.add('open');
}
function joinConvo(){
  const convos=DB.convos;const c=convos.find(x=>x.id===joinTargetId);$('join-modal').classList.remove('open');if(!c)return;
  if(c.settings?.approval&&c.ownerId!==DB.session){c.joinRequests=c.joinRequests||[];if(!c.joinRequests.includes(DB.session))c.joinRequests.push(DB.session);DB.convos=convos;alert(t('join_request_sent'));return;}
  if(!c.members.includes(DB.session)){c.members.push(DB.session);c.joinedAt=c.joinedAt||{};c.joinedAt[DB.session]=Date.now();DB.convos=convos;logConvoEvent(c.id,`${me()?.name||t('user')} ${c.kind==='channel'?t('joined_channel'):t('joined_group')}`);}else DB.convos=convos;openConvoChat(c.id);
}
function openConvoChat(cid){
  const convo=DB.convos.find(x=>x.id===cid);if(!convo)return;
  currentConvo=convo;currentOtherId=null;currentChatId=cid;newMessagesBoundary=(DB.read[DB.session]||{})[cid]||0;unhideChat(cid);markRead(cid);cancelReply();
  $('chat-avatar').classList.remove('deleted');$('chat-avatar').classList.add('sq');$('chat-dot').style.display='none';
  $('chat-avatar-inner').innerHTML=convoAvatarHTML(convo);$('chat-name').textContent=convo.title;updateConvoHeader();
  const inp=$('msg-input');if(!canPostHere()){inp.disabled=true;inp.placeholder=t('channel_only_owner');}else{inp.disabled=false;inp.placeholder=t('msg_placeholder');}
  if (isDesktop()) { document.body.classList.add('chat-open'); renderMessages(); }
  else { showScreen('scr-chat'); renderMessages(); }
  updateTabBadge();
}
function updateConvoHeader(){
  if(!currentConvo)return;const c=currentConvo;const n=c.members.length;const onlineN=c.members.filter(id=>isOnline(id)).length;
  $('chat-sub').textContent=(c.kind==='channel'?'📢 '+t('channel'):'👥 '+t('group'))+' · '+n+(c.kind==='channel'?' '+t('subscribers'):' '+t('members'))+' · '+onlineN+' '+t('online');
  $('chat-sub').style.color='var(--muted)';
}
function canPostHere(){
  if(currentChatId===supportChatId()||currentChatId===savedChatId())return true;
  if(!currentConvo)return !isDeleted(currentOtherId);
  const st=currentConvo.settings||{};const admin=currentConvo.ownerId===DB.session||(st.admins||[]).includes(DB.session);if(st.whoCanPost==='admins'&&!admin)return false;if(currentConvo.kind==='channel'&&!admin)return false;return true;
}
function chatIdWith(otherId){return [DB.session,otherId].sort().join('|');}
function openChat(otherId){
  if(otherId==='support')return openSupport();
  if(otherId==='saved')return openSaved();
  currentOtherId=otherId;currentConvo=null;currentChatId=chatIdWith(otherId);newMessagesBoundary=(DB.read[DB.session]||{})[currentChatId]||0;unhideChat(currentChatId);markRead(currentChatId);
  const u=DB.users.find(x=>x.id===otherId);if(!u)return;$('chat-name').textContent=u.name;updateChatHeader();cancelReply();
  const inp=$('msg-input');if(u.deleted){inp.disabled=true;inp.placeholder=t('cannot_send_deleted');}else{inp.disabled=false;inp.placeholder=t('msg_placeholder');}
  if (isDesktop()) { document.body.classList.add('chat-open'); renderMessages(); }
  else { showScreen('scr-chat'); renderMessages(); }
  updateTabBadge();
}
function openSupport(){
  ensureSupportChat();currentConvo=null;currentOtherId='support';currentChatId=supportChatId();markRead(supportChatId());
  $('chat-name').textContent=t('support');$('chat-sub').textContent=t('support_private');$('chat-sub').style.color='var(--muted)';
  $('chat-avatar-inner').innerHTML='🛟';$('chat-avatar').classList.add('sq');$('chat-avatar').classList.remove('deleted');$('chat-dot').style.display='none';
  $('msg-input').disabled=false;$('msg-input').placeholder=t('describe_problem');
  if (isDesktop()) { document.body.classList.add('chat-open'); renderMessages(); }
  else { showScreen('scr-chat'); renderMessages(); }
}
function openSaved(){
  ensureSavedChat();
  currentConvo=null;currentOtherId='saved';currentChatId=savedChatId();markRead(savedChatId());
  $('chat-name').textContent=t('saved_notes');$('chat-sub').textContent=t('saved_notes_sub');$('chat-sub').style.color='var(--muted)';
  $('chat-avatar-inner').innerHTML='⭐';$('chat-avatar').classList.add('sq');$('chat-avatar').classList.remove('deleted');$('chat-dot').style.display='none';
  $('msg-input').disabled=false;$('msg-input').placeholder=t('saved_placeholder');
  if (isDesktop()) { document.body.classList.add('chat-open'); renderMessages(); }
  else { showScreen('scr-chat'); renderMessages(); }
  updateTabBadge();
}
function updateChatHeader(){
  if(currentChatId===supportChatId()||currentChatId===savedChatId())return;const u=DB.users.find(x=>x.id===currentOtherId);if(!u)return;
  $('chat-avatar').classList.remove('sq');$('chat-dot').style.display='block';$('chat-avatar-inner').innerHTML=avatarHTML(u);$('chat-avatar').classList.toggle('deleted',!!u.deleted);
  $('chat-dot').className='dot'+(!u.deleted&&isOnline(u.id)?' on':'');const st=$('chat-sub');
  if(u.deleted){st.textContent=t('deleted_acc');st.style.color='var(--danger)';return;}
  st.textContent=isOnline(u.id)?t('online'):lastSeenText(u.id);st.style.color=isOnline(u.id)?'var(--ok)':'var(--muted)';
}
function openChatProfile(){
  if(currentConvo)openConvoProfile(currentConvo.id);
  else if(currentOtherId==='support')openSupportProfile();
  else if(currentOtherId==='saved')openSavedProfile();
  else if(currentOtherId)openProfile(currentOtherId);
}
function openSavedProfile(){
  closeProfileMenu();
  if (isDesktop()) { const el=$('scr-profile'); if(el) el.classList.add('active'); }
  else { showScreen('scr-profile'); }
  $('profile-header-title').textContent=t('saved_notes');
  $('profile-card').innerHTML=`<div class="avatar" style="background:linear-gradient(135deg,#f5a623,#ff7b3d);">⭐</div><h2>${t('saved_notes')}</h2><div class="status">${t('saved_notes_sub')}</div>`;
  $('media-cats').style.display='none';
  $('media-grid').style.display='none';
  $('links-list').style.display='none';
  const qrBtn=document.querySelector('.profile-qr-btn');if(qrBtn)qrBtn.style.display='none';
  const nickBtn=document.querySelector('.profile-nick-btn');if(nickBtn)nickBtn.style.display='none';
  const chatBtn=$('profile-chat-btn');if(chatBtn)chatBtn.style.display='none';
}
function openSupportProfile(){
  closeProfileMenu();
  if (isDesktop()) { const el=$('scr-profile'); if(el) el.classList.add('active'); }
  else { showScreen('scr-profile'); }
  $('profile-header-title').textContent=t('support');
  $('profile-card').innerHTML=`<div class="avatar" style="background:#2ecc71;">🛟</div><h2>${t('support')}</h2><div class="status">${t('support_private')}</div>`;
  $('media-cats').style.display='none';
  $('media-grid').style.display='none';
  $('links-list').style.display='none';
  const qrBtn=document.querySelector('.profile-qr-btn');if(qrBtn)qrBtn.style.display='none';
  const nickBtn=document.querySelector('.profile-nick-btn');if(nickBtn)nickBtn.style.display='none';
  const chatBtn=$('profile-chat-btn');if(chatBtn)chatBtn.style.display='none';
}

/* ---------- Сообщения ---------- */
async function renderMessages(){
  const renderCid=currentChatId;if(!renderCid)return;let raw=(DB.chats[renderCid]||[]).filter(m=>!(m.deletedFor||[]).includes(DB.session));if(currentConvo?.settings?.history==='hidden'&&currentConvo.ownerId!==DB.session&&!isConvoAdmin(currentConvo)){const joined=currentConvo.joinedAt?.[DB.session]||Date.now();raw=raw.filter(m=>m.ts>=joined);}const box=$('messages');box.innerHTML='';
  raw = raw.filter(m => !(m.ttl && !m.deletedForAll && messageIsExpired(m)));
  if(!raw.length){box.innerHTML=`<div class="empty">${t('first_msg')}</div>`;return;}
  const parts=[];let markerInserted=false;for(const m of raw){if(!markerInserted&&newMessagesBoundary&&m.from!==DB.session&&m.ts>newMessagesBoundary){parts.push('<div class="new-messages-divider" role="separator">'+t('new_messages')+'</div>');markerInserted=true;}const dec=await decryptMessageFields(m);const html=renderOneMessage(dec);if(html)parts.push(html);}
  if(currentChatId!==renderCid)return;box.innerHTML=parts.join('');
  const marker=box.querySelector('.new-messages-divider');
  if(marker){box.scrollTop=Math.max(0,marker.offsetTop-box.offsetTop-12);box.onscroll=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<28){newMessagesBoundary=0;markRead(renderCid);marker.remove();box.onscroll=null;updateTabBadge();}};}
  else{box.onscroll=null;box.scrollTop=box.scrollHeight;}
}
function renderOneMessage(m){
  if (m.ttl && !m.deletedForAll && messageIsExpired(m)) return '';
  const t2=new Date(m.ts).toLocaleTimeString(DB.language||'ru',{hour:'2-digit',minute:'2-digit'});
  if(m.system)return `<div class="system-msg" data-mid="${m.id}">${esc(m.text)} · ${t2}</div>`;
  if(m.deletedForAll)return '';
  const body=mediaBody(m);const hasMedia=!!m.media||!!m.mediaType||!!(Array.isArray(m.attachments)&&m.attachments.length);const caption=hasMedia&&typeof m.text==='string'&&m.text.trim()?`<div class="media-caption">${esc(m.text).replace(/\n/g,'<br>')}</div>`:'';const edited=m.edited?` <span class="edited">(${t('edited')})</span>`:'';
  const ttlRem = ttlRemaining(m);
  const ttlBadge = m.ttl && !m.deletedForAll
    ? `<span class="ttl-badge ${ttlRem < 5000 ? 'urgent' : ''}" data-ttl-for="${m.id}">⏱ ${formatTTL(ttlRem)}</span>`
    : '';
  const fwd=m.forwarded?`<span class="fwd-label">↪ ${t('forwarded')}</span>`:'';
  const own=m.from===DB.session;const ticks=own?msgStatus(m):'';
  const sender=(currentConvo&&!own)?`<div class="sender" style="color:${hashColor(m.from)}">${esc((DB.users.find(u=>u.id===m.from)||{}).name||t('user'))}</div>`:'';
  const editBtn=own?(Date.now()-m.ts>EDIT_MS?`<button onclick="editExpired()" style="opacity:.35;cursor:not-allowed">✎</button>`:`<button onclick="editMessage('${m.id}')">✎</button>`):'';
  const reactions=Object.entries(m.reactions||{}).map(([e,ids])=>`<span class="reaction ${ids.includes(DB.session)?'mine':''}" onclick="toggleReaction('${m.id}','${e}')">${e} ${ids.length}</span>`).join('');
  const savedBtn = m.from!=='saved' ? `<button onclick="saveToSaved('${m.id}')" title="${t('save_to_saved')}">★</button>` : '';
  const actions=`<div class="msg-actions"><button onclick="toggleEmojiBar('${m.id}')">😊</button><button onclick="startReply('${m.id}')">↩</button><button onclick="startForward('${m.id}')">↪</button>${savedBtn}${editBtn}<button onclick="deleteMessage('${m.id}')">🗑</button></div><div class="emoji-bar" id="emoji-${m.id}">${EMOJIS.map(e=>`<span onclick="toggleReaction('${m.id}','${e}')">${e}</span>`).join('')}</div>`;
  return `<div class="msg-wrap ${own?'me':'them'}" id="mw-${m.id}" data-mid="${m.id}"><div class="msg ${own?'me':'them'}" ondblclick="doubleTapReact('${m.id}',event)">${sender}${fwd}${quoteHTML(m.replyTo)}${body}${caption}${edited}${ttlBadge}<span class="time">${t2}${ticks}</span></div>${reactions?`<div class="reactions">${reactions}</div>`:''}${actions}</div>`;
}
function msgStatus(m){if(currentConvo||!currentChatId||currentChatId===supportChatId()||currentChatId===savedChatId())return '';const otherId=currentChatId.split('|').find(x=>x!==DB.session);const readTs=((DB.read[otherId]||{})[currentChatId])||0;if(readTs>=m.ts)return '<span class="ticks read">✓✓</span>';return '<span class="ticks">✓</span>';}
function quoteHTML(q){if(!q)return '';const jump=q.id?`onclick="jumpToMsg('${q.id}')"`:'';return `<div class="quote" ${jump}><div class="q-name">${esc(q.name)}</div><div class="q-text">${esc(q.preview)}</div></div>`;}
function jumpToMsg(id){const el=$('mw-'+id);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}

function mediaBody(m){
  if(m.poll){
    const poll = m.poll;
    const votes = poll.votes || {};
    const myVotes = votes[DB.session] || [];
    const options = poll.options || [];
    const counts = options.map((_, i) =>
      Object.values(votes).filter(a => Array.isArray(a) && a.includes(i)).length
    );
    const totalVotes = Object.keys(votes).length;
    const ended = !!poll.ended;
    const alreadyVoted = myVotes.length > 0;
    const isOwner = m.from === DB.session;
    const canVote = !!DB.session && !ended;
    const showResults = ended || alreadyVoted || pollShowResults.has(m.id);

    const optionsHtml = options.map((option, i) => {
      const pct = totalVotes ? Math.round((counts[i] / totalVotes) * 100) : 0;
      const selected = myVotes.includes(i);
      const disabled = !canVote;
      return `
        <button class="poll-choice ${selected ? 'selected' : ''}"
                style="display:flex;width:100%;align-items:center;gap:8px;text-align:left;margin:5px 0;padding:8px;border:1px solid var(--line);border-radius:9px;${selected ? 'background:var(--accent);color:#fff;border-color:var(--accent);' : 'background:var(--soft);color:inherit;'}${disabled ? 'opacity:.85;cursor:default;' : ''}"
                onclick="votePoll('${m.id}', ${i})"
                ${disabled ? 'disabled' : ''}>
          <span>${poll.multiple ? (selected ? '☑' : '☐') : (selected ? '🔘' : '◯')}</span>
          <span style="flex:1;">${esc(option)}</span>
          ${showResults ? `<b>${pct}%</b>` : ''}
        </button>
        ${showResults ? `
          <div style="height:5px;background:var(--soft);border-radius:5px;overflow:hidden;margin:0 0 6px;">
            <div style="height:100%;width:${pct}%;background:var(--accent);transition:width .25s;"></div>
          </div>
          <div style="font-size:11px;color:var(--muted);margin:-2px 0 6px 2px;">
            ${counts[i]} ${votesWord(counts[i])}
          </div>
        ` : ''}
      `;
    }).join('');

    let footer;
    if (ended) footer = tf('poll_ended_votes', totalVotes);
    else if (alreadyVoted) footer = tf('poll_you_voted_votes', totalVotes);
    else footer = `${poll.multiple ? t('poll_multiple') : t('poll_single')} · ${t('voted')}: ${totalVotes}`;

    const ownerBtn = isOwner && !ended
      ? `<button onclick="endPoll('${m.id}')" style="margin-top:8px;padding:6px 12px;border-radius:8px;background:var(--danger);color:#fff;border:none;font-size:12px;cursor:pointer;">${t('poll_end_btn')}</button>`
      : '';
    const showResultsBtn = (!showResults && isOwner)
      ? `<button onclick="togglePollResults('${m.id}')" style="margin-top:8px;margin-left:6px;padding:6px 12px;border-radius:8px;background:var(--soft);color:var(--accent);border:none;font-size:12px;cursor:pointer;">${t('poll_show_results')}</button>`
      : '';

    return `<div class="poll-card" style="min-width:220px;max-width:360px;padding:10px;border:1px solid var(--line);border-radius:12px;">
      <div style="font-weight:700;margin-bottom:8px;cursor:pointer;" onclick="togglePollExpand('${m.id}')">📊 ${esc(poll.question || t('poll'))}${ended ? ' <span style="font-size:11px;color:var(--muted);font-weight:500;">'+t('poll_ended_tag')+'</span>' : ''}</div>
      ${optionsHtml}
      <div style="font-size:11px;color:var(--muted);margin-top:6px;">${footer}</div>
      <div style="display:flex;flex-wrap:wrap;">${pollExpanded.has(m.id) ? (ownerBtn + showResultsBtn) : ''}</div>
    </div>`;
  }
  if (m.mediaType === 'contact' && m.contactData) {
    const c = m.contactData;
    return `<div class="file-item" style="cursor:pointer" onclick="openChat('${c.id}')">
      <span class="f-ico">👤</span>
      <div style="flex:1">
        <div style="font-weight:600">${esc(c.name)}</div>
        <div style="font-size:12px;color:var(--muted)">@${esc(c.nick)} · ${t('click_to_write')}</div>
      </div>
    </div>`;
  }
  if (m.mediaType === 'location' && m.locationData) {
    const { lat, lon } = m.locationData;
    const mapUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
    return `<div class="file-item" style="cursor:pointer; flex-direction:column; align-items:flex-start;" onclick="window.open('${mapUrl}', '_blank')">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
        <span class="f-ico">📍</span>
        <div style="font-weight:600">${t('geo_location')}</div>
      </div>
      <div style="font-size:12px; color:var(--accent)">${t('geo_coords')} ${lat}, ${lon}</div>
      <div style="font-size:11px; color:var(--muted); margin-top:4px;">${t('geo_click_map')}</div>
    </div>`;
  }
  if(Array.isArray(m.attachments) && m.attachments.length){
    if(m.attachments.length === 1 && m.attachments[0].isSingle) {
      const a = m.attachments[0];
      if(a.mediaType === 'video') return `<video class="${mediaSizeClass(a.w,a.h)}" src="${a.media}" onclick="openLightbox('${m.id}', 0)" onerror="mediaError(this)"></video>`;
      return `<img class="${mediaSizeClass(a.w,a.h)}" src="${a.media}" onerror="mediaError(this)" onclick="openLightbox('${m.id}', 0)">`;
    }
    return renderMediaGridHTML(m.attachments, m.id);
  }
  if(m.mediaType === 'voice'){
    let bars = '';
    for(let i = 0; i < 26; i++){
      const h = 5 + ((m.id.charCodeAt(i % m.id.length) + i * 7) % 15);
      bars += `<i style="height:${h}px"></i>`;
    }
    return `<div class="voice-wrap"><div class="voice-msg" onclick="toggleVoice('${m.id}', this)"><button class="v-play">▶</button><div class="wave" onclick="seekVoice(event,'${m.id}',this)">${bars}</div><span class="v-dur" id="dur-${m.id}">${fmtDur(m.duration||0)}</span><audio class="voice-audio" id="aud-${m.id}" src="${m.media}" preload="auto" onerror="mediaError(this)"></audio></div>${transcriptHTML(m)}</div>`;
  }
  if(m.mediaType === 'videocircle')
    return `<div class="vcircle-wrap"> <video class="vcircle" id="vc-${m.id}" src="${m.media}" playsinline webkit-playsinline controls preload="metadata" onerror="mediaError(this)" style="display:block;width:220px;max-width:100%;aspect-ratio:1;object-fit:cover;background:#000;"> </video> <div style="font-size:11px;opacity:.6;margin-top:3px;">📹 ${t('videocircle')} · ${fmtDur(m.duration||0)}</div>${transcriptHTML(m)} </div>`;
  if(m.mediaType === 'video')
    return `<video class="${mediaSizeClass(m.w,m.h)}" src="${m.media}" onclick="openLightbox('${m.id}', 0)" onerror="mediaError(this)"></video>`;
  if(m.mediaType === 'document')
    return `<div class="file-item"><span class="f-ico">📄</span><a href="${m.media}" download="${esc(m.fileName||'document')}">${esc(m.fileName||t('download'))}</a></div>`;
  if(m.media)
    return `<img class="${mediaSizeClass(m.w,m.h)}" src="${m.media}" onerror="mediaError(this)" onclick="openLightbox('${m.id}', 0)">`;
  return esc(typeof m.text === 'string' ? m.text : '');
}

function renderMediaGridHTML(attachments, mId){
  const n = attachments.length;
  let gridClass = 'grid-1';
  if(n === 2) gridClass = 'grid-2';
  else if(n === 3) gridClass = 'grid-3';
  else if(n >= 4) gridClass = 'grid-many';
  const items = attachments.slice(0, 4).map((a, i) => {
    const extra = (i === 3 && n > 4) ? `data-more="+${n - 4}"` : '';
    if(a.mediaType === 'video') {
      return `<div class="media-item" ${extra} onclick="openLightbox('${mId}', ${i})">
        <video src="${a.media}" playsinline onerror="mediaError(this)"></video>
      </div>`;
    }
    return `<div class="media-item" ${extra} onclick="openLightbox('${mId}', ${i})">
      <img src="${a.media}" onerror="mediaError(this)">
    </div>`;
  }).join('');
  return `<div class="msg-media-grid ${gridClass}">${items}</div>`;
}
function mediaError(el){ el.style.background='var(--soft)'; el.style.display='flex'; el.style.alignItems='center'; el.style.justifyContent='center'; el.innerHTML='⚠️'; el.onclick=null; }

/* ---------- Отправка ---------- */
async function pushMessage(cid,msg){
  if (cid !== savedChatId() && msg.ttl == null && selectedTTL > 0) msg.ttl = selectedTTL;
  const shouldEncrypt=DB.encryption==='1'||DB.encryptedChats?.[cid]==='1';
  if(shouldEncrypt&&!sessionKey)await initEncryption(me()?.pass||'');
  const stored=shouldEncrypt?await encryptMessageFields(msg):msg;
  const chats=DB.chats;(chats[cid]=chats[cid]||[]).push(stored);
  DB.chats=chats;knownMsgIds.add(msg.id);ping();
}
async function sendMsg(){
  const text=$('msg-input').value.trim();if(!text)return;if(!currentChatId||!canPostHere())return alert(t('cannot_send'));if(currentConvo?.settings?.slowMode){const last=(DB.chats[currentChatId]||[]).filter(m=>m.from===DB.session&&!m.system).at(-1);const wait=currentConvo.settings.slowMode*1000-(Date.now()-(last?.ts||0));if(wait>0)return alert(tf('slow_mode_wait', Math.ceil(wait/1000)));}if(currentConvo?.settings?.links===false&&/https?:\/\//i.test(text))return alert(t('links_disabled'));
  await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text,ts:Date.now(),reactions:{},replyTo:replyTarget});
  $('msg-input').value='';cancelReply();renderMessages();
}
async function scheduleSend(){
  closeSendModal();const when=prompt(t('schedule_prompt'),new Date(Date.now()+3600000).toISOString().slice(0,16).replace('T',' '));
  if(!when)return;const ts=new Date(when.replace(' ','T')).getTime();if(!ts||ts<=Date.now())return alert(t('future_date'));
  const text=$('msg-input').value.trim();if(!text)return alert(t('enter_msg'));
  const msg={id:'m'+Date.now(),from:DB.session,text,ts:Date.now(),reactions:{},replyTo:replyTarget};
  if(!currentChatId||!canPostHere())return alert(t('cannot_send'));await IDB.addScheduled(currentChatId,msg,ts,DB.session);$('msg-input').value='';cancelReply();
  showToast({name:t('scheduled')+' ✓'},t('will_be_sent')+' '+new Date(ts).toLocaleString(DB.language||'ru'),()=>{});
}
async function processScheduled(){const due=await IDB.getDueScheduled(Date.now());for(const item of due){if(item.ownerId ? item.ownerId!==DB.session : !chatBelongsToUser(item.cid,DB.session))continue;if(!item.cid||!item.msg){await IDB.deleteScheduled(item.id);continue;}await pushMessage(item.cid,{...item.msg,ts:item.sendAt});await IDB.deleteScheduled(item.id);}}
async function silentSend(){
  closeSendModal();const text=$('msg-input').value.trim();if(!text)return;if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text,ts:Date.now(),reactions:{},replyTo:replyTarget,silent:true});
  $('msg-input').value='';cancelReply();renderMessages();
}
function openSendModal(){
  if(!$('msg-input').value.trim()) return alert(t('enter_msg'));
  const sb = $('send-ttl-btn');
  if (sb) sb.innerHTML = selectedTTL > 0 ? esc(tf('ttl_btn_on', formatTTL(selectedTTL))) : esc(t('ttl_btn'));
  $('send-modal').classList.add('open');
}
function closeSendModal(){$('send-modal').classList.remove('open');}

/* ---------- TTL picker ---------- */
function openTTLPicker(){
  const host = $('ttl-options');
  host.innerHTML = TTL_OPTIONS.map(opt => `
    <button class="ttl-option ${selectedTTL === opt.value ? 'active' : ''}"
            data-ttl="${opt.value}"
            onclick="setTTL(${opt.value})">${t(opt.labelKey)}</button>
  `).join('');
  $('ttl-modal').classList.add('open');
}
function setTTL(value){
  selectedTTL = value;
  $('ttl-modal').classList.remove('open');
  const btn = $('btn-send');
  if (btn) {
    btn.classList.toggle('ttl-active', value > 0);
    if (value > 0) btn.setAttribute('data-ttl', formatTTL(value));
    else btn.removeAttribute('data-ttl');
  }
  const sb = $('send-ttl-btn');
  if (sb) sb.innerHTML = value > 0 ? esc(tf('ttl_btn_on', formatTTL(value))) : esc(t('ttl_btn'));
}
function tickTTLBadges(){
  document.querySelectorAll('.ttl-badge[data-ttl-for]').forEach(el => {
    const mid = el.getAttribute('data-ttl-for');
    const msgs = DB.chats[currentChatId] || [];
    const m = msgs.find(x => x.id === mid);
    if (!m || !m.ttl) { el.remove(); return; }
    const rem = ttlRemaining(m);
    if (rem <= 0) { el.textContent = '⏱ ' + t('ttl_0s'); el.classList.add('urgent'); return; }
    el.textContent = '⏱ ' + formatTTL(rem);
    el.classList.toggle('urgent', rem < 5000);
  });
}

/* ---------- QR ---------- */
function showQR(userId){
  const u=DB.users.find(x=>x.id===userId);if(!u)return;const data='mainland://user/'+u.nick;
  $('qr-title').textContent=t('qr')+' @'+u.nick;$('qr-note').textContent=t('scan_to_find')+' @'+u.nick;$('qr-modal').classList.add('open');
  try{QR.render($('qr-canvas'),data,{size:220,margin:2,color:'#1e2433',background:'#fff'});}catch(e){alert('QR: '+e.message);}
}
function copyNick(nick){
  const v='@'+nick;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(()=>alert(t('nick_copied')+v)).catch(()=>prompt(t('copy_nick'),v));else prompt(t('copy_nick'),v);
}

/* ---------- Голос/видео ---------- */
function updateVoiceProgress(id){
  const a=$('aud-'+id);if(!a)return;const wrap=a.closest('.voice-msg');if(!wrap)return;const bars=wrap.querySelectorAll('.wave i');const p=a.duration?a.currentTime/a.duration:0;const n=Math.floor(bars.length*p);bars.forEach((b,i)=>b.classList.toggle('played',i<=n));
}
function transcriptHTML(m){
  if(!m.transcript)return '';
  return `<div class="msg-transcript" id="trbox-${m.id}"><button class="tr-toggle" onclick="toggleTranscript('${m.id}',event)" title="${esc(t('transcript_title'))}">Т</button><span class="tr-text">${esc(m.transcript)}</span></div>`;
}
function toggleTranscript(id,e){e&&e.stopPropagation();const b=$('trbox-'+id);if(b)b.classList.toggle('collapsed');}
function toggleVoice(id,el){
  const a=$('aud-'+id);if(!a)return;document.querySelectorAll('audio.voice-audio').forEach(x=>{if(x!==a&&!x.paused){x.pause();const b=x.closest('.voice-msg')?.querySelector('.v-play');if(b)b.textContent='▶';}});
  const btn=el.querySelector('.v-play');if(a.paused){a.play().catch(()=>{});btn.textContent='⏸';}else{a.pause();btn.textContent='▶';}
  a.ontimeupdate=()=>{const d=$('dur-'+id);if(d)d.textContent=fmtDur(a.currentTime*1000);updateVoiceProgress(id);};a.onended=()=>{btn.textContent='▶';updateVoiceProgress(id);};
}
function seekVoice(e,id,track){e.stopPropagation();const a=$('aud-'+id);if(!a||!Number.isFinite(a.duration)||a.duration<=0)return;const r=track.getBoundingClientRect();a.currentTime=Math.max(0,Math.min(a.duration,(e.clientX-r.left)/r.width*a.duration));updateVoiceProgress(id);}
function videoSeek(e,id){const v=document.getElementById('vc-'+id);if(!v||!v.duration)return;const r=v.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);let a=Math.atan2(dy,dx)*180/Math.PI+90;if(a<0)a+=360;v.currentTime=v.duration*(a/360);e.stopPropagation();}

let mediaRecorder=null,recChunks=[],recStream=null,recStart=0,recTimerInt=null,recMode=null,recPointerHeld=false,recLocked=false,recPaused=false,recPauseStart=0,recPausedTotal=0,recTranscript='',recTrOn=false,recRecog=null,recStartY=0,recStartX=0;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

function recElapsed(){ const p = recPaused && recPauseStart ? Date.now()-recPauseStart : 0; return Math.max(0, Date.now()-recStart-recPausedTotal-p); }
async function startVoiceRec(){
  if(!canPostHere())return alert(t('cannot_send'));if(typeof MediaRecorder==='undefined')return alert(t('no_record_support'));
  try{recStream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){return alert(t('no_mic'));}beginRecording('voice');
}
async function startVideoRec(){
  if(!canPostHere())return alert(t('cannot_send'));if(typeof MediaRecorder==='undefined')return alert(t('no_record_support'));
  try { recStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 480 }, audio: true }); }
  catch(e) { return alert(t('no_cam')); }
  beginRecording('video');
}
function beginRecording(mode){
  if(!recPointerHeld && !recLocked){if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;return;}
  recMode=mode;recChunks=[];recPaused=false;recPausedTotal=0;recPauseStart=0;recTranscript='';recTrOn=false;
  const ov=$('rec-overlay');
  if(mode==='video'){const pv=$('rec-preview');pv.srcObject=recStream;pv.style.display='block';}else $('rec-preview').style.display='none';
  const badge=$('rec-badge');if(badge)badge.textContent=mode==='video'?'📹':'🎤';
  const trb=$('rec-tr-btn');if(trb){trb.classList.remove('on');trb.style.display=SR?'':'none';}
  const trBox=$('rec-transcript');if(trBox){trBox.style.display='none';trBox.textContent='';}
  const pb=$('rec-pause-btn');if(pb)pb.textContent='⏸';
  const mimeC=mode==='video'?['video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm'];
  const mime=mimeC.find(t=>MediaRecorder.isTypeSupported?.(t));mediaRecorder=new MediaRecorder(recStream,mime?{mimeType:mime}:undefined);
  mediaRecorder.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data);};mediaRecorder.onstop=saveRecording;mediaRecorder.start();recStart=Date.now();
  const st=$('rec-status-txt');if(st)st.textContent=recLocked?t('rec_locked'):t('rec_slide_up');
  recTimerInt=setInterval(()=>{$('rec-timer').textContent=fmtDur(recElapsed());},250);ov.classList.add('open');
}
function lockRecUI(){const st=$('rec-status-txt');if(st)st.textContent=t('rec_locked');}
function pauseResumeRecording(){
  if(!mediaRecorder)return;
  if(mediaRecorder.state==='recording'){
    mediaRecorder.pause();recPaused=true;recPauseStart=Date.now();
    const pb=$('rec-pause-btn');if(pb)pb.textContent='▶';
    const st=$('rec-status-txt');if(st)st.textContent=t('rec_paused');
  }else if(mediaRecorder.state==='paused'){
    mediaRecorder.resume();recPausedTotal+=Date.now()-recPauseStart;recPaused=false;recPauseStart=0;
    const pb=$('rec-pause-btn');if(pb)pb.textContent='⏸';
    const st=$('rec-status-txt');if(st)st.textContent=recLocked?t('rec_locked'):t('rec_slide_up');
  }
}
function toggleRecTranscript(){
  if(!SR){alert(t('transcript_unavailable'));return;}
  recTrOn=!recTrOn;
  const btn=$('rec-tr-btn');if(btn)btn.classList.toggle('on',recTrOn);
  if(recTrOn)startRecog();else stopRecog();
}
function startRecog(){
  stopRecog();
  try{
    recRecog=new SR();
    recRecog.continuous=true;recRecog.interimResults=true;
    recRecog.lang=({ru:'ru-RU',en:'en-US',es:'es-ES',fr:'fr-FR',de:'de-DE',zh:'zh-CN',ar:'ar-SA',tr:'tr-TR'})[DB.language]||'en-US';
    recRecog.onresult=e=>{
      let fin='',inter='';
      for(let i=0;i<e.results.length;i++){if(e.results[i].isFinal)fin+=e.results[i][0].transcript+' ';else inter+=e.results[i][0].transcript;}
      recTranscript=(fin||inter).trim();
      const box=$('rec-transcript');
      if(box){box.style.display=recTranscript?'block':'none';box.textContent=recTranscript;}
    };
    recRecog.onerror=()=>{if(recTrOn){recTrOn=false;const b=$('rec-tr-btn');if(b)b.classList.remove('on');}};
    recRecog.start();
  }catch(e){recTrOn=false;}
}
function stopRecog(){if(recRecog){try{recRecog.onresult=null;recRecog.onerror=null;recRecog.stop();}catch(e){}recRecog=null;}}
function stopRecording(){if(mediaRecorder&&mediaRecorder.state!=='inactive')mediaRecorder.stop();}
function cancelRecording(){stopRecog();if(mediaRecorder){mediaRecorder.onstop=null;if(mediaRecorder.state!=='inactive')mediaRecorder.stop();}cleanupRec();}
function cleanupRec(){
  clearInterval(recTimerInt);stopRecog();
  if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;
  recPointerHeld=false;recLocked=false;recPaused=false;recPausedTotal=0;recPauseStart=0;
  $('rec-preview').style.display='none';$('rec-overlay').classList.remove('open');
}
function saveRecording(){
  const mode=recMode,mime=mediaRecorder?.mimeType||(mode==='video'?'video/webm':'audio/webm');
  const blob=new Blob(recChunks,{type:mime}),dur=recElapsed();cleanupRec();
  if(!blob.size){alert(t('rec_empty'));return;}
  if(blob.size>getUploadLimit()){alert(tf('rec_too_big', formatBytes(getUploadLimit())));return;}
  const reader=new FileReader();reader.onerror=()=>alert(t('rec_process_fail'));
  reader.onload=async e=>{
    try{
      const transcript=(recTranscript||'').trim();
      await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},media:e.target.result,mediaType:mode==='video'?'videocircle':'voice',mimeType:mime,duration:dur,transcript:transcript||undefined,replyTo:replyTarget});
      cancelReply();renderMessages();
    }catch(error){console.error('Recording send failed',error);alert(t('rec_save_fail'));}
  };reader.readAsDataURL(blob);
}
(function bindHolds(){
  function bind(btn,mode){
    if(!btn)return;
    btn.addEventListener('pointerdown',async e=>{
      e.preventDefault();
      if(mediaRecorder||recStream)return;
      recPointerHeld=true;recLocked=false;recStartY=e.clientY;recStartX=e.clientX;
      try{btn.setPointerCapture?.(e.pointerId);}catch(_){}
      if(mode==='voice')await startVoiceRec();else await startVideoRec();
    });
    btn.addEventListener('pointermove',e=>{
      if(!recPointerHeld||recLocked||!mediaRecorder)return;
      if(recStartY-e.clientY>70){recLocked=true;try{btn.releasePointerCapture?.(e.pointerId);}catch(_){}lockRecUI();return;}
      if(recStartX-e.clientX>90){cancelRecording();}
    });
    btn.addEventListener('pointerup',()=>{
      if(!recPointerHeld)return;
      recPointerHeld=false;
      if(!mediaRecorder)return;
      if(recLocked)return;
      if(mediaRecorder.state==='recording'&&Date.now()-recStart<700){stopRecording();return;}
      recLocked=true;lockRecUI();
    });
    btn.addEventListener('pointercancel',()=>{recPointerHeld=false;if(mediaRecorder)cancelRecording();else if(recStream)cleanupRec();});
    btn.addEventListener('lostpointercapture',()=>{if(recPointerHeld){recPointerHeld=false;if(mediaRecorder&&(mediaRecorder.state==='recording'||mediaRecorder.state==='paused'))stopRecording();}});
  }
  bind($('btn-voice'),'voice');bind($('btn-video'),'video');
})();

/* ---------- Long press на «Отправить» → TTL picker ---------- */
(function bindSendLongPress(){
  const btn = $('btn-send');
  if (!btn) return;
  let pressTimer = null;
  let longPressed = false;
  const LONG_PRESS_MS = 500;

  const start = (e) => {
    if (e.button && e.button !== 0) return;
    longPressed = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longPressed = true;
      try { navigator.vibrate?.(30); } catch(_) {}
      openSendModal();
    }, LONG_PRESS_MS);
  };
  const cancel = () => { clearTimeout(pressTimer); pressTimer = null; };

  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.style.touchAction = 'manipulation';

  btn.addEventListener('click', (e) => {
    if (longPressed) { e.preventDefault(); e.stopPropagation(); longPressed = false; return; }
    sendMsg();
  });
  btn.removeAttribute('onclick');
})();

/* ---------- Reply / Edit / Delete / Reactions ---------- */
function startReply(mid){
  const m=(DB.chats[currentChatId]||[]).find(x=>x.id===mid);if(!m)return;
  const name=m.from===DB.session?t('you'):((DB.users.find(u=>u.id===m.from)||{}).name||t('user'));
  replyTarget={id:m.id,name,preview:(typeof m.text==='string'?m.text:(m.media?'[медиа]':'[сообщение]')).slice(0,80)};
  $('reply-bar').innerHTML=`<div class="rb-text"><b>${esc(name)}</b>: ${esc(replyTarget.preview)}</div><button onclick="cancelReply()">✕</button>`;$('reply-bar').classList.add('open');
}
function cancelReply(){replyTarget=null;$('reply-bar').classList.remove('open');$('reply-bar').innerHTML='';}
function toggleEmojiBar(mid){const el=$('emoji-'+mid);if(el)el.classList.toggle('open');}
async function doubleTapReact(mid,event){if(event&&event.target.closest('button,a,input,textarea,select,.reactions,.emoji-bar'))return;const u=me();const emoji=(u&&u.doubleTapReaction)||'❤️';await toggleReaction(mid,emoji);}
function setDoubleTapReaction(emoji){const u=me();if(!u)return;const users=DB.users;const acc=users.find(x=>x.id===u.id);if(!acc)return;acc.doubleTapReaction=emoji;DB.users=users;DB.flush();}

async function toggleReaction(mid,emoji){
  const chats=DB.chats;const msgs=chats[currentChatId]||[];const m=msgs.find(x=>x.id===mid);if(!m)return;
  m.reactions=m.reactions||{};
  let myCurrentReaction=null;
  for(const [e,ids] of Object.entries(m.reactions)){if(ids.includes(DB.session)){myCurrentReaction=e;break;}}
  if(myCurrentReaction){
    m.reactions[myCurrentReaction]=m.reactions[myCurrentReaction].filter(x=>x!==DB.session);
    if(!m.reactions[myCurrentReaction].length)delete m.reactions[myCurrentReaction];
  }
  if(myCurrentReaction===emoji){DB.chats=chats;renderMessages();return;}
  m.reactions[emoji]=m.reactions[emoji]||[];m.reactions[emoji].push(DB.session);
  DB.chats=chats;renderMessages();
}

function deleteMessage(mid){
  const m=(DB.chats[currentChatId]||[]).find(x=>x.id===mid);if(!m)return;
  deleteTargetId=mid;const canAll=(Date.now()-m.ts)<=DELETE_ALL_MS;
  $('del-all-btn').style.display=canAll?'block':'none';
  $('del-note').textContent=canAll?t('del_all_note'):t('del_me_note');
  $('del-modal').classList.add('open');
}
function closeDeleteModal(){$('del-modal').classList.remove('open');deleteTargetId=null;}
async function confirmDelete(forAll){
  if(!deleteTargetId)return closeDeleteModal();const chats=DB.chats;const msgs=chats[currentChatId]||[];const m=msgs.find(x=>x.id===deleteTargetId);
  if(m){if(forAll){if(Date.now()-m.ts>DELETE_ALL_MS){closeDeleteModal();return alert(t('too_late_delete'));}m.deletedForAll=true;}else{m.deletedFor=m.deletedFor||[];m.deletedFor.push(DB.session);}}
  DB.chats=chats;closeDeleteModal();renderMessages();
}
function editMessage(mid){
  const m=(DB.chats[currentChatId]||[]).find(x=>x.id===mid);if(!m)return;const nv=prompt(t('edit_msg'),typeof m.text==='string'?m.text:'');if(nv==null)return;m.text=nv;m.edited=true;DB.chats=DB.chats;renderMessages();
}
function editExpired(){alert(t('edit_expired'));}
function handleTyping(){}

function startForward(mid){
  const source=(DB.chats[currentChatId]||[]).find(x=>x.id===mid);if(!source||source.system||source.deletedForAll)return;
  forwardTarget={mid,cid:currentChatId};const entries=[];
  for(const [cid,msgs] of Object.entries(DB.chats)){if(cid===currentChatId||!amIParticipant(cid)||myHidden().includes(cid))continue;if(cid===supportChatId())continue;
    if(cid===savedChatId()){entries.push({cid,title:t('saved_notes'),sub:t('saved_notes_sub')});continue;}
    if(cid.includes('|')){const uid=cid.split('|').find(x=>x!==DB.session);const u=DB.users.find(x=>x.id===uid);if(u&&!u.deleted)entries.push({cid,title:u.name,sub:t('pm_chat')});}
    else{const c=DB.convos.find(x=>x.id===cid);if(c&&c.members.includes(DB.session))entries.push({cid,title:c.title,sub:c.kind==='channel'?t('channel'):t('group')});}}
  const unique=[...new Map(entries.map(x=>[x.cid,x])).values()];$('fwd-list').innerHTML=unique.length?unique.map(x=>`<button class="item fwd-destination" onclick="forwardMessageTo('${x.cid}')"><div class="avatar sq">${esc(x.title[0]||'?')}</div><div class="info"><div class="name">${esc(x.title)}</div><div class="sub">${x.sub}</div></div><span>↗</span></button>`).join(''):`<div class="empty">${t('no_forward_targets')}</div>`;$('fwd-modal').classList.add('open');
}
async function forwardMessageTo(targetCid){
  if(!forwardTarget)return;const src=(DB.chats[forwardTarget.cid]||[]).find(x=>x.id===forwardTarget.mid);if(!src)return closeForwardModal();const sourceConvo=DB.convos.find(x=>x.id===forwardTarget.cid);if(sourceConvo?.settings?.forwarding===false)return alert(t('fwd_forbidden'));
  const targetConvo=DB.convos.find(x=>x.id===targetCid);if(targetConvo&&!targetConvo.members.includes(DB.session))return alert(t('left_group'));
  const oldChat=currentChatId,oldConvo=currentConvo;currentChatId=targetCid;currentConvo=targetConvo||null;
  if(!canPostHere()){currentChatId=oldChat;currentConvo=oldConvo;return alert(t('no_post_rights'));}
  const decrypted=(DB.encryption==='1'||DB.encryptedChats?.[forwardTarget.cid]==='1')?await decryptMessageFields(src):{...src};
  const copy={...decrypted,id:'m'+Date.now()+'_'+Math.random().toString(36).slice(2,7),from:DB.session,ts:Date.now(),forwarded:true,forwardedFrom:src.from,forwardedAt:src.ts,replyTo:null,edited:false,deletedForAll:false,deletedFor:[],reactions:{}};
  delete copy.system;await pushMessage(targetCid,copy);currentChatId=oldChat;currentConvo=oldConvo;closeForwardModal();if(oldChat===targetCid)renderMessages();showToast({name:t('fwd_done')},'');
}
function closeForwardModal(){ $('fwd-modal').classList.remove('open');forwardTarget=null; }

async function saveToSaved(mid){
  const src=(DB.chats[currentChatId]||[]).find(x=>x.id===mid);
  if(!src) return;
  ensureSavedChat();
  const decrypted = (DB.encryption==='1'||DB.encryptedChats?.[currentChatId]==='1')
    ? await decryptMessageFields(src) : {...src};
  const copy = {
    ...decrypted,
    id: 'm'+Date.now()+'_'+Math.random().toString(36).slice(2,7),
    from: 'saved',
    ts: Date.now(),
    forwarded: true,
    forwardedFrom: src.from,
    forwardedAt: src.ts,
    replyTo: null, edited: false, deletedForAll: false, deletedFor: [], reactions: {},
    ttl: 0
  };
  delete copy.system;
  await pushMessage(savedChatId(), copy);
  showToast({name:'⭐ '+t('saved_notes')}, t('save_to_saved'));
}

const MAIN_FILE_LIMIT = 2 * 1024 * 1024 * 1024;
const PRO_FILE_LIMIT = 7 * 1024 * 1024 * 1024;
function getUploadLimit(){return (me()?.plan==='pro'||DB.plan==='pro')?PRO_FILE_LIMIT:MAIN_FILE_LIMIT;}
function formatBytes(bytes){if(bytes>=1024**3)return (bytes/1024**3).toFixed(2)+' ГБ';if(bytes>=1024**2)return (bytes/1024**2).toFixed(1)+' МБ';return Math.ceil(bytes/1024)+' КБ';}
function fileWithinLimit(file){const limit=getUploadLimit();if(file.size>limit){alert(tf('file_too_big_full', file.name, formatBytes(file.size), formatBytes(limit)));return false;}return true;}

/* ---------- Attach ---------- */
function openAttach(){$('attach-modal').classList.add('open');}
function closeAttach(){$('attach-modal').classList.remove('open');}

async function selectMedia(input){
  if(currentConvo&&currentConvo.settings?.media===false)return alert(t('media_disabled'));
  const files=Array.from(input.files||[]);if(!files.length)return;input.value='';if(!currentChatId||!canPostHere())return alert(t('cannot_send'));if(!files.every(fileWithinLimit))return;chosenMedia=[];
  for(const f of files){const dims=await readMediaDims(f);const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res(e.target.result);r.onerror=rej;r.readAsDataURL(f);});chosenMedia.push({media:data,mediaType:f.type.startsWith('video')?'video':'image',fileName:f.name,w:dims.w,h:dims.h});}
  const prev=$('selected-preview');prev.innerHTML=chosenMedia.map(a=>a.mediaType==='video'?`<video src="${a.media}" muted></video>`:`<img src="${a.media}">`).join('');
  closeAttach();$('caption-modal').classList.add('open');
}
async function sendSelectedMedia(noCaption){
  const caption = noCaption ? '' : String($('caption-input').value||'').trim();
  if(!chosenMedia.length)return;
  if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  const atts = chosenMedia.map(a => ({...a,isSingle:chosenMedia.length===1}));
  try{
    await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:caption,ts:Date.now(),reactions:{},attachments:atts,replyTo:replyTarget});
    $('caption-modal').classList.remove('open');$('caption-input').value='';chosenMedia=[];cancelReply();renderMessages();
  }catch(error){console.error('Media send failed',error);alert(t('media_send_fail'));}
}
async function sendDocuments(input){
  if(currentConvo&&currentConvo.settings?.media===false)return alert(t('files_disabled'));
  const files=Array.from(input.files||[]);if(!files.length)return;input.value='';if(!currentChatId||!canPostHere())return alert(t('cannot_send'));const list=[];
  for(const f of files){if(!fileWithinLimit(f))continue;const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res(e.target.result);r.onerror=rej;r.readAsDataURL(f);});list.push({media:data,mediaType:'document',fileName:f.name,w:0,h:0});}
  if(!list.length)return;if(list.length===1){const a=list[0];await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},media:a.media,mediaType:'document',fileName:a.fileName});}
  else{await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},attachments:list});}renderMessages();
}
function saveAvatar(input){
  const f=input.files&&input.files[0];if(!f)return;input.value='';
  if(!f.type.startsWith('image/'))return alert(t('pick_image'));
  if(f.size>5*1024*1024)return alert(t('avatar_too_big'));
  const r=new FileReader();r.onload=async e=>{
    const users=DB.users,u=users.find(x=>x.id===DB.session);if(!u)return;
    if(u.avatar){u.avatarHistory=u.avatarHistory||[];u.avatarHistory.push(u.avatar);if(u.avatarHistory.length>20)u.avatarHistory.shift();}
    u.avatar=e.target.result;DB.users=users;await DB.flush();
    $('set-avatar').innerHTML=`<img src="${u.avatar}" alt="">`;
  };r.readAsDataURL(f);
}

/* ---------- Опросы ---------- */
function openPollComposer(){
  closeAttach();
  if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  $('poll-question').value='';
  $('poll-multiple').checked=false;
  $('poll-options').innerHTML='<input class="poll-option-input" maxlength="100" placeholder="Вариант 1"><input class="poll-option-input" maxlength="100" placeholder="Вариант 2">';
  $('poll-modal').classList.add('open');
}
function closePollComposer(){$('poll-modal').classList.remove('open');}
function addPollOption(){
  const host=$('poll-options');if(host.querySelectorAll('.poll-option-input').length>=10)return alert(t('max_10_options'));
  const input=document.createElement('input');input.className='poll-option-input';input.maxLength=100;input.placeholder=tf('poll_option_n', host.querySelectorAll('.poll-option-input').length+1);host.appendChild(input);input.focus();
}
async function sendPoll(){
  const question=$('poll-question').value.trim();
  const options=[...$('poll-options').querySelectorAll('.poll-option-input')].map(x=>x.value.trim()).filter(Boolean);
  if(question.length<2)return alert(t('poll_q_req'));
  if(options.length<2)return alert(t('poll_opts_req'));
  if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},poll:{question,options,multiple:$('poll-multiple').checked,votes:{},ownerId:DB.session,ended:false,endedAt:null}});
  closePollComposer();renderMessages();
}
async function votePoll(mid,index){
  const msgs = DB.chats[currentChatId] || [];
  const stored = msgs.find(x => x.id === mid);
  if (!stored) return;
  const m = await decryptMessageFields(stored);
  if (!m.poll) return;
  if (m.poll.ended) return alert(t('poll_ended_no_votes'));
  if (index < 0 || index >= m.poll.options.length) return;
  m.poll.votes = m.poll.votes || {};
  const old = m.poll.votes[DB.session] || [];
  if (m.poll.multiple) {
    m.poll.votes[DB.session] = old.includes(index) ? old.filter(x => x !== index) : [...old, index];
  } else {
    m.poll.votes[DB.session] = old.includes(index) ? [] : [index];
  }
  const replacement = (DB.encryption === '1' || DB.encryptedChats?.[currentChatId] === '1') ? await encryptMessageFields(m) : m;
  const list = DB.chats;
  list[currentChatId] = list[currentChatId].map(x => x.id === mid ? replacement : x);
  DB.chats = list;
  await DB.flush();
  renderMessages();
}
async function endPoll(mid){
  const msgs = DB.chats[currentChatId] || [];
  const stored = msgs.find(x => x.id === mid);
  if (!stored) return;
  const m = await decryptMessageFields(stored);
  if (!m.poll) return;
  if (m.from !== DB.session) return alert(t('poll_only_owner'));
  if (m.poll.ended) return;
  if (!confirm(t('poll_end_confirm'))) return;
  m.poll.ended = true;
  m.poll.endedAt = Date.now();
  const replacement = (DB.encryption === '1' || DB.encryptedChats?.[currentChatId] === '1') ? await encryptMessageFields(m) : m;
  const list = DB.chats;
  list[currentChatId] = list[currentChatId].map(x => x.id === mid ? replacement : x);
  DB.chats = list;
  await DB.flush();
  renderMessages();
}
function togglePollResults(mid){
  if (pollShowResults.has(mid)) pollShowResults.delete(mid);
  else pollShowResults.add(mid);
  renderMessages();
}

/* ---------- История аватарок ---------- */
let avatarViewerUserId=null, avatarViewerIndex=0, avatarViewerItems=[];
function openAvatarViewer(uid){
  const u=DB.users.find(x=>x.id===uid);if(!u||!u.avatar)return;
  avatarViewerUserId=uid;
  avatarViewerItems=[...(u.avatarHistory||[]),u.avatar].filter(Boolean);
  avatarViewerIndex=avatarViewerItems.length-1;
  renderAvatarViewer();$('avatar-viewer').classList.add('open');
}
function renderAvatarViewer(){
  const u=DB.users.find(x=>x.id===avatarViewerUserId);if(!u)return closeAvatarViewer();
  const src=avatarViewerItems[avatarViewerIndex];$('avatar-viewer-image').innerHTML=src?`<img src="${src}" alt="${t('avatar')}" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;">`:`<div>${t('no_avatar')}</div>`;
  $('avatar-viewer-title').textContent=tf('avatar_n_of_n', avatarViewerIndex+1, avatarViewerItems.length);
  $('avatar-delete-btn').style.display=avatarViewerUserId===DB.session?'inline-flex':'none';
}
function avatarHistoryNav(dir){if(!avatarViewerItems.length)return;avatarViewerIndex=Math.max(0,Math.min(avatarViewerItems.length-1,avatarViewerIndex+dir));renderAvatarViewer();}
async function deleteViewedAvatar(){
  if(avatarViewerUserId!==DB.session)return;
  const users=DB.users,u=users.find(x=>x.id===DB.session);if(!u)return;
  const currentIndex=avatarViewerItems.length-1;
  if(avatarViewerIndex===currentIndex){ u.avatarHistory=u.avatarHistory||[]; u.avatar=u.avatarHistory.pop()||''; }
  else { u.avatarHistory=(u.avatarHistory||[]).filter((_,i)=>i!==avatarViewerIndex); }
  DB.users=users;await DB.flush();
  avatarViewerItems=[...(u.avatarHistory||[]),u.avatar].filter(Boolean);
  if(!avatarViewerItems.length){closeAvatarViewer();openProfile(DB.session);return;}
  avatarViewerIndex=Math.min(avatarViewerIndex,avatarViewerItems.length-1);renderAvatarViewer();openProfile(DB.session);
}
function closeAvatarViewer(){$('avatar-viewer').classList.remove('open');avatarViewerUserId=null;avatarViewerItems=[];avatarViewerIndex=0;}
(function bindAvatarSwipe(){
  const el=$('avatar-viewer-image');if(!el)return;let x=0;
  el.addEventListener('touchstart',e=>{x=e.changedTouches[0].screenX;},{passive:true});
  el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].screenX-x;if(Math.abs(dx)>45)avatarHistoryNav(dx<0?1:-1);},{passive:true});
})();

/* ---------- Контакты и геолокация ---------- */
function attachContact() {
  closeAttach();
  const list = $('contact-picker-list');
  const myC = myContacts().map(id => DB.users.find(u => u.id === id)).filter(u => u && !u.deleted);
  if (!myC.length) { list.innerHTML = `<div class="empty">${t('no_contacts_to_send')}</div>`; }
  else {
    list.innerHTML = myC.map(u => `
      <div class="item" onclick="sendContact('${u.id}')">
        <div class="avatar">${avatarHTML(u)}</div>
        <div class="info"><div class="name">${esc(u.name)}</div><div class="sub">@${esc(u.nick)}</div></div>
      </div>
    `).join('');
  }
  $('contact-picker-modal').classList.add('open');
}
async function sendContact(userId) {
  $('contact-picker-modal').classList.remove('open');
  const u = DB.users.find(x => x.id === userId);
  if (!u) return;if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  await pushMessage(currentChatId, { id: 'm' + Date.now(), from: DB.session, text: '', ts: Date.now(), reactions: {}, mediaType: 'contact', contactData: { nick: u.nick, name: u.name, id: u.id } });
  renderMessages();
}
function attachLocation() { closeAttach(); $('loc-lat').value = ''; $('loc-lon').value = ''; $('location-modal').classList.add('open'); }
function getMyLocation() {
  if (!navigator.geolocation) return alert(t('geo_unsupported'));
  navigator.geolocation.getCurrentPosition(
    (pos) => { $('loc-lat').value = pos.coords.latitude.toFixed(6); $('loc-lon').value = pos.coords.longitude.toFixed(6); },
    () => alert(t('geo_fail'))
  );
}
async function sendCustomLocation() {
  const lat = $('loc-lat').value.trim(), lon = $('loc-lon').value.trim();
  if (!lat || !lon || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon)) || Number(lat)<-90 || Number(lat)>90 || Number(lon)<-180 || Number(lon)>180) return alert(t('geo_invalid'));
  $('location-modal').classList.remove('open');
  await pushMessage(currentChatId, { id: 'm' + Date.now(), from: DB.session, text: '', ts: Date.now(), reactions: {}, mediaType: 'location', locationData: { lat: parseFloat(lat), lon: parseFloat(lon) } });
  renderMessages();
}
function attachOther(){closeAttach();alert(t('other_unavailable'));}

/* ---------- Профиль + медиа ---------- */
async function collectMedia(cid){
  const raw = (DB.chats[cid] || []).filter(m => !m.deletedForAll && !(m.deletedFor || []).includes(DB.session));
  const media = []; const voice = []; const files = []; const links = [];
  for(const stored of raw){
    const m=await decryptMessageFields(stored);
    if(Array.isArray(m.attachments)){
      for(let i = 0; i < m.attachments.length; i++){
        const a = m.attachments[i];
        if(a.mediaType === 'document') files.push({ ...a, mid: m.id, ts: m.ts });
        else if(a.mediaType === 'voice' || a.mediaType === 'videocircle') voice.push({ ...a, mid: m.id, ts: m.ts });
        else media.push({ ...a, mid: m.id, ts: m.ts, attIndex: i });
      }
    } else if(m.media){
      if(m.mediaType === 'document') files.push({ media: m.media, fileName: m.fileName, mid: m.id, ts: m.ts });
      else if(m.mediaType === 'voice' || m.mediaType === 'videocircle') voice.push({ media: m.media, mediaType: m.mediaType, duration: m.duration, mid: m.id, ts: m.ts });
      else media.push({ media: m.media, mediaType: m.mediaType, w: m.w, h: m.h, mid: m.id, ts: m.ts, attIndex: 0 });
    }
    if(typeof m.text === 'string'){
      const re = /(https?:\/\/[^\s<>"]+)/gi;
      let match;
      while((match = re.exec(m.text)) !== null) links.push({ url: match[0], mid: m.id, ts: m.ts });
    }
  }
  media.sort((a,b)=>b.ts-a.ts); voice.sort((a,b)=>b.ts-a.ts); files.sort((a,b)=>b.ts-a.ts); links.sort((a,b)=>b.ts-a.ts);
  return { media, voice, files, links };
}
function switchMediaCat(cat){
  profileMediaCat = cat;
  ['media','voice','files','links'].forEach(c=>{const el = $('mcat-'+c);if(el) el.classList.toggle('active', c===cat);});
  const grid = $('media-grid'); const linksList = $('links-list');
  if(cat === 'links'){ grid.style.display='none'; linksList.style.display='flex'; }
  else { grid.style.display='grid'; linksList.style.display='none'; }
  renderProfileMedia();
}
async function renderProfileMedia(){
  const cid = currentConvo ? currentConvo.id : chatIdWith(currentOtherId);
  const data = await collectMedia(cid);
  const grid = $('media-grid'); const linksList = $('links-list');
  if(profileMediaCat === 'links'){
    if(!data.links.length){ linksList.innerHTML = `<div class="empty">${t('no_links')}</div>`; return; }
    linksList.innerHTML = data.links.map(l=>`<div class="link-item"><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url)}</a></div>`).join('');
    return;
  }
  const arr = data[profileMediaCat] || [];
  if(!arr.length){
    const emptyKey = profileMediaCat==='media'?'no_media':profileMediaCat==='voice'?'no_voice':profileMediaCat==='files'?'no_files':'no_links';
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1;">${t(emptyKey)}</div>`;
    return;
  }
  grid.innerHTML = arr.map(a=>{
    if(profileMediaCat === 'voice'){
      return `<div class="voice-msg" style="min-width:0;" onclick="openLightbox('${a.mid}', ${a.attIndex||0})"><button class="v-play">▶</button><div class="wave"><i style="height:14px"></i><i style="height:8px"></i><i style="height:18px"></i><i style="height:10px"></i></div><span class="v-dur">${fmtDur(a.duration||0)}</span></div>`;
    }
    if(profileMediaCat === 'files'){
      return `<div class="file-item" style="cursor:pointer" onclick="openLightbox('${a.mid}', ${a.attIndex||0})"><span class="f-ico">📄</span><span>${esc(a.fileName||t('document'))}</span></div>`;
    }
    if(a.mediaType === 'video') return `<video src="${a.media}" muted onclick="openLightbox('${a.mid}', ${a.attIndex||0})"></video>`;
    return `<img src="${a.media}" onclick="openLightbox('${a.mid}', ${a.attIndex||0})">`;
  }).join('');
}

/* ---------- Профиль ---------- */
function openProfile(uid){
  currentOtherId = uid;
  const u = DB.users.find(x=>x.id===uid);
  if(!u) return;
  closeProfileMenu();
  $('profile-header-title').textContent = t('profile');
  $('profile-card').innerHTML = `
    <div class="avatar ${u.deleted?'deleted':''}" onclick="openAvatarViewer('${u.id}')" style="cursor:pointer">${avatarHTML(u)}</div>
    <h2>${esc(u.name)}</h2>
    <div class="pnick">@${esc(u.nick)}</div>
    ${u.about?`<div class="profile-about">${esc(u.about)}</div>`:''}
    ${statusBadge(u.id)}
    <div class="profile-contact">${esc(u.contact||'')}</div>
  `;
  const isSelf = (uid === DB.session);
  const pmLogout = document.getElementById('pm-logout');
  if (pmLogout) pmLogout.style.display = (isSelf && isDesktop()) ? '' : 'none';
  const qrBtn   = document.querySelector('.profile-qr-btn');
  const nickBtn = document.querySelector('.profile-nick-btn');
  const chatBtn = $('profile-chat-btn');
  const mediaCats = $('media-cats');
  const mediaGrid = $('media-grid');
  const linksList = $('links-list');
  if (qrBtn)   qrBtn.style.display   = isSelf ? 'inline-flex' : 'none';
  if (nickBtn) nickBtn.style.display = isSelf ? 'inline-flex' : 'none';
  if (chatBtn) chatBtn.style.display = isSelf ? 'none' : 'inline-flex';
  if (mediaCats) mediaCats.style.display = isSelf ? 'none' : 'flex';
  if (mediaGrid) mediaGrid.style.display = isSelf ? 'none' : 'grid';
  if (linksList && isSelf) linksList.style.display = 'none';
  if(!isSelf) renderProfileMedia();
  $('convo-settings').style.display = 'none';
  $('convo-settings').innerHTML = '';
  if (isDesktop()) { const el=$('scr-profile'); if(el) el.classList.add('active'); }
  else { showScreen('scr-profile'); }
}
function openMyProfile(){ if(!DB.session) return; openProfile(DB.session); }
function openConvoProfile(cid){
  const c = DB.convos.find(x=>x.id===cid);
  if(!c) return;
  currentConvo = c;
  closeProfileMenu();
  $('profile-header-title').textContent = t('group_channel');
  $('profile-card').innerHTML = `
    <div class="avatar sq" onclick="openAvatarViewer('${c.id}')" style="cursor:pointer">${convoAvatarHTML(c)}</div>
    <h2>${esc(c.title)}</h2>
    <div class="status">${c.kind==='channel'?'📢 '+t('channel'):'👥 '+t('group')} · ${c.members.length}</div>
  `;
  const qrBtn=document.querySelector('.profile-qr-btn');if(qrBtn)qrBtn.style.display='none';
  const nickBtn=document.querySelector('.profile-nick-btn');if(nickBtn)nickBtn.style.display='none';
  const chatBtn=$('profile-chat-btn');if(chatBtn)chatBtn.style.display='inline-flex';
  $('media-cats').style.display='flex';
  $('media-grid').style.display='grid';
  const linksList=$('links-list'); if(linksList) linksList.style.display='none';
  renderProfileMedia();
  $('convo-settings').style.display = 'none';
  if (isDesktop()) { const el=$('scr-profile'); if(el) el.classList.add('active'); }
  else { showScreen('scr-profile'); }
}

/* ---------- Настройки ---------- */
function openSettings(){
  loadCustomChatThemeInputs();
  const u = me(); if(!u) return;
  $('set-name').value = u.name || '';
  $('set-nick').value = u.nick || '';
  $('set-about').value = u.about || '';
  $('set-avatar').innerHTML = u.avatar ? `<img src="${u.avatar}" alt="">` : avatarHTML(u);
  renderDevices();
  $('set-contact-cur').textContent = u.contact || '—';
  $('set-contact').value = '';
  $('set-contact-code-wrap').style.display = 'none';
  $('set-pass-cur').value = ''; $('set-pass-new').value = ''; $('set-pass-new2').value = '';
  $('set-created').textContent = t('acc_created') + new Date(u.created||Date.now()).toLocaleDateString(DB.language||'ru');
  $('set-sound').checked = DB.mute !== '1';
  $('set-notif').checked = DB.notif === '1';
  $('set-dark').checked = DB.theme === 'dark';
  $('set-encrypt-all').checked = DB.encryption === '1';
  $('set-clickopen').checked = DB.clickOpen === '1';
  $('select-double-reaction').value = u.doubleTapReaction || '❤️';
  $('select-lang').value = DB.language || 'ru';
  const seg = (id, val) => { document.querySelectorAll(`#${id} button`).forEach(b=>b.classList.toggle('on', b.dataset.v===val)); };
  seg('seg-find', (u.privacy||{}).find||'all');
  seg('seg-lastseen', (u.privacy||{}).lastseen||'all');
  seg('seg-groups', (u.privacy||{}).groups||'all');
  seg('seg-font', DB.fontSize||'medium');
  seg('seg-wallpaper', DB.wallpaper||'default');
  seg('seg-autoload', DB.autoLoad||'wifi');
  if (isDesktop()) { const el=$('scr-settings'); if(el) el.classList.add('active'); }
  else { showScreen('scr-settings'); }
}
async function saveProfile(){
  err('set-profile-err','');
  const u = me(); if(!u) return;
  const name = $('set-name').value.trim();
  const nick = $('set-nick').value.trim().toLowerCase();
  const about = $('set-about').value.trim();
  if(name.length < 1) return err('set-profile-err', t('name_req'));
  if(nick.length < 3 || !/^[a-z0-9_\.]+$/.test(nick)) return err('set-profile-err', t('nick_err'));
  if(DB.users.some(x=>x.id!==u.id && x.nick===nick)) return err('set-profile-err', t('nick_taken'));
  const users = DB.users; const acc = users.find(x=>x.id===u.id);
  acc.name = name; acc.nick = nick; acc.about = about;
  DB.users = users; await DB.flush();
  alert(t('saved'));
  $('drawer-nick').textContent = '@'+nick;
}
async function changeContact(){
  err('set-contact-err','');
  const u = me(); if(!u) return;
  if(!contactCodeState){
    const v = normContact($('set-contact').value);
    if(!isEmail(v) && !isPhone(v)) return err('set-contact-err', t('real_phone_err'));
    const code = makeVerificationCode();
    contactCodeState = { contact: v, code };
    $('set-demo-code').textContent = code;
    $('set-contact-code-wrap').style.display = 'block';
    $('set-contact-btn').textContent = t('confirm_code');
    return;
  }
  const input = $('set-contact-code').value.trim();
  if(input !== contactCodeState.code) return err('set-contact-err', t('invalid_code'));
  const users = DB.users; const acc = users.find(x=>x.id===u.id);
  acc.contact = contactCodeState.contact;
  DB.users = users; await DB.flush();
  $('set-contact-cur').textContent = acc.contact;
  $('set-contact-code-wrap').style.display = 'none';
  $('set-contact-btn').textContent = t('send_code');
  contactCodeState = null;
  alert(t('contact_changed'));
}
async function changePassword(){
  err('set-pass-err','');
  const u = me(); if(!u) return;
  const cur = $('set-pass-cur').value;
  const np = $('set-pass-new').value;
  const np2 = $('set-pass-new2').value;
  if(cur !== u.pass) return err('set-pass-err', t('cur_pass_wrong'));
  if(np.length < 6) return err('set-pass-err', t('pass_short'));
  if(np !== np2) return err('set-pass-err', t('pass_mismatch'));
  const users = DB.users; const acc = users.find(x=>x.id===u.id);
  acc.pass = np;
  DB.users = users; await DB.flush();
  err('set-pass-err',''); alert(t('pass_changed'));
}
function setPrivacy(k, v){
  const u = me(); if(!u) return;
  const users = DB.users; const acc = users.find(x=>x.id===u.id);
  acc.privacy = acc.privacy || {};
  acc.privacy[k] = v;
  DB.users = users;
  const seg = (id, val) => { document.querySelectorAll(`#${id} button`).forEach(b=>b.classList.toggle('on', b.dataset.v===val)); };
  seg('seg-'+k, v);
  DB.flush();
}
function setFontSize(v){ DB.fontSize = v; applyFontSize(); DB.flush(); document.querySelectorAll('#seg-font button').forEach(b=>b.classList.toggle('on', b.dataset.v===v)); }
function setWallpaper(v){ DB.wallpaper = v; applyWallpaper(); DB.flush(); document.querySelectorAll('#seg-wallpaper button').forEach(b=>b.classList.toggle('on', b.dataset.v===v)); }
function setAutoLoad(v){ DB.autoLoad = v; DB.flush(); document.querySelectorAll('#seg-autoload button').forEach(b=>b.classList.toggle('on', b.dataset.v===v)); }
function toggleSound(){ DB.mute = $('set-sound').checked ? '0' : '1'; applyMute(); DB.flush(); }
function toggleNotifSetting(){ DB.notif = $('set-notif').checked ? '1' : '0'; DB.flush(); }
function toggleDarkSetting(){ DB.theme = $('set-dark').checked ? 'dark' : 'light'; applyTheme(); DB.flush(); }
function toggleEncryptionAll(){ DB.encryption = $('set-encrypt-all').checked ? '1' : '0'; DB.flush(); }
function toggleClickOpen(){ DB.clickOpen = $('set-clickopen').checked ? '1' : '0'; DB.flush(); }
function toggleChatEncryption(){
  if(!currentChatId) return;
  const map = DB.encryptedChats || {};
  map[currentChatId] = $('set-encrypt-chat').checked ? '1' : '0';
  DB.encryptedChats = map; DB.flush();
}
function chatPrefsOf(cid){ DB.chatPrefs = DB.chatPrefs || {}; return DB.chatPrefs[cid] = DB.chatPrefs[cid] || {}; }
function toggleChatMute(){ if(!currentChatId) return; const p=chatPrefsOf(currentChatId); p.mute=$('set-mute-chat').checked?'1':'0'; DB.flush(); }
function toggleChatPin(){ if(!currentChatId) return; const p=chatPrefsOf(currentChatId); p.pin=$('set-pin-chat').checked?'1':'0'; DB.flush(); renderList(); }
function openProfileSettings(){
  const cid = currentChatId;
  if(!cid) return;
  const enc = DB.encryptedChats?.[cid] === '1' || DB.encryption === '1';
  $('set-encrypt-chat').checked = enc;
  const prefs = DB.chatPrefs?.[cid] || {};
  $('set-mute-chat').checked = prefs.mute === '1';
  $('set-pin-chat').checked = prefs.pin === '1';
  $('profile-settings-modal').classList.add('open');
}

/* ---------- Восстановление ---------- */
function openForgot(){ forgotContact=null;forgotCode=null;forgotAttempts=0;forgotCodeAt=0;$('forgot-error').textContent='';$('forgot-contact').value='';$('forgot-code').value='';$('forgot-newpass').value='';$('forgot-modal').classList.add('open'); }
function closeForgot(){forgotContact=null;forgotCode=null;forgotAttempts=0;forgotCodeAt=0;$('forgot-modal').classList.remove('open');}
function forgotSendCode(){
  err('forgot-error','');
  const v = normContact($('forgot-contact').value);
  const u = DB.users.find(x=>normContact(x.contact)===v || x.nick===v.toLowerCase());
  if(!u) return err('forgot-error', t('user_not_found'));
  forgotContact = u.id;
  forgotCode = makeVerificationCode();
  forgotCodeAt = Date.now();
  forgotAttempts = 0;
  setTimeout(()=>alert(`[${t('sms_simulation')}]\n${t('recovery_code')} ${forgotCode}`), 250);
}
async function forgotReset(){
  err('forgot-error','');
  if(!forgotContact || !forgotCode) return err('forgot-error', t('get_code_first'));
  if(Date.now()-forgotCodeAt>VERIFICATION_TTL){
    forgotCode=null;forgotContact=null;forgotAttempts=0;
    return err('forgot-error',t('code_expired'));
  }
  if(forgotAttempts>=MAX_CODE_ATTEMPTS) return err('forgot-error',t('too_many_attempts'));
  if($('forgot-code').value.trim() !== forgotCode){
    forgotAttempts++;
    return err('forgot-error',forgotAttempts>=MAX_CODE_ATTEMPTS?t('too_many_attempts'):t('invalid_code'));
  }
  const np = $('forgot-newpass').value;
  if(np.length < 8) return err('forgot-error', t('pass_8'));
  // Local encrypted messages are derived from the old password. Never reset it
  // here if doing so would make those messages permanently unreadable.
  if((DB.encryption==='1'||Object.values(DB.encryptedChats||{}).some(v=>v==='1')) && hasEncryptedMessages()){
    return err('forgot-error',t('recovery_encrypted_block'));
  }
  const users = DB.users; const u = users.find(x=>x.id===forgotContact);
  if(!u) return err('forgot-error',t('user_not_found'));
  u.pass = np;
  DB.users = users;
  await DB.flush();
  forgotCode=null;forgotContact=null;forgotAttempts=0;forgotCodeAt=0;
  $('forgot-modal').classList.remove('open');
  alert(t('pass_changed_login'));
}
function sendSupport(){
  const text = $('support-text').value.trim();
  if(!text) return;
  ensureSupportChat();
  pushMessage(supportChatId(), {id:'m'+Date.now(), from:DB.session, text, ts:Date.now(), reactions:{}});
  $('support-text').value = '';
  $('support-modal').classList.remove('open');
  alert(t('ticket_sent'));
}

/* ---------- Удаление чата ---------- */
function askDeleteChat(){ $('dc-title').textContent = t('del_chat_title'); $('dc-note').textContent = ''; $('delchat-modal').classList.add('open'); }
function closeChatDeleteModal(){ $('delchat-modal').classList.remove('open'); }
async function deleteChatForMe(){ if(!currentChatId) return; const h = DB.hiddenChats; h[DB.session] = [...(h[DB.session]||[]), currentChatId]; DB.hiddenChats = h; closeChatDeleteModal(); openMain(); }
async function deleteChatForAll(){
  if(!currentChatId) return;
  const cid=currentChatId;
  const chats=DB.chats;
  delete chats[cid];
  DB.chats=chats;
  await IDB.deleteChat(cid);
  await DB.flush();
  closeChatDeleteModal();
  openMain();
}

/* ---------- Drawer ---------- */
function toggleDrawer(){ const d = $('main-drawer'); if(d) d.classList.toggle('open'); }
// On desktop the header shortcut opens the account profile; on phones it opens the navigation drawer.
function handleMainMenu(){ if(isDesktop()) openMyProfile(); else toggleDrawer(); }

async function announceIncoming(){
  let soundChat=null, soundSender=null;
  for (const [cid,msgs] of Object.entries(DB.chats)){
    if(!amIParticipant(cid)) continue;
    for (const m of msgs){
      if(knownMsgIds.has(m.id)) continue;
      knownMsgIds.add(m.id);
      if(m.from && m.from!==DB.session && !m.system && Date.now()-m.ts<20000
        && DB.chatPrefs?.[cid]?.mute!=='1' && !myHidden().includes(cid)){
        soundChat=cid; soundSender=m.from;
      }
    }
  }
  if(soundChat){
    playNotifSound();
    if (typeof showToast === 'function'){
      const u=DB.users.find(x=>x.id===soundSender);
      showToast(u||{name:t('user')}, t('new_messages'));
    }
    if (document.hidden && 'Notification' in window && Notification.permission==='granted'){
      try {
        const u=DB.users.find(x=>x.id===soundSender);
        new Notification('MainLand', { body: (u ? u.name + ' · ' : '') + t('new_messages') });
      } catch(e) {}
    }
  }
}
/* ---------- Таймеры ---------- */
function startTimers(){
  if (incomingTimer) clearInterval(incomingTimer);
  incomingTimer = setInterval(async () => {
    ping();
    await processScheduled();
    await expireMessages();
    tickTTLBadges();
    renderList();
    updateTabBadge();
    await announceIncoming();
  }, 1000);
}
async function expireMessages(){
  let changed = false;
  const chats = DB.chats;
  for (const [cid, msgs] of Object.entries(chats)) {
    const filtered = msgs.filter(m => !(m.ttl && !m.deletedForAll && messageIsExpired(m)));
    if (filtered.length !== msgs.length) { chats[cid] = filtered; changed = true; }
  }
  if (changed) { DB.chats = chats; await DB.flush(); if (currentChatId) renderMessages(); renderList(); }
}

/* ---------- Лайтбокс ---------- */
function findMsgChat(mid){
  if ((DB.chats[currentChatId]||[]).some(x=>x.id===mid)) return currentChatId;
  for (const [cid,msgs] of Object.entries(DB.chats)) if (msgs.some(x=>x.id===mid)) return cid;
  return currentChatId;
}
function buildLbItems(cid){
  const items=[];
  for (const m of (DB.chats[cid]||[])){
    if (!m || m.system || m.deletedForAll || (m.deletedFor||[]).includes(DB.session)) continue;
    if (Array.isArray(m.attachments)){
      m.attachments.forEach((a,i)=>{ if(a&&a.media) items.push({mid:m.id,idx:i,media:a.media,mediaType:a.mediaType,fileName:a.fileName}); });
    } else if (m.media && (m.mediaType==='image'||m.mediaType==='video'||m.mediaType==='videocircle')){
      items.push({mid:m.id,idx:0,media:m.media,mediaType:m.mediaType==='image'?'image':'video',fileName:m.fileName});
    }
  }
  return items;
}
function renderLb(){
  const item = currentLbItems[currentLbIndex];
  if (!item) return closeLightbox();
  const wrap = $('lb-media-wrap');
  wrap.innerHTML = item.mediaType === 'video'
    ? `<video src="${item.media}" controls autoplay></video>`
    : `<img src="${item.media}">`;
  const ttl = $('lb-title'); if (ttl) ttl.textContent = item.fileName || '';
  const eb = $('lb-edit-btn');
  if (eb) eb.style.display = item.mediaType === 'image' ? '' : 'none';
}
async function openLightbox(mid, idx){
  currentLbChatId = findMsgChat(mid);
  let msgs = DB.chats[currentLbChatId] || [];
  const enc = DB.encryption==='1' || (DB.encryptedChats||{})[currentLbChatId]==='1';
  if (enc) { try { msgs = await Promise.all(msgs.map(m => decryptMessageFields(m))); } catch(e) {} }
  currentLbItems = [];
  for (const m of msgs){
    if (!m || m.system || m.deletedForAll || (m.deletedFor||[]).includes(DB.session)) continue;
    if (Array.isArray(m.attachments)){
      m.attachments.forEach((a,i)=>{ if(a&&a.media) currentLbItems.push({mid:m.id,idx:i,media:a.media,mediaType:a.mediaType,fileName:a.fileName}); });
    } else if (m.media && (m.mediaType==='image'||m.mediaType==='video'||m.mediaType==='videocircle')){
      currentLbItems.push({mid:m.id,idx:0,media:m.media,mediaType:m.mediaType==='image'?'image':'video',fileName:m.fileName});
    }
  }
  currentLbIndex = currentLbItems.findIndex(it => it.mid === mid && it.idx === (idx||0));
  if (currentLbIndex < 0) currentLbIndex = 0;
  if (!currentLbItems.length) return;
  renderLb();
  const lb = $('lightbox'); if (lb) lb.classList.add('open');
  document.body.classList.add('lb-open');
}
function closeLightbox(e){
  if (e && e.target !== e.currentTarget) return;
  if (typeof closeEditor === 'function') closeEditor();
  const lb = $('lightbox'); if (lb) lb.classList.remove('open');
  document.body.classList.remove('lb-open');
  const wrap = $('lb-media-wrap'); if (wrap) wrap.innerHTML = '';
  currentLbItems = []; currentLbIndex = 0; currentLbChatId = null;
}
function lightboxNav(dir){
  if (!currentLbItems.length) return;
  currentLbIndex = (currentLbIndex + dir + currentLbItems.length) % currentLbItems.length;
  renderLb();
}
(function bindLbSwipe(){
  const el = $('lb-media-wrap'); if (!el) return;
  let x0 = null;
  el.addEventListener('touchstart', e => { x0 = e.changedTouches[0].screenX; }, {passive:true});
  el.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].screenX - x0; x0 = null;
    if (Math.abs(dx) > 45) lightboxNav(dx < 0 ? 1 : -1);
  }, {passive:true});
})();
(function bindLbKeys(){
  document.addEventListener('keydown', e => {
    const lb = $('lightbox');
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') lightboxNav(-1);
    else if (e.key === 'ArrowRight') lightboxNav(1);
    else if (e.key === 'Escape') closeLightbox();
  });
})();

function downloadMedia(){ const wrap = $('lb-media-wrap'); const el = wrap.querySelector('img,video'); if(!el) return; const a = document.createElement('a'); a.href = el.src; a.download = 'media'; a.click(); }
function findInChat(){ closeLightbox(); }

/* ---------- Resize ---------- */
window.addEventListener('resize', () => {
  if (!DB.session) { document.body.classList.remove('app-ready', 'chat-open'); return; }
  if (isDesktop()) {
    document.body.classList.add('app-ready');
    if (currentChatId) document.body.classList.add('chat-open');
    else document.body.classList.remove('chat-open');
    document.querySelectorAll('.screen').forEach(s => {
      if (s.id === 'scr-settings' || s.id === 'scr-profile') return;
      s.classList.remove('active');
    });
  } else {
    document.body.classList.remove('app-ready');
    const openModal = $('scr-settings').classList.contains('active') ? 'scr-settings'
      : $('scr-profile').classList.contains('active') ? 'scr-profile' : null;
    if (openModal) showScreen(openModal);
    else if (currentChatId) showScreen('scr-chat');
    else showScreen('scr-main');
  }
});

/* ============================================================
   Инициализация
   ============================================================ */

(async function init(){
  await DB.init();
  applyTheme(); applyMute(); applyFontSize(); applyWallpaper();
  setLanguage(DB.language || 'ru');
  initAuthLocale();
  bindLoginButton();
  const validSession = (sid) => sid && DB.users.find(u => u.id === sid && !u.deleted);
  if (validSession(DB.session)) {
    await initEncryption(me()?.pass || '');
    await enterApp();
  } else {
    const fb = localStorage.getItem('ml_session_fallback');
    if (validSession(fb)) {
      DB.session = fb;
      await initEncryption(me()?.pass || '');
      await enterApp();
    } else {
      DB.session = null;
      localStorage.removeItem('ml_session_fallback');
      document.body.classList.remove('app-ready','chat-open');
      showScreen('scr-login');
    }
  }
})();
