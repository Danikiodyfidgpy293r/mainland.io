/* i18n.js — словари RU/EN и переключение языка. Подключается ПЕРВЫМ. */
const TRANSLATIONS = {
  ru: {
    login_title: "Вход в Mainland", login_hint: "Введите номер телефона", or_qr: "или войдите по QR-коду",
    cont: "Продолжить", to_reg: "Регистрация", have_acc: "Уже есть аккаунт? Войти",
    reg_title: "Регистрация", reg_step1: "Шаг 1. Телефон", reg_step2: "Шаг 2. Код из SMS", reg_step3: "Шаг 3. Как вас зовут",
    get_code: "Получить код", enter_code: "Введите 5-значный код", code_hint: "Демо-код: 12345", check: "Проверить",
    name_ph: "Ваше имя", finish: "Готово", wrong_code: "Неверный код", short_phone: "Слишком короткий номер",
    no_acc: "Аккаунт не найден — зарегистрируйтесь",
    type_msg: "Сообщение…",
    ttl_menu: "Таймер самоуничтожения", ttl_none: "Без таймера", ttl_20s: "20 сек", ttl_1m: "1 мин",
    ttl_5m: "5 мин", ttl_1h: "1 час", ttl_1d: "1 день",
    rec_paused: "Пауза", rec_send: "Отправить", rec_cancel: "Отменить", rec_swipe: "← смахните для отмены",
    rec_denied: "Нет доступа к микрофону/камере",
    transcript_btn: "Т", transcript_title: "Расшифровка", no_transcript: "Расшифровка недоступна",
    profile: "Профиль", settings: "Настройки", menu_more: "Ещё", logout: "Выйти", logout_q: "Выйти из аккаунта?",
    devices_title: "💻 Подключённые устройства", devices_hint: "Пока нет подключённых устройств",
    terminate_q: "Завершить сеанс на этом устройстве?", terminate: "Завершить", device_now: "Это устройство",
    mute_chat: "🔕 Отключить уведомления", unmute_chat: "🔔 Включить уведомления",
    pin_chat: "📌 Закрепить сверху", unpin_chat: "📌 Открепить",
    new_poll: "Новый опрос", poll_q: "Вопрос", poll_o: "Вариант", poll_add_opt: "＋ вариант", poll_create: "Создать", votes: "голосов",
    edit_title: "Редактор фото", rotate_l: "Повернуть влево", rotate_r: "Повернуть вправо",
    flip_h: "Отразить ↔", flip_v: "Отразить ↕",
    brightness: "Яркость", contrast: "Контраст", saturation: "Насыщенность",
    f_original: "Оригинал", f_gray: "Ч/Б", f_sepia: "Сепия", f_invert: "Инверсия",
    reset_edits: "Сбросить", done: "Готово", cancel: "Отмена", apply_crop: "Обрезать",
    qr_title: "QR-вход", qr_hint: "Отсканируйте код на другом устройстве", qr_refresh: "Обновить", qr_expired: "Код истёк — обновите",
    back: "Назад", you: "Вы", notes_chat: "Заметки", bot_chat: "Эхо-бот", friend_chat: "Алекс",
    bot_replies: ["Принято!", "Интересно 👀", "Согласен", "Расскажи подробнее", "Ха! Точно."],
    stickers: "Стикеры", sticker_one: "Стикер", store_tab: "Магазин", my_tab: "Мои",
    install: "Установить пакет", installed_ok: "Установлено ✓", uninstall: "Удалить пакет",
    create_pack: "Свой пакет", pack_name: "Название пакета", add_stickers: "＋ добавить стикеры", save_pack: "Сохранить пакет",
    lim_packs: "Максимум 3 своих пакета", lim_per_pack: "В пакете максимум 10 стикеров",
    lim_size: "Файл больше 256 КБ не подойдёт", lim_type: "Поддерживаются PNG, JPEG, GIF, WEBP",
    lim_total: "Лимит пользовательских стикеров исчерпан",
    drag_here: "Отпустите файл, чтобы отправить", notify_new: "Новое сообщение",
    file_big: "Файл больше 5 МБ не отправится", welcome: "Добро пожаловать в Mainland 👋",
    search_chats: "Поиск чатов", code_picker: "Выбор страны", search_country: "Поиск страны или кода",
    sent_img: "📷 Фото", sent_voice: "🎤 Голосовое", sent_video: "🎥 Видео", sent_poll: "📊 Опрос", img_edited: "Изображение отредактировано",
    voice: "Голосовое", video: "Видеосообщение", empty_chat: "Сообщений пока нет — напишите первым",
    slow_mode_wait: "Подождите немного", no_results: "Ничего не найдено"
  },
  en: {
    login_title: "Sign in to Mainland", login_hint: "Enter your phone number", or_qr: "or sign in with QR code",
    cont: "Continue", to_reg: "Sign up", have_acc: "Already have an account? Sign in",
    reg_title: "Sign up", reg_step1: "Step 1. Phone", reg_step2: "Step 2. SMS code", reg_step3: "Step 3. Your name",
    get_code: "Get code", enter_code: "Enter the 5-digit code", code_hint: "Demo code: 12345", check: "Check",
    name_ph: "Your name", finish: "Done", wrong_code: "Wrong code", short_phone: "Phone number is too short",
    no_acc: "Account not found — please sign up",
    type_msg: "Message…",
    ttl_menu: "Self-destruct timer", ttl_none: "No timer", ttl_20s: "20 sec", ttl_1m: "1 min",
    ttl_5m: "5 min", ttl_1h: "1 hour", ttl_1d: "1 day",
    rec_paused: "Paused", rec_send: "Send", rec_cancel: "Cancel", rec_swipe: "← swipe left to cancel",
    rec_denied: "No microphone/camera access",
    transcript_btn: "T", transcript_title: "Transcript", no_transcript: "Transcript unavailable",
    profile: "Profile", settings: "Settings", menu_more: "More", logout: "Log out", logout_q: "Log out of your account?",
    devices_title: "💻 Connected devices", devices_hint: "No connected devices yet",
    terminate_q: "End session on this device?", terminate: "Terminate", device_now: "This device",
    mute_chat: "🔕 Mute notifications", unmute_chat: "🔔 Unmute notifications",
    pin_chat: "📌 Pin to top", unpin_chat: "📌 Unpin",
    new_poll: "New poll", poll_q: "Question", poll_o: "Option", poll_add_opt: "＋ option", poll_create: "Create", votes: "votes",
    edit_title: "Photo editor", rotate_l: "Rotate left", rotate_r: "Rotate right",
    flip_h: "Flip ↔", flip_v: "Flip ↕",
    brightness: "Brightness", contrast: "Contrast", saturation: "Saturation",
    f_original: "Original", f_gray: "B&W", f_sepia: "Sepia", f_invert: "Invert",
    reset_edits: "Reset", done: "Done", cancel: "Cancel", apply_crop: "Crop",
    qr_title: "QR login", qr_hint: "Scan this code from another device", qr_refresh: "Refresh", qr_expired: "Code expired — refresh",
    back: "Back", you: "You", notes_chat: "Notes", bot_chat: "Echo bot", friend_chat: "Alex",
    bot_replies: ["Got it!", "Interesting 👀", "Agreed", "Tell me more", "Ha! Exactly."],
    stickers: "Stickers", sticker_one: "Sticker", store_tab: "Store", my_tab: "My",
    install: "Install pack", installed_ok: "Installed ✓", uninstall: "Remove pack",
    create_pack: "Custom pack", pack_name: "Pack name", add_stickers: "＋ add stickers", save_pack: "Save pack",
    lim_packs: "Max 3 custom packs", lim_per_pack: "Max 10 stickers per pack",
    lim_size: "Files over 256 KB are not accepted", lim_type: "PNG, JPEG, GIF, WEBP only",
    lim_total: "Custom sticker limit reached",
    drag_here: "Drop file to send", notify_new: "New message",
    file_big: "Files over 5 MB cannot be sent", welcome: "Welcome to Mainland 👋",
    search_chats: "Search chats", code_picker: "Choose country", search_country: "Search country or code",
    sent_img: "📷 Photo", sent_voice: "🎤 Voice message", sent_video: "🎥 Video", sent_poll: "📊 Poll", img_edited: "Image edited",
    voice: "Voice message", video: "Video message", empty_chat: "No messages yet — be the first",
    slow_mode_wait: "Please wait a bit", no_results: "Nothing found"
  }
};

let currentLang = 'ru';

function mlAll(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

function t(key) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.ru;
  const v = dict[key] != null ? dict[key] : TRANSLATIONS.ru[key];
  return v != null ? v : key;
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  mlAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  mlAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
  mlAll('.lang-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.lang === currentLang); });
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  try { localStorage.setItem('ml_lang', lang); } catch (e) {}
  if (typeof DB !== 'undefined' && DB) { DB.language = lang; if (typeof saveDB === 'function') saveDB(); }
  applyLanguage();
}

(function initLang() {
  try {
    const s = localStorage.getItem('ml_lang');
    if (s && TRANSLATIONS[s]) currentLang = s;
    else if (navigator.language && navigator.language.slice(0, 2) === 'en') currentLang = 'en';
  } catch (e) {}
})();