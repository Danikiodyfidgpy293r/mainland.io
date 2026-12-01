/* auth.js — вход и регистрация (отдельная страница auth.html) */
'use strict';

const COUNTRY_CODES = [
  ['🇷🇺','Россия','+7'],['🇺🇦','Украина','+380'],['🇧🇾','Беларусь','+375'],['🇰🇿','Казахстан','+7'],
  ['🇺🇿','Узбекистан','+998'],['🇰🇬','Кыргызстан','+996'],['🇹🇯','Таджикистан','+992'],['🇹🇲','Туркменистан','+993'],
  ['🇦🇿','Азербайджан','+994'],['🇦🇲','Армения','+374'],['🇬🇪','Грузия','+995'],['🇲🇩','Молдова','+373'],
  ['🇹🇷','Турция','+90'],['🇩🇪','Германия','+49'],['🇫🇷','Франция','+33'],['🇬🇧','Великобритания','+44'],
  ['🇮🇹','Италия','+39'],['🇪🇸','Испания','+34'],['🇵🇹','Португалия','+351'],['🇳🇱','Нидерланды','+31'],
  ['🇧🇪','Бельгия','+32'],['🇸🇪','Швеция','+46'],['🇳🇴','Норвегия','+47'],['🇩🇰','Дания','+45'],
  ['🇫🇮','Финляндия','+358'],['🇵🇱','Польша','+48'],['🇨🇿','Чехия','+420'],['🇸🇰','Словакия','+421'],
  ['🇦🇹','Австрия','+43'],['🇨🇭','Швейцария','+41'],['🇷🇴','Румыния','+40'],['🇬🇷','Греция','+30'],
  ['🇭🇺','Венгрия','+36'],['🇧🇬','Болгария','+359'],['🇷🇸','Сербия','+381'],['🇭🇷','Хорватия','+385'],
  ['🇮🇱','Израиль','+972'],['🇦🇪','ОАЭ','+971'],['🇸🇦','Саудовская Аравия','+966'],['🇮🇳','Индия','+91'],
  ['🇨🇳','Китай','+86'],['🇯🇵','Япония','+81'],['🇰🇷','Южная Корея','+82'],['🇺🇸','США','+1'],
  ['🇨🇦','Канада','+1'],['🇲🇽','Мексика','+52'],['🇧🇷','Бразилия','+55'],['🇦🇷','Аргентина','+54'],
  ['🇦🇺','Австралия','+61']
];

const DBK = 'ml_db', SESSK = 'ml_session';
function loadDB() { try { return JSON.parse(localStorage.getItem(DBK)) || {}; } catch (e) { return {}; } }
function saveDB(db) { try { localStorage.setItem(DBK, JSON.stringify(db)); } catch (e) {} }

let selCountry = { code: '+7', flag: '🇷🇺', name: 'Россия' };
let regCode = '', regName = '';

function gotoChat() { try { location.replace('chat.html'); } catch (e) { location.href = 'chat.html'; } }

function initAuth() {
  const s = localStorage.getItem(SESSK);
  const db = loadDB();
  if (s && db.users && db.users[s]) { gotoChat(); return; }
  try { const c = JSON.parse(localStorage.getItem('ml_country') || 'null'); if (c) selCountry = c; } catch (e) {}
  applyLanguage();
  updCountryBtn();
}

function updCountryBtn() {
  const f = document.getElementById('country-flag'), c = document.getElementById('country-code');
  if (f) f.textContent = selCountry.flag;
  if (c) c.textContent = selCountry.code;
}

function normLoginInput(v) { return (v || '').replace(/[^0-9+]/g, ''); }
function phoneLoginKey(p) {
  let n = normLoginInput(p);
  if (!n.startsWith('+')) n = selCountry.code + n;
  return n;
}

/* ---------- вход ---------- */
function doLogin() {
  const raw = document.getElementById('login-phone').value.trim();
  if (raw.replace(/\D/g, '').length < 7) { toast(t('short_phone')); return; }
  const key = phoneLoginKey(raw);
  const db = loadDB();
  if (db.users && db.users[key]) {
    db.me = key; saveDB(db);
    localStorage.setItem(SESSK, key);
    gotoChat();
  } else {
    toast(t('no_acc'));
    showReg();
    const rp = document.getElementById('reg-phone');
    if (rp) rp.value = raw;
  }
}

/* ---------- регистрация ---------- */
function showReg() {
  document.getElementById('auth-login').classList.add('hidden');
  document.getElementById('auth-reg').classList.remove('hidden');
  showRegStep(1);
}
function showLogin() {
  document.getElementById('auth-reg').classList.add('hidden');
  document.getElementById('auth-login').classList.remove('hidden');
}
function showRegStep(n) {
  [1, 2, 3].forEach(i => {
    const el = document.getElementById('reg-step' + i);
    if (el) el.classList.toggle('hidden', i !== n);
  });
}
function getRegCode() {
  const raw = document.getElementById('reg-phone').value.trim();
  if (raw.replace(/\D/g, '').length < 7) { toast(t('short_phone')); return; }
  regCode = '12345';
  showRegStep(2);
}
function checkRegCode() {
  const v = (document.getElementById('reg-code').value || '').trim();
  if (v !== regCode) { toast(t('wrong_code')); return; }
  showRegStep(3);
}
function finishReg() {
  const name = (document.getElementById('reg-name').value || '').trim() || 'User';
  const raw = document.getElementById('reg-phone').value.trim();
  const key = phoneLoginKey(raw);
  const db = loadDB();
  db.users = db.users || {};
  if (!db.users[key]) {
    const colors = ['#e17076', '#7bc862', '#e5ca77', '#65aadd', '#a695e7', '#ee7aae'];
    db.users[key] = {
      id: key, phone: key, name: name,
      color: colors[Math.floor(Math.random() * colors.length)],
      packs: []
    };
  }
  db.me = key; saveDB(db);
  localStorage.setItem(SESSK, key);
  gotoChat();
}

/* ---------- QR-вход ---------- */
function showQR() {
  document.getElementById('auth-login').classList.add('hidden');
  document.getElementById('auth-qr').classList.remove('hidden');
  initQRLogin();
}
function hideQR() {
  document.getElementById('auth-qr').classList.add('hidden');
  document.getElementById('auth-login').classList.remove('hidden');
}

/* ---------- выбор страны ---------- */
function showCountryPicker() {
  const m = document.getElementById('country-modal');
  m.classList.add('open');
  filterCountries();
}
function closeCountryPicker() {
  document.getElementById('country-modal').classList.remove('open');
}
function filterCountries() {
  const q = (document.getElementById('country-search').value || '').toLowerCase().trim();
  const list = document.getElementById('countries-list');
  const items = COUNTRY_CODES.filter(c => !q || c[1].toLowerCase().includes(q) || c[2].includes(q));
  list.innerHTML = items.length ? items.map(c =>
    '<div class="country-row" onclick="chooseCountry(\'' + c[2] + '\')">' +
    '<span class="cf">' + c[0] + '</span><span class="cn">' + esc(c[1]) + '</span><span class="cc">' + c[2] + '</span></div>'
  ).join('') : '<div class="muted">' + t('no_results') + '</div>';
}
function chooseCountry(code) {
  const c = COUNTRY_CODES.find(x => x[2] === code);
  if (c) {
    selCountry = { code: c[2], flag: c[0], name: c[1] };
    try { localStorage.setItem('ml_country', JSON.stringify(selCountry)); } catch (e) {}
    updCountryBtn();
  }
  closeCountryPicker();
}

document.addEventListener('DOMContentLoaded', initAuth);