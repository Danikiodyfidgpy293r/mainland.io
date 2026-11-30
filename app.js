let currentLbChatId = null;
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;
/* ============================================================
   I18N (Локализация)
   ============================================================ */
const TRANSLATIONS = {
  ru: {
    welcome_back:"С возвращением!", login:"Вход", phone_or_email:"Номер телефона или email", password:"Пароль", login_btn:"Войти", forgot_pass:"Забыли пароль?", no_account:"Нет аккаунта?", register:"Зарегистрироваться",
    step1:"Шаг 1 из 3", your_phone:"Ваш номер или почта", phone_or_email_req:"Номер телефона (обязательно) или почта", send_code:"Отправить код", have_account:"Уже есть аккаунт?",
    step2:"Шаг 2 из 3", enter_code:"Введите код", code_sent_to:"Код отправлен на", demo_code:"Демо-код:", code:"Код подтверждения", confirm:"Подтвердить", resend_code:"Отправить код повторно",
    step3:"Шаг 3 из 3", almost_done:"Почти готово", nickname:"Никнейм (уникальный)", name:"Ваше имя", create_pass:"Придумайте пароль (мин. 6 символов)", repeat_pass:"Повторите пароль", create_acc:"Создать аккаунт",
    my_profile:"👤 Мой профиль / QR", settings:"⚙️ Настройки", support:"Техническая поддержка", logout:"↪ Выйти",
    chats:"💬 Чаты", contacts:"👥 Контакты", search:"🔍 Поиск", search_placeholder:"Найти по нику, имени или номеру...", create_group:"＋ Создать группу", create_channel:"＋ Создать канал",
    msg_placeholder:"Сообщение...", cancel:"Отмена", close:"Закрыть", create:"Создать", join:"Вступить", done:"Готово", send:"Отправить", confirm_change:"Подтвердить и сменить пароль",
    profile:"👤 Профиль", avatar_hint:"Нажмите на фото,<br>чтобы сменить аватарку", about:"О себе", save_profile:"Сохранить профиль",
    contact:"📱 Контакт", current:"Текущий:", new_contact:"Новый номер или email",
    security:"🔒 Безопасность", cur_pass:"Текущий пароль", new_pass:"Новый пароль", repeat_new_pass:"Повторите новый пароль", change_pass:"Сменить пароль",
    privacy:"🔐 Конфиденциальность", who_find:"Кто может меня найти в поиске", who_lastseen:"Кто видит «был(а) в сети»", who_groups:"Кто может добавлять меня в группы", all:"Все", none:"Никто",
    appearance:"💬 Оформление чата", font_size:"Размер шрифта", small:"Маленький", medium:"Средний", large:"Большой", wallpaper:"Обои чата", default:"Стандарт", dark:"Тёмные", pattern:"Узор",
    notifications:"🔔 Уведомления и оформление", sound_notif:"🔊 Звук уведомлений", browser_notif:"🖥 Браузерные уведомления", dark_theme:"🌙 Тёмная тема", encryption:"🔐 Шифрование данных",
    data_memory:"📁 Данные и память", autoload:"Автозагрузка медиа", never:"Никогда", wifi:"По Wi-Fi", always:"Всегда", click_open:"🔍 Открывать фото при нажатии",
    language:"🌐 Язык", open_support:"Открыть чат поддержки", write_ticket:"Написать обращение",
    account:"⚙️ Аккаунт", delete_acc_note:"После удаления аккаунт можно восстановить в течение <b>5 дней</b>, войдя снова.", delete_acc:"🗑 Удалить аккаунт",
    media:"🖼 Медиа", voice:"🎤 Голосовые", files:"📁 Файлы", links:"🔗 Ссылки", open_chat:"💬 Открыть чат",
    fwd_msg:"Переслать сообщение", del_msg:"Удалить сообщение?", del_for_all:"🗑 Удалить у всех", del_for_me:"Удалить у себя", del_chat_title:"Удалить чат?", del_chat_all:"🗑 Удалить у всех — чат исчезнет у обоих",
    title_label:"Название", private_hint:"🔒 Приватный — скрыть из поиска", add_members:"Добавить участников",
    rec_hint:"Зажмите 🎤/🎥 — запись.", attach:"Прикрепить", location:"Карта", other:"Другое", poll:"Опрос",
    sending:"Отправка", schedule:"🗓 Отправить по расписанию", silent:"🔕 Отправить бесшумно",
    restore_acc:"Восстановление аккаунта", restore_note:"Подтвердите владение аккаунтом кодом.", get_code:"Получить код", new_pass_8:"Новый пароль (от 8 символов)",
    support_private:"Обращения видны только вам.", recovery_code:"Демо-код восстановления: ", recovery_encrypted_block:"Сброс остановлен: в локальных данных есть зашифрованные сообщения. Без прежнего пароля или серверного ключа восстановления они станут недоступны.", cannot_send_deleted:"Нельзя отправить сообщение удалённому аккаунту.", send_to_support:"Отправить в чат поддержки", go_to_support:"Перейти в чат поддержки",
    caption:"Подпись к медиа (необязательно)", no_caption:"Без подписи", qr:"QR-код",
    
    hidden_privacy: "скрыто настройками приватности", last_seen: "был(а) в сети",
    sms_simulation: "СИМУЛЯЦИЯ SMS/EMAIL API", sent_to: "успешно отправлен на",
    real_phone_err: "Введите реальный номер телефона (например, +7 999 123-45-67) или email.",
    contact_deleted: "Этот контакт принадлежал удалённому аккаунту.", contact_exists: "Этот контакт уже зарегистрирован.",
    invalid_code: "Неверный код.", nick_err: "Ник: мин. 3 символа, латиница/цифры/_/.", nick_taken: "Этот никнейм занят.",
    name_req: "Укажите имя.", pass_short: "Пароль короче 6 символов.", pass_mismatch: "Пароли не совпадают.",
    contact_req: "Контакт не указан.", login_pass_req: "Введите логин и пароль.", invalid_login: "Неверный логин или пароль.",
    acc_deleted: "Аккаунт был удалён.", reason: "Причина", no_reason: "не указана", can_restore: "Можно восстановить", days: "дн.",
    restore_q: "Восстановить?", acc_deleted_long: "Аккаунт удалён более 5 дней назад.",
    del_reason_prompt: "Укажите причину удаления — она будет видна другим пользователям:", reason_req: "Причина не указана — удаление отменено.",
    del_acc_confirm: "Удалить аккаунт?\n\nВ течение 5 дней его можно восстановить, войдя снова.", acc_deleted_alert: "Аккаунт удалён.",
    support_welcome: "Это ваш личный чат поддержки. Опишите проблему или пожелание.", describe_problem: "Опишите проблему...",
    msg_deleted: "Сообщение удалено", attachments: "влож.", video: "Видео", photo: "Фото", document: "Документ", download: "Скачать",
    first_msg: "Напишите первое сообщение 👋", edited: "изменено", forwarded: "Пересланное", user: "Пользователь", you: "Вы",
    schedule_prompt: "Когда отправить? YYYY-MM-DD HH:MM", future_date: "Укажите будущую дату.", enter_msg: "Введите сообщение.",
    scheduled: "Запланировано", will_be_sent: "Будет отправлено", scan_to_find: "Отсканируйте, чтобы найти", nick_copied: "Ник скопирован: ", copy_nick: "Скопируйте ник:",
    cannot_send: "Невозможно отправить.", no_record_support: "Запись не поддерживается.", no_mic: "Нет доступа к микрофону (нужен HTTPS).", no_cam: "Нет доступа к камере (нужен HTTPS).",
    del_all_note: "Можно удалить у всех (прошло меньше 5 минут).", del_me_note: "Прошло больше 5 минут — можно удалить только у себя.",
    too_late_delete: "Прошло больше 5 минут — «удалить у всех» уже нельзя. Удалено только у вас.", edit_msg: "Изменить сообщение:", edit_expired: "Редактировать можно только 5 минут.",
    forward_unavailable: "Пересылка доступна в полной версии", file_too_big: "Файл больше 25 МБ: ", other_unavailable: "Доступно в полной версии.",
    no_media: "Медиа пока нет", no_voice: "Голосовых пока нет", no_files: "Файлов пока нет", no_links: "Ссылок пока нет",
    group_channel: "Группа / канал", acc_created: "Аккаунт создан: ", saved: "Профиль сохранён", cur_pass_wrong: "Текущий пароль неверен.",
    pass_changed: "Пароль изменён", invalid_contact: "Введите корректный контакт.", confirm_code: "Подтвердить код", contact_changed: "Контакт изменён",
    user_not_found: "Пользователь не найден.", get_code_first: "Сначала запросите код.", too_many_attempts: "Превышено число попыток.",
    pass_8: "Пароль должен быть от 8 символов.", pass_changed_login: "Пароль изменён. Войдите с новым паролем.", ticket_sent: "Обращение отправлено в чат поддержки.",
    search_contacts: "Поиск по контактам...", nothing_found: "Ничего не найдено", groups_channels: "Группы и каналы", channel: "канал", group: "группа",
    open: "Открыть", people: "Люди", write: "Написать", add: "Добавить", no_contacts: "Контактов пока нет.<br>Найдите людей во вкладке «Поиск».",
    no_chats: "Чатов пока нет.<br>Найдите людей или создайте группу!", deleted_acc: "🚫 аккаунт удалён", online: "онлайн",
    videocircle: "Видеосообщение", channel_only_owner: "Только владелец канала может писать", members: "участников", subscribers: "подписчиков",
    title_err: "Введите название (мин. 2 символа).", channel_created: "Канал создан", group_created: "Группа создана", private: "приватный", public: "публичный",
    pick_contact: "Отправить контакт", no_contacts_to_send: "У вас пока нет контактов.<br>Добавьте кого-нибудь в разделе «Поиск».",
    send_geo: "Отправить геолокацию", geo_hint: "Введите координаты (Широта, Долгота) или ссылку на карту.",
    geo_lat: "Широта (например, 55.7558)", geo_lon: "Долгота (например, 37.6173)", detect_geo: "📍 Определить мое местоположение",
    geo_location: "Местоположение", geo_coords: "Координаты: ", geo_click_map: "Нажмите, чтобы открыть на карте",
    contact_sent: "Контакт", click_to_write: "Нажмите, чтобы написать",
    chat_settings: "Настройки чата", encrypt_all: "🔒 Шифровать всё", encrypt_note: "Если выключено, вы можете включить шифрование отдельно для конкретных чатов в их профиле.", encrypt_this_chat: "🔐 Шифровать этот чат",
    all_chats: "Все", new_chats: "Новые", channels_tab: "Каналы",
    login_title: "С каким номером телефона<br>хотите войти?",
    login_hint: "Для входа нужен номер страны из списка — нажмите на флаг, чтобы выбрать",
    login_qr: "Войти по QR-коду",
    login_footer: 'Нажимая «Продолжить», вы принимаете <b>политику конфиденциальности</b>, <b>пользовательское соглашение</b> и <b>правила персональных рекомендаций</b>'
  },
  en: {
    welcome_back:"Welcome back!", login:"Log in", phone_or_email:"Phone number or email", password:"Password", login_btn:"Log in", forgot_pass:"Forgot password?", no_account:"No account?", register:"Register",
    step1:"Step 1 of 3", your_phone:"Your phone or email", phone_or_email_req:"Phone number (required) or email", send_code:"Send code", have_account:"Already have an account?",
    step2:"Step 2 of 3", enter_code:"Enter code", code_sent_to:"Code sent to", demo_code:"Demo code:", code:"Verification code", confirm:"Confirm", resend_code:"Resend code",
    step3:"Step 3 of 3", almost_done:"Almost done", nickname:"Nickname (unique)", name:"Your name", create_pass:"Create password (min. 6 chars)", repeat_pass:"Repeat password", create_acc:"Create account",
    my_profile:"👤 My profile / QR", settings:"⚙️ Settings", support:"Tech Support", logout:"↪ Log out",
    chats:"💬 Chats", contacts:"👥 Contacts", search:"🔍 Search", search_placeholder:"Search by nick, name or phone...", create_group:"＋ Create group", create_channel:"＋ Create channel",
    msg_placeholder:"Message...", cancel:"Cancel", close:"Close", create:"Create", join:"Join", done:"Done", send:"Send", confirm_change:"Confirm and change password",
    profile:"👤 Profile", avatar_hint:"Click on photo<br>to change avatar", about:"About me", save_profile:"Save profile",
    contact:"📱 Contact", current:"Current:", new_contact:"New phone or email",
    security:"🔒 Security", cur_pass:"Current password", new_pass:"New password", repeat_new_pass:"Repeat new password", change_pass:"Change password",
    privacy:"🔐 Privacy", who_find:"Who can find me in search", who_lastseen:"Who sees 'last seen'", who_groups:"Who can add me to groups", all:"Everyone", none:"Nobody",
    appearance:"💬 Chat Appearance", font_size:"Font size", small:"Small", medium:"Medium", large:"Large", wallpaper:"Chat wallpaper", default:"Default", dark:"Dark", pattern:"Pattern",
    notifications:"🔔 Notifications & Appearance", sound_notif:"🔊 Notification sound", browser_notif:"🖥 Browser notifications", dark_theme:"🌙 Dark theme", encryption:"🔐 Data encryption",
    data_memory:"📁 Data & Storage", autoload:"Media auto-download", never:"Never", wifi:"Wi-Fi only", always:"Always", click_open:"🔍 Open photo on click",
    language:"🌐 Language", open_support:"Open support chat", write_ticket:"Write a ticket",
    account:"⚙️ Account", delete_acc_note:"After deletion, you can restore your account within <b>5 days</b> by logging in again.", delete_acc:"🗑 Delete account",
    media:"🖼 Media", voice:"🎤 Voice", files:"📁 Files", links:"🔗 Links", open_chat:"💬 Open chat",
    fwd_msg:"Forward message", del_msg:"Delete message?", del_for_all:"🗑 Delete for everyone", del_for_me:"Delete for me", del_chat_title:"Delete chat?", del_chat_all:"🗑 Delete for everyone — chat disappears for both",
    title_label:"Title", private_hint:"🔒 Private — hide from search", add_members:"Add members",
    rec_hint:"Hold 🎤/🎥 to record.", attach:"Attach", location:"Location", other:"Other", poll:"Poll",
    sending:"Sending", schedule:"🗓 Schedule send", silent:"🔕 Send silently",
    restore_acc:"Account recovery", restore_note:"Confirm account ownership with a code.", get_code:"Get code", new_pass_8:"New password (min. 8 chars)",
    support_private:"Tickets are visible only to you.", recovery_code:"Demo recovery code: ", recovery_encrypted_block:"Reset stopped: encrypted local messages exist. Without the previous password or a server recovery key, they would become inaccessible.", cannot_send_deleted:"Cannot message a deleted account.", send_to_support:"Send to support chat", go_to_support:"Go to support chat",
    caption:"Media caption (optional)", no_caption:"No caption", qr:"QR Code",
    hidden_privacy: "hidden by privacy settings", last_seen: "last seen", sms_simulation: "SMS/EMAIL API SIMULATION", sent_to: "successfully sent to",
    real_phone_err: "Enter a real phone number (e.g., +1 234 567-89-01) or email.", contact_deleted: "This contact belonged to a deleted account.",
    contact_exists: "This contact is already registered.", invalid_code: "Invalid code.", nick_err: "Nick: min 3 chars, latin/digits/_/.", nick_taken: "This nickname is taken.",
    name_req: "Enter your name.", pass_short: "Password shorter than 6 chars.", pass_mismatch: "Passwords do not match.", contact_req: "Contact not specified.",
    login_pass_req: "Enter login and password.", invalid_login: "Invalid login or password.", acc_deleted: "Account was deleted.",
    reason: "Reason", no_reason: "not specified", can_restore: "Can be restored", days: "days", restore_q: "Restore?", acc_deleted_long: "Account deleted more than 5 days ago.",
    del_reason_prompt: "Enter the reason for deletion — it will be visible to other users:", reason_req: "Reason not specified — deletion cancelled.",
    del_acc_confirm: "Delete account?\n\nYou can restore it within 5 days by logging in again.", acc_deleted_alert: "Account deleted.",
    support_welcome: "This is your personal support chat. Describe the problem or suggestion.", describe_problem: "Describe the problem...",
    msg_deleted: "Message deleted", attachments: "att.", video: "Video", photo: "Photo", document: "Document", download: "Download",
    first_msg: "Write the first message 👋", edited: "edited", forwarded: "Forwarded", user: "User", you: "You",
    schedule_prompt: "When to send? YYYY-MM-DD HH:MM", future_date: "Specify a future date.", enter_msg: "Enter a message.",
    scheduled: "Scheduled", will_be_sent: "Will be sent", scan_to_find: "Scan to find", nick_copied: "Nick copied: ", copy_nick: "Copy nick:",
    cannot_send: "Cannot send.", no_record_support: "Recording not supported.", no_mic: "No microphone access (HTTPS required).", no_cam: "No camera access (HTTPS required).",
    del_all_note: "Can delete for everyone (less than 5 minutes passed).", del_me_note: "More than 5 minutes passed — can delete only for yourself.",
    too_late_delete: "More than 5 minutes passed — 'delete for everyone' is no longer possible. Deleted only for you.", edit_msg: "Edit message:", edit_expired: "Can edit only within 5 minutes.",
    forward_unavailable: "Forwarding available in full version", file_too_big: "File larger than 25 MB: ", other_unavailable: "Available in full version.",
    no_media: "No media yet", no_voice: "No voice messages yet", no_files: "No files yet", no_links: "No links yet",
    group_channel: "Group / Channel", acc_created: "Account created: ", saved: "Profile saved", cur_pass_wrong: "Current password is incorrect.",
    pass_changed: "Password changed", invalid_contact: "Enter a valid contact.", confirm_code: "Confirm code", contact_changed: "Contact changed",
    user_not_found: "User not found.", get_code_first: "Request code first.", too_many_attempts: "Too many attempts.",
    pass_8: "Password must be at least 8 characters.", pass_changed_login: "Password changed. Log in with the new one.", ticket_sent: "Ticket sent to support chat.",
    search_contacts: "Search contacts...", nothing_found: "Nothing found", groups_channels: "Groups & Channels", channel: "channel", group: "group",
    open: "Open", people: "People", write: "Write", add: "Add", no_contacts: "No contacts yet.<br>Find people in the 'Search' tab.",
    no_chats: "No chats yet.<br>Find people or create a group!", deleted_acc: "🚫 account deleted", online: "● online",
    videocircle: "Video message", channel_only_owner: "Only channel owner can write", members: "members", subscribers: "subscribers",
    title_err: "Enter a title (min 2 chars).", channel_created: "Channel created", group_created: "Group created", private: "private", public: "public",
    pick_contact: "Send contact", no_contacts_to_send: "You have no contacts yet.<br>Add someone in the 'Search' tab.",
    send_geo: "Send location", geo_hint: "Enter coordinates (Latitude, Longitude) or a map link.",
    geo_lat: "Latitude (e.g., 40.7128)", geo_lon: "Longitude (e.g., -74.0060)", detect_geo: "📍 Detect my location",
    geo_location: "Location", geo_coords: "Coordinates: ", geo_click_map: "Click to open on map",
    contact_sent: "Contact", click_to_write: "Click to write",
    chat_settings: "Chat settings", encrypt_all: "🔒 Encrypt all", encrypt_note: "If off, you can enable encryption for specific chats in their profile.", encrypt_this_chat: "🔐 Encrypt this chat",
    all_chats: "All", new_chats: "New", channels_tab: "Channels",
    login_title: "Which phone number<br>would you like to use to log in?",
    login_hint: "To log in, you need a country code from the list — tap the flag to choose",
    login_qr: "Log in with QR code",
    login_footer: 'By clicking "Continue," you accept the <b>privacy policy</b>, <b>user agreement</b>, and <b>personal recommendation rules</b>'
  }
};


// All advertised languages receive a complete key set. Less common/help text falls back
// to English instead of silently reverting the entire interface to Russian.
const LOCALE_OVERRIDES = {
  es: {welcome_back:'¡Bienvenido de nuevo!',login:'Iniciar sesión',phone_or_email:'Teléfono o correo electrónico',password:'Contraseña',login_btn:'Entrar',forgot_pass:'¿Olvidaste tu contraseña?',no_account:'¿No tienes cuenta?',register:'Registrarse',my_profile:'👤 Mi perfil / QR',settings:'⚙️ Ajustes',support:'Soporte técnico',logout:'↪ Cerrar sesión',chats:'💬 Chats',contacts:'👥 Contactos',search:'🔍 Buscar',search_placeholder:'Buscar por usuario, nombre o teléfono...',create_group:'＋ Crear grupo',create_channel:'＋ Crear canal',msg_placeholder:'Mensaje...',cancel:'Cancelar',close:'Cerrar',create:'Crear',join:'Unirse',done:'Listo',send:'Enviar',profile:'👤 Perfil',about:'Acerca de mí',save_profile:'Guardar perfil',language:'🌐 Idioma',open_support:'Abrir soporte',write_ticket:'Enviar solicitud',media:'🖼 Multimedia',voice:'🎤 Voz',files:'📁 Archivos',links:'🔗 Enlaces',open_chat:'💬 Abrir chat',attach:'Adjuntar',location:'Mapa',other:'Otros',online:'en línea',no_chats:'Aún no hay chats.',no_contacts:'Aún no hay contactos.',scheduled:'Programado',saved:'Perfil guardado',ticket_sent:'Solicitud enviada al soporte',support_private:'Tus solicitudes solo son visibles para ti.'},
  fr: {welcome_back:'Bon retour !',login:'Connexion',phone_or_email:'Téléphone ou e-mail',password:'Mot de passe',login_btn:'Se connecter',forgot_pass:'Mot de passe oublié ?',no_account:'Pas de compte ?',register:'Créer un compte',my_profile:'👤 Mon profil / QR',settings:'⚙️ Paramètres',support:'Assistance technique',logout:'↪ Déconnexion',chats:'💬 Discussions',contacts:'👥 Contacts',search:'🔍 Recherche',search_placeholder:'Rechercher par pseudo, nom ou téléphone...',create_group:'＋ Créer un groupe',create_channel:'＋ Créer un canal',msg_placeholder:'Message...',cancel:'Annuler',close:'Fermer',create:'Créer',join:'Rejoindre',done:'Terminé',send:'Envoyer',profile:'👤 Profil',about:'À propos',save_profile:'Enregistrer le profil',language:'🌐 Langue',open_support:'Ouvrir le support',write_ticket:'Envoyer une demande',media:'🖼 Médias',voice:'🎤 Messages vocaux',files:'📁 Fichiers',links:'🔗 Liens',open_chat:'💬 Ouvrir la discussion',attach:'Joindre',location:'Carte',other:'Autre',online:'en ligne',no_chats:'Aucune discussion pour le moment.',no_contacts:'Aucun contact pour le moment.',scheduled:'Programmé',saved:'Profil enregistré',ticket_sent:'Demande envoyée au support',support_private:'Vos demandes ne sont visibles que par vous.'},
  de: {welcome_back:'Willkommen zurück!',login:'Anmelden',phone_or_email:'Telefonnummer oder E-Mail',password:'Passwort',login_btn:'Anmelden',forgot_pass:'Passwort vergessen?',no_account:'Noch kein Konto?',register:'Registrieren',my_profile:'👤 Mein Profil / QR',settings:'⚙️ Einstellungen',support:'Technischer Support',logout:'↪ Abmelden',chats:'💬 Chats',contacts:'👥 Kontakte',search:'🔍 Suche',search_placeholder:'Nach Nutzername, Name oder Telefon suchen...',create_group:'＋ Gruppe erstellen',create_channel:'＋ Kanal erstellen',msg_placeholder:'Nachricht...',cancel:'Abbrechen',close:'Schließen',create:'Erstellen',join:'Beitreten',done:'Fertig',send:'Senden',profile:'👤 Profil',about:'Über mich',save_profile:'Profil speichern',language:'🌐 Sprache',open_support:'Support-Chat öffnen',write_ticket:'Anfrage senden',media:'🖼 Medien',voice:'🎤 Sprachnachrichten',files:'📁 Dateien',links:'🔗 Links',open_chat:'💬 Chat öffnen',attach:'Anhängen',location:'Karte',other:'Weitere',online:'online',no_chats:'Noch keine Chats.',no_contacts:'Noch keine Kontakte.',scheduled:'Geplant',saved:'Profil gespeichert',ticket_sent:'Anfrage an den Support gesendet',support_private:'Deine Anfragen sind nur für dich sichtbar.'},
  zh: {welcome_back:'欢迎回来！',login:'登录',phone_or_email:'手机号或电子邮箱',password:'密码',login_btn:'登录',forgot_pass:'忘记密码？',no_account:'还没有账户？',register:'注册',my_profile:'👤 我的资料 / QR',settings:'⚙️ 设置',support:'技术支持',logout:'↪ 退出登录',chats:'💬 聊天',contacts:'👥 联系人',search:'🔍 搜索',search_placeholder:'按用户名、姓名或电话搜索...',create_group:'＋ 创建群组',create_channel:'＋ 创建频道',msg_placeholder:'消息...',cancel:'取消',close:'关闭',create:'创建',join:'加入',done:'完成',send:'发送',profile:'👤 个人资料',about:'关于我',save_profile:'保存资料',language:'🌐 语言',open_support:'打开支持聊天',write_ticket:'提交请求',media:'🖼 媒体',voice:'🎤 语音',files:'📁 文件',links:'🔗 链接',open_chat:'💬 打开聊天',attach:'附件',location:'地图',other:'其他',online:'在线',no_chats:'暂无聊天。',no_contacts:'暂无联系人。',scheduled:'已安排',saved:'资料已保存',ticket_sent:'请求已发送给支持团队',support_private:'只有你能看到自己的请求。'},
  ar: {welcome_back:'مرحبًا بعودتك!',login:'تسجيل الدخول',phone_or_email:'رقم الهاتف أو البريد الإلكتروني',password:'كلمة المرور',login_btn:'دخول',forgot_pass:'هل نسيت كلمة المرور؟',no_account:'ليس لديك حساب؟',register:'إنشاء حساب',my_profile:'👤 ملفي الشخصي / QR',settings:'⚙️ الإعدادات',support:'الدعم الفني',logout:'↪ تسجيل الخروج',chats:'💬 المحادثات',contacts:'👥 جهات الاتصال',search:'🔍 بحث',search_placeholder:'ابحث باسم المستخدم أو الاسم أو الهاتف...',create_group:'＋ إنشاء مجموعة',create_channel:'＋ إنشاء قناة',msg_placeholder:'رسالة...',cancel:'إلغاء',close:'إغلاق',create:'إنشاء',join:'انضمام',done:'تم',send:'إرسال',profile:'👤 الملف الشخصي',about:'نبذة عني',save_profile:'حفظ الملف الشخصي',language:'🌐 اللغة',open_support:'فتح محادثة الدعم',write_ticket:'إرسال طلب',media:'🖼 الوسائط',voice:'🎤 الرسائل الصوتية',files:'📁 الملفات',links:'🔗 الروابط',open_chat:'💬 فتح المحادثة',attach:'إرفاق',location:'الخريطة',other:'أخرى',online:'متصل',no_chats:'لا توجد محادثات بعد.',no_contacts:'لا توجد جهات اتصال بعد.',scheduled:'مجدول',saved:'تم حفظ الملف الشخصي',ticket_sent:'تم إرسال الطلب إلى الدعم',support_private:'طلباتك مرئية لك وحدك.'},
  tr: {welcome_back:'Tekrar hoş geldin!',login:'Giriş',phone_or_email:'Telefon numarası veya e-posta',password:'Şifre',login_btn:'Giriş yap',forgot_pass:'Şifreni mi unuttun?',no_account:'Hesabın yok mu?',register:'Kayıt ol',my_profile:'👤 Profilim / QR',settings:'⚙️ Ayarlar',support:'Teknik destek',logout:'↪ Çıkış yap',chats:'💬 Sohbetler',contacts:'👥 Kişiler',search:'🔍 Ara',search_placeholder:'Kullanıcı adı, ad veya telefonla ara...',create_group:'＋ Grup oluştur',create_channel:'＋ Kanal oluştur',msg_placeholder:'Mesaj...',cancel:'İptal',close:'Kapat',create:'Oluştur',join:'Katıl',done:'Tamam',send:'Gönder',profile:'👤 Profil',about:'Hakkımda',save_profile:'Profili kaydet',language:'🌐 Dil',open_support:'Destek sohbetini aç',write_ticket:'Talep gönder',media:'🖼 Medya',voice:'🎤 Sesli mesajlar',files:'📁 Dosyalar',links:'🔗 Bağlantılar',open_chat:'💬 Sohbeti aç',attach:'Ekle',location:'Harita',other:'Diğer',online:'çevrimiçi',no_chats:'Henüz sohbet yok.',no_contacts:'Henüz kişi yok.',scheduled:'Zamanlandı',saved:'Profil kaydedildi',ticket_sent:'Talep desteğe gönderildi',support_private:'Taleplerinizi yalnızca siz görebilirsiniz.'}
};
for (const [locale, overrides] of Object.entries(LOCALE_OVERRIDES)) {
  TRANSLATIONS[locale] = { ...TRANSLATIONS.en, ...overrides };
}

function t(key) {
  const lang = DB.language || 'ru';
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS['ru'][key] || key;
}

function setLanguage(lang) {
  DB.language = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['ru'];
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      if (dict[key].includes('<')) el.innerHTML = dict[key];
      else el.textContent = dict[key];
    }
  });
  
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.placeholder = dict[key];
  });

  const selLang = $('select-lang');
  if (selLang) selLang.value = lang;
  
  DB.flush();
}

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
  function build(text){let ver=1;const len=new TextEncoder().encode(text).length;for(let v=1;v<=10;v++){if(len<=CAP[v]){ver=v;break;}if(v===10)throw new Error('Слишком длинный текст');}const d=encode(text,ver);const ecc=rsEncode(d,ECC_M[ver].ecc);const bits=[];for(const b of d)for(let i=7;i>=0;i--)bits.push((b>>i)&1);for(const b of ecc)for(let i=7;i>=0;i--)bits.push((b>>i)&1);const s=ver*4+17;const m=Array.from({length:s},()=>new Array(s).fill(null));finder(m,s,0,0);finder(m,s,0,s-7);finder(m,s,s-7,0);alignment(m,s,ver);timing(m,s);reserve(m,s);data(m,s,bits);maskFn(m,s,0);format(m,s,0);return {matrix:m,size:s};}
  function render(canvas,text,opts={}){const {matrix,size}=build(text);const scale=opts.scale||Math.floor((opts.size||220)/(size+8));const margin=opts.margin!=null?opts.margin:4;const dim=(size+margin*2)*scale;canvas.width=dim;canvas.height=dim;const ctx=canvas.getContext('2d');ctx.fillStyle=opts.background||'#fff';ctx.fillRect(0,0,dim,dim);ctx.fillStyle=opts.color||'#1e2433';for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(matrix[r][c])ctx.fillRect((c+margin)*scale,(r+margin)*scale,scale,scale);}
  return {build,render};
})();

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
   DB — кэш + flush
   ============================================================ */
const DB = {
  _cache:{users:[],convos:[],contacts:{},chats:{},activity:{},read:{},typing:{},hiddenChats:{},encryptedChats:{},session:null,theme:'light',mute:'0',notif:'0',encryption:'0',fontSize:'medium',wallpaper:'default',autoLoad:'wifi',clickOpen:'1',language:'ru',ready:false},
  _saveQueue:new Set(), _debounce:null,
  async init(){
    if(this._cache.ready)return; await IDB.migrateFromLocalStorage(); const all=await IDB.kvAll(); const c=this._cache;
    c.users=all['ml_users']||[]; c.convos=all['ml_convos']||[]; c.contacts=all['ml_contacts']||{}; c.activity=all['ml_activity']||{}; c.read=all['ml_read']||{}; c.typing=all['ml_typing']||{}; c.hiddenChats=all['ml_hiddenChats']||{}; c.encryptedChats=all['ml_encryptedChats']||{}; c.session=all['ml_session']||null; c.theme=all['ml_theme']||'light'; c.mute=all['ml_mute']||'0'; c.notif=all['ml_notif']||'0'; c.encryption=all['ml_encryption']||'0'; 
    c.fontSize=all['ml_fontSize']||'medium'; c.wallpaper=all['ml_wallpaper']||'default'; c.autoLoad=all['ml_autoLoad']||'wifi'; c.clickOpen=all['ml_clickOpen']||'1'; c.language=all['ml_language']||'ru';
    c.chats=await IDB.getAllChats(); c.ready=true;
  },
  _mark(key){this._saveQueue.add(key);clearTimeout(this._debounce);this._debounce=setTimeout(()=>this._flush(),50);},
  async _flush(){
    const keys=[...this._saveQueue];this._saveQueue.clear();
    for(const k of keys){
      try{
        if(k==='chats'){for(const [cid,msgs] of Object.entries(this._cache.chats))await IDB.setChat(cid,msgs);}
        else{const map={users:'ml_users',convos:'ml_convos',contacts:'ml_contacts',activity:'ml_activity',read:'ml_read',typing:'ml_typing',hiddenChats:'ml_hiddenChats',encryptedChats:'ml_encryptedChats',session:'ml_session',theme:'ml_theme',mute:'ml_mute',notif:'ml_notif',encryption:'ml_encryption',fontSize:'ml_fontSize',wallpaper:'ml_wallpaper',autoLoad:'ml_autoLoad',clickOpen:'ml_clickOpen',language:'ml_language'};if(map[k])await IDB.kvSet(map[k],this._cache[k]);}
      }catch(e){console.error('flush',k,e);}
    }
  },
  async flush(){clearTimeout(this._debounce);await this._flush();},
};
['users','convos','contacts','chats','activity','read','typing','hiddenChats','encryptedChats','theme','mute','notif','encryption','fontSize','wallpaper','autoLoad','clickOpen','language'].forEach(k=>{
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
  async function decryptString(payload,key){if(payload==null)return null;if(typeof payload==='string')return payload;try{const iv=new Uint8Array(b2u(payload.iv));const ct=b2u(payload.ct);return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,ct));}catch(e){return '[не удалось расшифровать]';}}
  function setKey(uid,key,salt){KEY_CACHE.set(uid,{key,salt});}
  function getKey(uid){return KEY_CACHE.get(uid);}
  function clearAll(){KEY_CACHE.clear();}
  return {derive,encryptString,decryptString,setKey,getKey,clearAll};
})();

/* ============================================================
   Константы и состояние
   ============================================================ */
const EMOJIS=['👍','❤️','😂','😮','😢','🔥','🎉','👏'];
const ONLINE_MS=60000; const EDIT_MS=5*60*1000; const DELETE_ALL_MS=5*60*1000; const RESTORE_DAYS=5; const SUPPORT_ID_PREFIX='support:';
function supportChatId(){return SUPPORT_ID_PREFIX+(DB.session||'guest');}

let regState={}, currentChatId=null, currentOtherId=null, currentConvo=null, currentTab='chats', knownMsgIds=new Set(), newMessagesBoundary=0, replyTarget=null, forwardTarget=null, deleteTargetId=null, profileMediaCat='media', chosenMedia=[], forgotCode=null, forgotAttempts=0, forgotContact=null, forgotCodeAt=0, sessionKey=null, encryptEnabled=false, contactCodeState=null, incomingTimer=null, newConvoKind='group', joinTargetId=null, currentLbMedia=null, currentLbMsgId=null, currentLbAttachments=null, currentLbIndex=0;

/* ---------- Утилиты ---------- */
const $=id=>document.getElementById(id);
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');}
function err(id,msg){const e=$(id);if(e)e.textContent=msg;}
function isEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function isPhone(v){return /^\+?[0-9\s\-()]{10,16}$/.test(v);}
function normContact(v){v=String(v||'').trim();return isEmail(v)?v.toLowerCase():v;}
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
async function decField(p){if(p&&typeof p==='object'&&p.ct){if(!sessionKey)return '[зашифровано]';return Crypto.decryptString(p,sessionKey);}return p;}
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

/* ---------- Приватность ---------- */
function priv(uid,k){const u=DB.users.find(x=>x.id===uid);return (u&&u.privacy&&u.privacy[k])||'all';}
function myContactsOf(uid){return DB.contacts[uid]||[];}
function canFindMe(u){if(u.deleted)return false;const p=priv(u.id,'find');if(p==='all')return true;if(p==='none')return false;return myContactsOf(u.id).includes(DB.session);}
function lastSeenVisible(v,uid){const p=priv(uid,'lastseen');if(p==='all')return true;if(p==='none')return false;return myContactsOf(uid).includes(v);}

/* ---------- Тема / звук / оформление ---------- */
function applyTheme(){document.body.classList.toggle('dark',DB.theme==='dark');$('theme-btn').textContent=DB.theme==='dark'?'☀':'☾';}
function toggleTheme(){DB.theme=DB.theme==='dark'?'light':'dark';applyTheme();DB.flush();}
function applyMute(){$('mute-btn').textContent=DB.mute==='1'?'🔇':'🔊';}
function toggleMute(){DB.mute=DB.mute==='1'?'0':'1';applyMute();DB.flush();}
function applyFontSize(){const size=DB.fontSize||'medium';document.body.classList.remove('font-small','font-large');if(size==='small')document.body.classList.add('font-small');if(size==='large')document.body.classList.add('font-large');}
function applyWallpaper(){const wp=DB.wallpaper||'default';document.body.setAttribute('data-wallpaper',wp);}

let audioCtx=null;
function playNotifSound(){if(DB.mute==='1')return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const t=audioCtx.currentTime;[[880,0],[1174.66,0.13]].forEach(([f,d])=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.22,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.28);o.connect(g);g.connect(audioCtx.destination);o.start(t+d);o.stop(t+d+0.3);});}catch(e){}}

/* ---------- Непрочитанные ---------- */
function markRead(cid){const r=DB.read;(r[DB.session]=r[DB.session]||{})[cid]=Date.now();DB.read=r;}
function myHidden(){return DB.hiddenChats[DB.session]||[];}
function amIParticipant(cid){if(cid===supportChatId())return true;if(cid.includes(DB.session))return true;const c=DB.convos.find(x=>x.id===cid);return !!(c&&c.members.includes(DB.session));}
function unreadCount(cid,msgs){if(myHidden().includes(cid))return 0;const since=(DB.read[DB.session]||{})[cid]||0;return msgs.filter(m=>m.from!==DB.session&&m.ts>since&&!m.deletedForAll&&!(m.deletedFor||[]).includes(DB.session)).length;}
function totalUnread(){let n=0;for(const [cid,msgs] of Object.entries(DB.chats))if(amIParticipant(cid))n+=unreadCount(cid,msgs);return n;}
function updateTabBadge(){const n=totalUnread();const b=$('tab-badge');b.textContent=n>99?'99+':n;b.style.display=n>0?'inline-block':'none';}
function unhideChat(cid){const h=DB.hiddenChats;if((h[DB.session]||[]).includes(cid)){h[DB.session]=h[DB.session].filter(x=>x!==cid);DB.hiddenChats=h;}}

/* ---------- Активность ---------- */
function ping(){if(!DB.session)return;const a=DB.activity;a[DB.session]=Date.now();DB.activity=a;}
function isOnline(uid){return !isDeleted(uid)&&(DB.activity[uid]||0)>Date.now()-ONLINE_MS;}
function lastSeenText(uid){if(!lastSeenVisible(DB.session,uid))return t('hidden_privacy');if(isOnline(uid))return 'online';const ts=DB.activity[uid]||(DB.users.find(u=>u.id===uid)||{}).created||Date.now();return t('last_seen')+' '+new Date(ts).toLocaleString(DB.language||'ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});}

/* ---------- Поддержка ---------- */
function chatBelongsToUser(cid,uid){if(cid===SUPPORT_ID_PREFIX+uid||String(cid).split('|').includes(uid))return true;const c=DB.convos.find(x=>x.id===cid);return !!(c&&Array.isArray(c.members)&&c.members.includes(uid));}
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
   ВХОД / РЕГИСТРАЦИЯ (Строгая валидация телефона)
   ============================================================ */
function sendCode(){
  const raw=$('reg-id').value.trim();err('reg1-err','');
  
  if(!isEmail(raw) && !isPhone(raw)) {
    return err('reg1-err', t('real_phone_err'));
  }
  
  const v=normContact(raw);const exist=DB.users.find(u=>normContact(u.contact).toLowerCase()===v.toLowerCase());
  if(exist&&exist.deleted)return err('reg1-err',t('contact_deleted'));
  if(exist)return err('reg1-err',t('contact_exists'));
  
  regState={contact:v,code:String(Math.floor(100000+Math.random()*900000))};
  $('reg-dest').textContent=v;$('demo-code').textContent=regState.code;$('reg-code').value='';err('reg2-err','');showScreen('scr-reg-step2');
  
  setTimeout(() => {
    alert(`[${t('sms_simulation')}]\n${t('code')} ${regState.code}\n\n${t('sent_to')} ${v}`);
  }, 300);
}
function verifyCode(){err('reg2-err','');if($('reg-code').value.trim()!==regState.code)return err('reg2-err',t('invalid_code'));err('reg3-err','');showScreen('scr-reg-step3');}
async function doRegister(){
  err('reg3-err','');const nick=$('reg-nick').value.trim().toLowerCase();const name=$('reg-name').value.trim();const p1=$('reg-pass').value,p2=$('reg-pass2').value;
  if(nick.length<3||!/^[a-z0-9_\.]+$/.test(nick))return err('reg3-err',t('nick_err'));
  if(DB.users.some(u=>u.nick===nick))return err('reg3-err',t('nick_taken'));if(!name)return err('reg3-err',t('name_req'));
  if(p1.length<6)return err('reg3-err',t('pass_short'));if(p1!==p2)return err('reg3-err',t('pass_mismatch'));
  if(!regState||!regState.contact)return err('reg3-err',t('contact_req'));
  const contact=normContact(regState.contact);if(DB.users.some(u=>normContact(u.contact).toLowerCase()===contact.toLowerCase()))return err('reg3-err',t('contact_exists'));
  const user={id:'u'+Date.now(),contact,nick,name,pass:p1,created:Date.now(),privacy:{find:'all',lastseen:'all',groups:'all'}};
  DB.users=[...DB.users,user];DB.session=user.id;localStorage.setItem('ml_session_fallback',user.id);encryptEnabled=(DB.encryption==='1');
  await initEncryption(p1);await DB.flush();ping();await enterApp();
}
async function doLogin(){
  err('login-err','');const raw=$('login-id').value.trim();const v=raw.toLowerCase();const pass=$('login-pass').value;
  if(!raw||!pass)return err('login-err',t('login_pass_req'));
  const u=DB.users.find(x=>x.nick===v||normContact(x.contact).toLowerCase()===v);
  if(!u||u.pass!==pass)return err('login-err',t('invalid_login'));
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
  DB.session=null;
  localStorage.removeItem('ml_session_fallback');
  await DB.flush();
  Crypto.clearAll();sessionKey=null;$('login-pass').value='';showScreen('scr-login');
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
  $('drawer-nick').textContent='@'+u.nick;if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
   ensureSupportChat();await DB.flush();await processScheduled();applyTheme();applyMute();applyFontSize();applyWallpaper();setLanguage(DB.language);
  document.body.classList.add('app-ready');
  openMain();startTimers();
}

/* ============================================================
   ГЛАВНЫЙ ИНТЕРФЕЙС
   ============================================================ */
function openMain(){
  if(me()&&me().deleted)return doLogout();
  currentChatId=null;currentConvo=null;currentOtherId=null;cancelReply();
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
  const tabEl = $('tab-'+tab); if(tabEl) tabEl.classList.add('active');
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
  if(isDeleted(uid))return `<div class="sub deleted">${t('deleted_acc')}</div>`;
  return isOnline(uid)?`<div class="sub onl">${t('online')}</div>`:`<div class="sub">${esc(lastSeenText(uid))}</div>`;
}
function renderList(){
  const q=$('search-input').value.trim().toLowerCase();const list=$('list');let html='';
  if(currentTab==='search'){
    const found=DB.users.filter(u=>u.id!==DB.session&&u.id!=='support'&&canFindMe(u)&&(!q||u.nick.toLowerCase().includes(q)||u.name.toLowerCase().includes(q)||normContact(u.contact).toLowerCase().includes(q)));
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
    const entries=[];ensureSupportChat();const sMsgs=DB.chats[supportChatId()]||[];if(sMsgs.length)entries.push({cid:supportChatId(),kind:'support',msgs:sMsgs,last:sMsgs[sMsgs.length-1]});
    for(const [cid,msgs] of Object.entries(DB.chats)){
      if(cid===supportChatId())continue;if(!amIParticipant(cid)||myHidden().includes(cid)||!msgs.length)continue;
      if(cid.includes('|')){const otherId=cid.split('|').find(x=>x!==DB.session);const u=DB.users.find(x=>x.id===otherId);if(u)entries.push({cid,kind:'user',u,msgs,last:msgs[msgs.length-1]});}
      else{const c=DB.convos.find(x=>x.id===cid);if(c&&c.members.includes(DB.session))entries.push({cid,kind:c.kind,convo:c,msgs,last:msgs[msgs.length-1]});}
    }
    const filtered=entries.filter(c=>{if(!q)return true;if(c.kind==='support')return 'техподдержка'.includes(q);if(c.u)return c.u.nick.toLowerCase().includes(q)||c.u.name.toLowerCase().includes(q);return c.convo.title.toLowerCase().includes(q);}).sort((a,b)=>{if(a.kind==='support')return -1;if(b.kind==='support')return 1;return b.last.ts-a.last.ts;});
    if(!filtered.length){list.innerHTML=`<div class="empty">${t('no_chats')}</div>`;return;}
    html=filtered.map(c=>{
      if(c.kind==='support'){const un=unreadCount(c.cid,c.msgs);return `<div class="item ${un?'unread':''}" onclick="openSupport()"><div class="avatar sq" style="background:#2ecc71;">🛟</div><div class="info"><div class="name">${t('support')}</div><div class="sub">${msgPreview(c.last)}</div></div>${un?`<div class="unread-badge">${un}</div>`:''}</div>`;}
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
  await pushMessage(convo.id,{id:'m'+Date.now(),from:'system',text:newConvoKind==='channel'?'📢 Канал создан':'👥 Группа создана',ts:Date.now(),reactions:{},system:true});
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
  if(c.settings?.approval&&c.ownerId!==DB.session){c.joinRequests=c.joinRequests||[];if(!c.joinRequests.includes(DB.session))c.joinRequests.push(DB.session);DB.convos=convos;alert('Заявка на вступление отправлена создателю.');return;}
  if(!c.members.includes(DB.session)){c.members.push(DB.session);c.joinedAt=c.joinedAt||{};c.joinedAt[DB.session]=Date.now();DB.convos=convos;logConvoEvent(c.id,`${me()?.name||'Пользователь'} присоединился${c.kind==='channel'?' к каналу':' к группе'}`);}else DB.convos=convos;openConvoChat(c.id);
}
function openConvoChat(cid){
  const convo=DB.convos.find(x=>x.id===cid);if(!convo)return;
  currentConvo=convo;currentOtherId=null;currentChatId=cid;newMessagesBoundary=(DB.read[DB.session]||{})[cid]||0;unhideChat(cid);markRead(cid);cancelReply();
  $('chat-avatar').classList.remove('deleted');$('chat-avatar').classList.add('sq');$('chat-dot').style.display='none';
  $('chat-avatar-inner').innerHTML=convoAvatarHTML(convo);$('chat-name').textContent=convo.title;updateConvoHeader();
  const inp=$('msg-input');if(!canPostHere()){inp.disabled=true;inp.placeholder=t('channel_only_owner');}else{inp.disabled=false;inp.placeholder=t('msg_placeholder');}
   if (isDesktop()) {
    document.body.classList.add('chat-open');
    renderMessages();
  } else {
    showScreen('scr-chat');
    renderMessages();
  }
   updateTabBadge();
}
function updateConvoHeader(){
  if(!currentConvo)return;const c=currentConvo;const n=c.members.length;const onlineN=c.members.filter(id=>isOnline(id)).length;
  $('chat-sub').textContent=(c.kind==='channel'?'📢 '+t('channel'):'👥 '+t('group'))+' · '+n+(c.kind==='channel'?' '+t('subscribers'):' '+t('members'))+' · '+onlineN+' '+t('online');
  $('chat-sub').style.color='var(--muted)';
}
function canPostHere(){
  if(currentChatId===supportChatId())return true;if(!currentConvo)return !isDeleted(currentOtherId);
  const st=currentConvo.settings||{};const admin=currentConvo.ownerId===DB.session||(st.admins||[]).includes(DB.session);if(st.whoCanPost==='admins'&&!admin)return false;if(currentConvo.kind==='channel'&&!admin)return false;return true;
}
function chatIdWith(otherId){return [DB.session,otherId].sort().join('|');}
function openChat(otherId){
  if(otherId==='support')return openSupport();
  currentOtherId=otherId;currentConvo=null;currentChatId=chatIdWith(otherId);newMessagesBoundary=(DB.read[DB.session]||{})[currentChatId]||0;unhideChat(currentChatId);markRead(currentChatId);
  const u=DB.users.find(x=>x.id===otherId);if(!u)return;$('chat-name').textContent=u.name;updateChatHeader();cancelReply();
  const inp=$('msg-input');if(u.deleted){inp.disabled=true;inp.placeholder=t('cannot_send_deleted');}else{inp.disabled=false;inp.placeholder=t('msg_placeholder');}
  if (isDesktop()) {
    document.body.classList.add('chat-open');
    renderMessages();
  } else {
    showScreen('scr-chat');
    renderMessages();
  }
  updateTabBadge();
}
function openSupport(){
  ensureSupportChat();currentConvo=null;currentOtherId='support';currentChatId=supportChatId();markRead(supportChatId());
  $('chat-name').textContent=t('support');$('chat-sub').textContent=t('support_private');$('chat-sub').style.color='var(--muted)';
  $('chat-avatar-inner').innerHTML='🛟';$('chat-avatar').classList.add('sq');$('chat-avatar').classList.remove('deleted');$('chat-dot').style.display='none';
  $('msg-input').disabled=false;$('msg-input').placeholder=t('describe_problem'); if (isDesktop()) {
    document.body.classList.add('chat-open');
    renderMessages();
  } else {
    showScreen('scr-chat');
    renderMessages();
  }
}
function updateChatHeader(){
  if(currentChatId===supportChatId())return;const u=DB.users.find(x=>x.id===currentOtherId);if(!u)return;
  $('chat-avatar').classList.remove('sq');$('chat-dot').style.display='block';$('chat-avatar-inner').innerHTML=avatarHTML(u);$('chat-avatar').classList.toggle('deleted',!!u.deleted);
  $('chat-dot').className='dot'+(!u.deleted&&isOnline(u.id)?' on':'');const st=$('chat-sub');
  if(u.deleted){st.textContent=t('deleted_acc');st.style.color='var(--danger)';return;}
  st.textContent=isOnline(u.id)?t('online'):lastSeenText(u.id);st.style.color=isOnline(u.id)?'var(--ok)':'var(--muted)';
}
function openChatProfile(){
  if(currentConvo)openConvoProfile(currentConvo.id);
  else if(currentOtherId==='support')openSupportProfile();
  else if(currentOtherId)openProfile(currentOtherId);
}

/* ---------- Сообщения ---------- */
async function renderMessages(){
  const renderCid=currentChatId;if(!renderCid)return;let raw=(DB.chats[renderCid]||[]).filter(m=>!(m.deletedFor||[]).includes(DB.session));if(currentConvo?.settings?.history==='hidden'&&currentConvo.ownerId!==DB.session&&!isConvoAdmin(currentConvo)){const joined=currentConvo.joinedAt?.[DB.session]||Date.now();raw=raw.filter(m=>m.ts>=joined);}const box=$('messages');box.innerHTML='';
  if(!raw.length){box.innerHTML=`<div class="empty">${t('first_msg')}</div>`;return;}
  const parts=[];let markerInserted=false;for(const m of raw){if(!markerInserted&&newMessagesBoundary&&m.from!==DB.session&&m.ts>newMessagesBoundary){parts.push('<div class="new-messages-divider" role="separator">Новые сообщения</div>');markerInserted=true;}const dec=await decryptMessageFields(m);parts.push(renderOneMessage(dec));}
  if(currentChatId!==renderCid)return;box.innerHTML=parts.join('');
  const marker=box.querySelector('.new-messages-divider');
  if(marker){box.scrollTop=Math.max(0,marker.offsetTop-box.offsetTop-12);box.onscroll=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<28){newMessagesBoundary=0;markRead(renderCid);marker.remove();box.onscroll=null;updateTabBadge();}};}
  else{box.onscroll=null;box.scrollTop=box.scrollHeight;}
}
function renderOneMessage(m){
  const t2=new Date(m.ts).toLocaleTimeString(DB.language||'ru',{hour:'2-digit',minute:'2-digit'});
  if(m.system)return `<div class="system-msg" data-mid="${m.id}">${esc(m.text)} · ${t2}</div>`;
  if(m.deletedForAll)return `<div class="msg-wrap ${m.from===DB.session?'me':'them'}" data-mid="${m.id}"><div class="msg ${m.from===DB.session?'me':'them'} deleted-msg">🚫 ${t('msg_deleted')}</div></div>`;
  const body=mediaBody(m);const hasMedia=!!m.media||!!m.mediaType||!!(Array.isArray(m.attachments)&&m.attachments.length);const caption=hasMedia&&typeof m.text==='string'&&m.text.trim()?`<div class="media-caption">${esc(m.text).replace(/\n/g,'<br>')}</div>`:'';const edited=m.edited?` <span class="edited">(${t('edited')})</span>`:'';const fwd=m.forwarded?`<span class="fwd-label">↪ ${t('forwarded')}</span>`:'';
  const own=m.from===DB.session;const ticks=own?msgStatus(m):'';
  const sender=(currentConvo&&!own)?`<div class="sender" style="color:${hashColor(m.from)}">${esc((DB.users.find(u=>u.id===m.from)||{}).name||t('user'))}</div>`:'';
  const editBtn=own?(Date.now()-m.ts>EDIT_MS?`<button onclick="editExpired()" style="opacity:.35;cursor:not-allowed">✎</button>`:`<button onclick="editMessage('${m.id}')">✎</button>`):'';
  const reactions=Object.entries(m.reactions||{}).map(([e,ids])=>`<span class="reaction ${ids.includes(DB.session)?'mine':''}" onclick="toggleReaction('${m.id}','${e}')">${e} ${ids.length}</span>`).join('');
  const actions=`<div class="msg-actions"><button onclick="toggleEmojiBar('${m.id}')">😊</button><button onclick="startReply('${m.id}')">↩</button><button onclick="startForward('${m.id}')">↪</button>${editBtn}<button onclick="deleteMessage('${m.id}')">🗑</button></div><div class="emoji-bar" id="emoji-${m.id}">${EMOJIS.map(e=>`<span onclick="toggleReaction('${m.id}','${e}')">${e}</span>`).join('')}</div>`;
  return `<div class="msg-wrap ${own?'me':'them'}" id="mw-${m.id}" data-mid="${m.id}"><div class="msg ${own?'me':'them'}" ondblclick="doubleTapReact('${m.id}',event)">${sender}${fwd}${quoteHTML(m.replyTo)}${body}${caption}${edited}<span class="time">${t2}${ticks}</span></div>${reactions?`<div class="reactions">${reactions}</div>`:''}${actions}</div>`;
}
function msgStatus(m){if(currentConvo||!currentChatId||currentChatId===supportChatId())return '';const otherId=currentChatId.split('|').find(x=>x!==DB.session);const readTs=((DB.read[otherId]||{})[currentChatId])||0;if(readTs>=m.ts)return '<span class="ticks read">✓✓</span>';return '<span class="ticks">✓</span>';}
function quoteHTML(q){if(!q)return '';const jump=q.id?`onclick="jumpToMsg('${q.id}')"`:'';return `<div class="quote" ${jump}><div class="q-name">${esc(q.name)}</div><div class="q-text">${esc(q.preview)}</div></div>`;}
function jumpToMsg(id){const el=$('mw-'+id);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}

function mediaBody(m){
  if(m.poll){
    const poll=m.poll, votes=poll.votes||{}, myVotes=votes[DB.session]||[];
    const counts=(poll.options||[]).map((_,i)=>Object.values(votes).filter(a=>Array.isArray(a)&&a.includes(i)).length);
    const total=Object.values(votes).filter(Array.isArray).length;
    const canVote=!!DB.session;
    return `<div class="poll-card" style="min-width:220px;max-width:360px;padding:10px;border:1px solid var(--border);border-radius:12px;">
      <div style="font-weight:700;margin-bottom:8px;">📊 ${esc(poll.question||'Опрос')}</div>
      ${(poll.options||[]).map((option,i)=>{const pct=total?Math.round(counts[i]/total*100):0;const selected=myVotes.includes(i);return `<button class="poll-choice" style="display:flex;width:100%;align-items:center;gap:8px;text-align:left;margin:5px 0;padding:8px;border:1px solid var(--border);border-radius:9px;background:var(--soft);color:inherit;" onclick="votePoll('${m.id}',${i})" ${canVote?'':'disabled'}><span>${poll.multiple?(selected?'☑':'☐'):(selected?'🔘':'◯')}</span><span style="flex:1;">${esc(option)}</span><b>${counts[i]}</b></button><div style="height:5px;background:var(--soft);border-radius:5px;overflow:hidden;margin:0 0 6px;"><div style="height:100%;width:${pct}%;background:var(--accent);"></div></div>`;}).join('')}
      <div style="font-size:11px;color:var(--muted);margin-top:6px;">${total} голос(ов) · ${poll.multiple?'Можно выбрать несколько':'Один вариант'}</div>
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
    return `<div class="voice-msg" onclick="toggleVoice('${m.id}', this)"><button class="v-play">▶</button><div class="wave" onclick="seekVoice(event,'${m.id}',this)">${bars}</div><span class="v-dur" id="dur-${m.id}">${fmtDur(m.duration||0)}</span><audio class="voice-audio" id="aud-${m.id}" src="${m.media}" preload="auto" onerror="mediaError(this)"></audio></div>`;
  }
  if(m.mediaType === 'videocircle')
    return `<div class="vcircle-wrap">
      <video class="vcircle" id="vc-${m.id}" src="${m.media}" playsinline webkit-playsinline controls preload="metadata" onerror="mediaError(this)" style="display:block;width:220px;max-width:100%;aspect-ratio:1;object-fit:cover;background:#000;">
      </video>
      <div style="font-size:11px;opacity:.6;margin-top:3px;">📹 ${t('videocircle')} · ${fmtDur(m.duration||0)}</div>
    </div>`;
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
  const shouldEncrypt=DB.encryption==='1'||DB.encryptedChats?.[cid]==='1';if(shouldEncrypt&&!sessionKey)await initEncryption(me()?.pass||'');const stored=shouldEncrypt?await encryptMessageFields(msg):msg;const chats=DB.chats;(chats[cid]=chats[cid]||[]).push(stored);DB.chats=chats;knownMsgIds.add(msg.id);ping();
}
async function sendMsg(){
  const text=$('msg-input').value.trim();if(!text)return;if(!currentChatId||!canPostHere())return alert(t('cannot_send'));if(currentConvo?.settings?.slowMode){const last=(DB.chats[currentChatId]||[]).filter(m=>m.from===DB.session&&!m.system).at(-1);const wait=currentConvo.settings.slowMode*1000-(Date.now()-(last?.ts||0));if(wait>0)return alert('Медленный режим: подождите '+Math.ceil(wait/1000)+' сек.');}if(currentConvo?.settings?.links===false&&/https?:\/\//i.test(text))return alert('Отправка ссылок отключена администратором');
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
function closeSendModal(){$('send-modal').classList.remove('open');}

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
function toggleVoice(id,el){
  const a=$('aud-'+id);if(!a)return;document.querySelectorAll('audio.voice-audio').forEach(x=>{if(x!==a&&!x.paused){x.pause();const b=x.closest('.voice-msg')?.querySelector('.v-play');if(b)b.textContent='▶';}});
  const btn=el.querySelector('.v-play');if(a.paused){a.play().catch(()=>{});btn.textContent='⏸';}else{a.pause();btn.textContent='▶';}
  a.ontimeupdate=()=>{const d=$('dur-'+id);if(d)d.textContent=fmtDur(a.currentTime*1000);updateVoiceProgress(id);};a.onended=()=>{btn.textContent='▶';updateVoiceProgress(id);};
}
function seekVoice(e,id,track){e.stopPropagation();const a=$('aud-'+id);if(!a||!Number.isFinite(a.duration)||a.duration<=0)return;const r=track.getBoundingClientRect();a.currentTime=Math.max(0,Math.min(a.duration,(e.clientX-r.left)/r.width*a.duration));updateVoiceProgress(id);}
function videoSeek(e,id){const v=document.getElementById('vc-'+id);if(!v||!v.duration)return;const r=v.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);let a=Math.atan2(dy,dx)*180/Math.PI+90;if(a<0)a+=360;v.currentTime=v.duration*(a/360);e.stopPropagation();}

let mediaRecorder=null,recChunks=[],recStream=null,recStart=0,recTimerInt=null,recMode=null,recPointerHeld=false;
async function startVoiceRec(){
  if(!canPostHere())return alert(t('cannot_send'));if(typeof MediaRecorder==='undefined')return alert(t('no_record_support'));
  try{recStream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){return alert(t('no_mic'));}beginRecording('voice');
}
async function startVideoRec(){
  if(!canPostHere())return alert(t('cannot_send'));if(typeof MediaRecorder==='undefined')return alert(t('no_record_support'));
  try {
    recStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 480, height: 480 }, 
      audio: true 
    });
  } catch(e) {
    return alert(t('no_cam'));
  }
  beginRecording('video');
}
function beginRecording(mode){
  if(!recPointerHeld){if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;return;}
  recMode=mode;recChunks=[];const ov=$('rec-overlay');if(mode==='video'){const pv=$('rec-preview');pv.srcObject=recStream;pv.style.display='block';}else $('rec-preview').style.display='none';
  const mimeC=mode==='video'?['video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm'];
  const mime=mimeC.find(t=>MediaRecorder.isTypeSupported?.(t));mediaRecorder=new MediaRecorder(recStream,mime?{mimeType:mime}:undefined);
  mediaRecorder.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data);};mediaRecorder.onstop=saveRecording;mediaRecorder.start();recStart=Date.now();
  recTimerInt=setInterval(()=>{$('rec-timer').textContent=fmtDur(Date.now()-recStart);},250);ov.classList.add('open');
}
function stopRecording(){if(mediaRecorder&&mediaRecorder.state!=='inactive')mediaRecorder.stop();}
function cancelRecording(){if(mediaRecorder){mediaRecorder.onstop=null;if(mediaRecorder.state!=='inactive')mediaRecorder.stop();}cleanupRec();}
function cleanupRec(){clearInterval(recTimerInt);if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;recPointerHeld=false;$('rec-preview').style.display='none';$('rec-overlay').classList.remove('open');}
function saveRecording(){
  const mode=recMode,mime=mediaRecorder?.mimeType||(mode==='video'?'video/webm':'audio/webm');
  const blob=new Blob(recChunks,{type:mime}),dur=Date.now()-recStart;cleanupRec();
  if(!blob.size){alert('Запись не содержит данных. Попробуйте ещё раз.');return;}
  if(blob.size>getUploadLimit()){alert(`Запись превышает лимит ${formatBytes(getUploadLimit())}.`);return;}
  const reader=new FileReader();reader.onerror=()=>alert('Не удалось обработать запись.');
  reader.onload=async e=>{
    try{
      await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},media:e.target.result,mediaType:mode==='video'?'videocircle':'voice',mimeType:mime,duration:dur,replyTo:replyTarget});
      cancelReply();renderMessages();
    }catch(error){console.error('Recording send failed',error);alert('Не удалось сохранить запись. Возможно, закончилась память браузера.');}
  };reader.readAsDataURL(blob);
}
(function bindHolds(){
  function bind(btn,mode){if(!btn)return;btn.addEventListener('pointerdown',async e=>{e.preventDefault();recPointerHeld=true;try{btn.setPointerCapture?.(e.pointerId);}catch(_){}if(mode==='voice')await startVoiceRec();else await startVideoRec();});btn.addEventListener('pointerup',()=>{recPointerHeld=false;if(mediaRecorder&&mediaRecorder.state==='recording')stopRecording();});btn.addEventListener('pointercancel',()=>{recPointerHeld=false;if(mediaRecorder&&mediaRecorder.state==='recording')cancelRecording();else if(recStream)cleanupRec();});btn.addEventListener('lostpointercapture',()=>{if(recPointerHeld){recPointerHeld=false;if(mediaRecorder&&mediaRecorder.state==='recording')stopRecording();}});}
  bind($('btn-voice'),'voice');bind($('btn-video'),'video');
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
    if(cid.includes('|')){const uid=cid.split('|').find(x=>x!==DB.session);const u=DB.users.find(x=>x.id===uid);if(u&&!u.deleted)entries.push({cid,title:u.name,sub:'Личный чат'});}
    else{const c=DB.convos.find(x=>x.id===cid);if(c&&c.members.includes(DB.session))entries.push({cid,title:c.title,sub:c.kind==='channel'?'Канал':'Группа'});}}
  const unique=[...new Map(entries.map(x=>[x.cid,x])).values()];$('fwd-list').innerHTML=unique.length?unique.map(x=>`<button class="item fwd-destination" onclick="forwardMessageTo('${x.cid}')"><div class="avatar sq">${esc(x.title[0]||'?')}</div><div class="info"><div class="name">${esc(x.title)}</div><div class="sub">${x.sub}</div></div><span>↗</span></button>`).join(''):'<div class="empty">Нет других чатов для пересылки</div>';$('fwd-modal').classList.add('open');
}
async function forwardMessageTo(targetCid){
  if(!forwardTarget)return;const src=(DB.chats[forwardTarget.cid]||[]).find(x=>x.id===forwardTarget.mid);if(!src)return closeForwardModal();const sourceConvo=DB.convos.find(x=>x.id===forwardTarget.cid);if(sourceConvo?.settings?.forwarding===false)return alert('Пересылка в этой группе/канале запрещена');
  const targetConvo=DB.convos.find(x=>x.id===targetCid);if(targetConvo&&!targetConvo.members.includes(DB.session))return alert('Вы больше не состоите в этой группе');
  const oldChat=currentChatId,oldConvo=currentConvo;currentChatId=targetCid;currentConvo=targetConvo||null;
  if(!canPostHere()){currentChatId=oldChat;currentConvo=oldConvo;return alert('У вас нет прав отправлять сообщения в этот чат');}
  const decrypted=(DB.encryption==='1'||DB.encryptedChats?.[forwardTarget.cid]==='1')?await decryptMessageFields(src):{...src};
  const copy={...decrypted,id:'m'+Date.now()+'_'+Math.random().toString(36).slice(2,7),from:DB.session,ts:Date.now(),forwarded:true,forwardedFrom:src.from,forwardedAt:src.ts,replyTo:null,edited:false,deletedForAll:false,deletedFor:[],reactions:{}};
  delete copy.system;await pushMessage(targetCid,copy);currentChatId=oldChat;currentConvo=oldConvo;closeForwardModal();if(oldChat===targetCid)renderMessages();showToast({name:'Сообщение переслано'},'');
}
function closeForwardModal(){ $('fwd-modal').classList.remove('open');forwardTarget=null; }


const MAIN_FILE_LIMIT = 2 * 1024 * 1024 * 1024;
const PRO_FILE_LIMIT = 7 * 1024 * 1024 * 1024;
function getUploadLimit(){return (me()?.plan==='pro'||DB.plan==='pro')?PRO_FILE_LIMIT:MAIN_FILE_LIMIT;}
function formatBytes(bytes){if(bytes>=1024**3)return (bytes/1024**3).toFixed(2)+' ГБ';if(bytes>=1024**2)return (bytes/1024**2).toFixed(1)+' МБ';return Math.ceil(bytes/1024)+' КБ';}
function fileWithinLimit(file){const limit=getUploadLimit();if(file.size>limit){alert(`Файл «${file.name}» весит ${formatBytes(file.size)}. Лимит вашей версии: ${formatBytes(limit)}.`);return false;}return true;}

/* ---------- Attach (Контакты и Карта) ---------- */
function openAttach(){$('attach-modal').classList.add('open');}
function closeAttach(){$('attach-modal').classList.remove('open');}

async function selectMedia(input){
  if(currentConvo&&currentConvo.settings?.media===false)return alert('Отправка медиа отключена администратором');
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
  }catch(error){console.error('Media send failed',error);alert('Не удалось отправить медиа. Подпись сохранена — попробуйте ещё раз.');}
}
async function sendDocuments(input){
  if(currentConvo&&currentConvo.settings?.media===false)return alert('Отправка файлов отключена администратором');
  const files=Array.from(input.files||[]);if(!files.length)return;input.value='';if(!currentChatId||!canPostHere())return alert(t('cannot_send'));const list=[];
  for(const f of files){if(!fileWithinLimit(f))continue;const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res(e.target.result);r.onerror=rej;r.readAsDataURL(f);});list.push({media:data,mediaType:'document',fileName:f.name,w:0,h:0});}
  if(!list.length)return;if(list.length===1){const a=list[0];await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},media:a.media,mediaType:'document',fileName:a.fileName});}
  else{await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},attachments:list});}renderMessages();
}
function saveAvatar(input){
  const f=input.files&&input.files[0];if(!f)return;input.value='';
  if(!f.type.startsWith('image/'))return alert('Выберите изображение');
  if(f.size>5*1024*1024)return alert('Аватарка должна быть меньше 5 МБ');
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
  const host=$('poll-options');if(host.querySelectorAll('.poll-option-input').length>=10)return alert('Максимум 10 вариантов');
  const input=document.createElement('input');input.className='poll-option-input';input.maxLength=100;input.placeholder='Вариант '+(host.querySelectorAll('.poll-option-input').length+1);host.appendChild(input);input.focus();
}
async function sendPoll(){
  const question=$('poll-question').value.trim();
  const options=[...$('poll-options').querySelectorAll('.poll-option-input')].map(x=>x.value.trim()).filter(Boolean);
  if(question.length<2)return alert('Введите вопрос опроса');
  if(options.length<2)return alert('Добавьте минимум два непустых варианта');
  if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  await pushMessage(currentChatId,{id:'m'+Date.now(),from:DB.session,text:'',ts:Date.now(),reactions:{},poll:{question,options,multiple:$('poll-multiple').checked,votes:{}}});
  closePollComposer();renderMessages();
}
async function votePoll(mid,index){
  const msgs=DB.chats[currentChatId]||[];const stored=msgs.find(x=>x.id===mid);if(!stored)return;
  const m=await decryptMessageFields(stored);if(!m.poll||index<0||index>=m.poll.options.length)return;
  m.poll.votes=m.poll.votes||{};const old=m.poll.votes[DB.session]||[];
  if(m.poll.multiple){m.poll.votes[DB.session]=old.includes(index)?old.filter(x=>x!==index):[...old,index];}
  else{m.poll.votes[DB.session]=old.includes(index)?[]:[index];}
  const replacement=(DB.encryption==='1'||DB.encryptedChats?.[currentChatId]==='1')?await encryptMessageFields(m):m;
  const list=DB.chats;list[currentChatId]=list[currentChatId].map(x=>x.id===mid?replacement:x);DB.chats=list;await DB.flush();renderMessages();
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
  const src=avatarViewerItems[avatarViewerIndex];$('avatar-viewer-image').innerHTML=src?`<img src="${src}" alt="Аватарка" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;">`:'<div>Нет аватарки</div>';
  $('avatar-viewer-title').textContent=`Аватарка ${avatarViewerIndex+1}/${avatarViewerItems.length}`;
  $('avatar-delete-btn').style.display=avatarViewerUserId===DB.session?'inline-flex':'none';
}
function avatarHistoryNav(dir){if(!avatarViewerItems.length)return;avatarViewerIndex=Math.max(0,Math.min(avatarViewerItems.length-1,avatarViewerIndex+dir));renderAvatarViewer();}
async function deleteViewedAvatar(){
  if(avatarViewerUserId!==DB.session)return;
  const users=DB.users,u=users.find(x=>x.id===DB.session);if(!u)return;
  const currentIndex=avatarViewerItems.length-1;
  if(avatarViewerIndex===currentIndex){
    u.avatarHistory=u.avatarHistory||[];
    u.avatar=u.avatarHistory.pop()||'';
  }else{
    u.avatarHistory=(u.avatarHistory||[]).filter((_,i)=>i!==avatarViewerIndex);
  }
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

/* Отправка контакта */
function attachContact() {
  closeAttach();
  const list = $('contact-picker-list');
  const myC = myContacts().map(id => DB.users.find(u => u.id === id)).filter(u => u && !u.deleted);
  
  if (!myC.length) {
    list.innerHTML = `<div class="empty">${t('no_contacts_to_send')}</div>`;
  } else {
    list.innerHTML = myC.map(u => `
      <div class="item" onclick="sendContact('${u.id}')">
        <div class="avatar">${avatarHTML(u)}</div>
        <div class="info">
          <div class="name">${esc(u.name)}</div>
          <div class="sub">@${esc(u.nick)}</div>
        </div>
      </div>
    `).join('');
  }
  $('contact-picker-modal').classList.add('open');
}

async function sendContact(userId) {
  $('contact-picker-modal').classList.remove('open');
  const u = DB.users.find(x => x.id === userId);
  if (!u) return;if(!currentChatId||!canPostHere())return alert(t('cannot_send'));
  
  await pushMessage(currentChatId, {
    id: 'm' + Date.now(),
    from: DB.session,
    text: '', // Текст не нужен, отрисуем карточкой
    ts: Date.now(),
    reactions: {},
    mediaType: 'contact',
    contactData: { nick: u.nick, name: u.name, id: u.id }
  });
  renderMessages();
}

/* Отправка геолокации */
function attachLocation() {
  closeAttach();
  $('loc-lat').value = '';
  $('loc-lon').value = '';
  $('location-modal').classList.add('open');
}

function getMyLocation() {
  if (!navigator.geolocation) return alert('Геолокация не поддерживается браузером.');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      $('loc-lat').value = pos.coords.latitude.toFixed(6);
      $('loc-lon').value = pos.coords.longitude.toFixed(6);
    },
    () => alert('Не удалось получить геолокацию. Введите координаты вручную.')
  );
}

async function sendCustomLocation() {
  const lat = $('loc-lat').value.trim();
  const lon = $('loc-lon').value.trim();
  if (!lat || !lon || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon)) || Number(lat)<-90 || Number(lat)>90 || Number(lon)<-180 || Number(lon)>180) return alert('Введите корректные координаты: широта от -90 до 90, долгота от -180 до 180.');
  
  $('location-modal').classList.remove('open');
  
  await pushMessage(currentChatId, {
    id: 'm' + Date.now(),
    from: DB.session,
    text: '',
    ts: Date.now(),
    reactions: {},
    mediaType: 'location',
    locationData: { lat: parseFloat(lat), lon: parseFloat(lon) }
  });
  renderMessages();
}
function attachOther(){closeAttach();alert(t('other_unavailable'));}

/* ---------- Профиль + медиа ---------- */
async function collectMedia(cid){
  const raw = (DB.chats[cid] || []).filter(m => !m.deletedForAll && !(m.deletedFor || []).includes(DB.session));
  const media = [];   // фото/видео
  const voice = [];   // голосовые/видеосообщения
  const files = [];   // документы
  const links = [];   // ссылки
  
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
      const re = /(https?:\/\/[^\s]+)/g;
      let match;
      while((match = re.exec(m.text))) links.push({ url: match[1], ts: m.ts });
    }
  }
  return { media, voice, files, links };
}
async function renderMediaGrid(cid){
  const raw = (DB.chats[cid] || []).filter(m => !m.deletedForAll && !(m.deletedFor || []).includes(DB.session));
  const grid = $('media-grid');
  grid.innerHTML = '<div class="empty">Загрузка...</div>';
  
  const mediaItems = [];
  for(const m of raw){
    let dec = m;
    // Расшифровываем, если нужно
    dec = await decryptMessageFields(m);
    
    if(Array.isArray(dec.attachments)){
      for(let i=0; i < dec.attachments.length; i++){
        const a = dec.attachments[i];
        if(a.mediaType !== 'document' && a.mediaType !== 'voice' && a.mediaType !== 'videocircle' && a.media) {
          mediaItems.push({ ...a, mid: m.id, attIndex: i });
        }
      }
    } else if (dec.media && dec.mediaType !== 'document' && dec.mediaType !== 'voice' && dec.mediaType !== 'videocircle') {
      mediaItems.push({ media: dec.media, mediaType: dec.mediaType, mid: m.id, attIndex: 0 });
    }
  }
  
  if(!mediaItems.length) { if(profileMediaCat==='media')grid.innerHTML = '<div class="empty">Медиа пока нет</div>'; return; }
  
  grid.innerHTML = mediaItems.map(a => {
    if(a.mediaType === 'video') return `<video src="${a.media}" onerror="mediaError(this)" onclick="openLightbox('${a.mid}', ${a.attIndex}, '${cid}')"></video>`;
    return `<img src="${a.media}" onerror="mediaError(this)" alt="Медиа недоступно" onclick="openLightbox('${a.mid}', ${a.attIndex}, '${cid}')">`;
  }).join('');
}
async function renderVoiceList(cid){
  const {voice}=await collectMedia(cid);const box=$('links-list');
  if(!voice.length){box.innerHTML=`<div class="empty">${t('no_voice')}</div>`;return;}
  box.innerHTML=voice.map(v=>{
    if(v.mediaType==='videocircle')return `<div class="file-item" style="cursor:pointer" onclick="openLightbox('${v.mid}', 0, '${cid}')"><span class="f-ico">📹</span><div style="flex:1">${t('videocircle')} · ${fmtDur(v.duration||0)}</div></div>`;
    return `<div class="file-item" style="cursor:pointer" onclick="openLightbox('${v.mid}', 0, '${cid}')"><span class="f-ico">🎤</span><div style="flex:1">${t('voice')} · ${fmtDur(v.duration||0)}</div></div>`;
  }).join('');
}
async function renderFilesList(cid){
  const {files}=await collectMedia(cid);const box=$('links-list');
  if(!files.length){box.innerHTML=`<div class="empty">${t('no_files')}</div>`;return;}
  box.innerHTML=files.map(a=>`<div class="file-item"><span class="f-ico">📄</span><a href="${a.media}" download="${esc(a.fileName||'document')}">${esc(a.fileName||t('download'))}</a></div>`).join('');
}
async function renderLinksList(cid){
  const {links}=await collectMedia(cid);const box=$('links-list');
  if(!links.length){box.innerHTML=`<div class="empty">${t('no_links')}</div>`;return;}
  box.innerHTML=links.map(l=>`<div class="link-item"><a href="${l.url}" target="_blank" rel="noopener">${esc(l.url)}</a></div>`).join('');
}
function openProfile(uid){
  $('convo-settings').style.display='none';$('media-cats').style.display='flex';$('profile-actions').style.display='flex';
  const u=DB.users.find(x=>x.id===uid);if(!u)return;currentOtherId=uid;$('profile-header-title').textContent=t('profile');
  const about=(u.about||'').trim();
  $('profile-card').innerHTML=`<div class="avatar" style="cursor:${u.avatar?'zoom-in':'default'}" ${u.avatar?`onclick="openAvatarViewer('${u.id}')"`:''}>${avatarHTML(u)}</div><h2>${esc(u.name)}</h2><div class="pnick">@${esc(u.nick)}</div>${about?`<div class="status profile-about">${esc(about).replace(/\n/g,'<br>')}</div>`:''}<div class="profile-contact">${esc(u.contact||'')}</div>`;
  const own=uid===DB.session;
  $('profile-chat-btn').textContent=own?t('settings'):t('open_chat');
  $('profile-chat-btn').onclick=()=>own?openSettings():openChat(uid);const cid=chatIdWith(uid);
  profileMediaCat='media';['media','voice','files','links'].forEach(k=>$('mcat-'+k)?.classList.toggle('active',k==='media'));
  $('media-grid').style.display='grid';$('links-list').style.display='none';renderMediaGrid(cid);showScreen('scr-profile');
}
function openSupportProfile(){
  $('convo-settings').style.display='none';$('media-cats').style.display='flex';$('profile-actions').style.display='flex';
  $('profile-header-title').textContent = t('support');
  $('profile-card').innerHTML = `
    <div class="avatar sq" style="background:#2ecc71; font-size:34px;">🛟</div>
    <h2>${t('support')}</h2>
    <div class="pnick">@support</div>
    <div class="status">${t('support_private')}</div>
  `;
  $('profile-chat-btn').onclick = () => openSupport();
  
  profileMediaCat = 'media';
  ['media','voice','files','links'].forEach(k => $('mcat-' + k)?.classList.toggle('active', k === 'media'));
  $('media-grid').style.display = 'grid';
  $('links-list').style.display = 'none';
  renderMediaGrid(supportChatId());
  showScreen('scr-profile');
}
function openConvoProfile(cid){
  const c=DB.convos.find(x=>x.id===cid);if(!c)return;currentConvo=c;currentChatId=cid;$('profile-header-title').textContent=c.kind==='channel'?(canManageConvo(c)?'Настройки канала':'Информация о канале'):(canManageConvo(c)?'Настройки группы':'Информация о группе');
  const owner=c.ownerId===DB.session;const admin=canManageConvo(c);const avatar=convoAvatarHTML(c);
  $('profile-card').innerHTML=`<div class="avatar sq convo-avatar ${admin?'editable':''}" ${admin?`onclick="$('convo-avatar-input').click()" title="Сменить аватарку"`:''}>${avatar}</div>${admin?`<input id="convo-avatar-input" type="file" accept="image/*" hidden onchange="saveConvoAvatar('${c.id}',this)">` : ''}<h2>${esc(c.title)}</h2><div class="pnick">${c.kind==='channel'?'📢 '+t('channel'):'👥 '+t('group')} · ${c.members.length}</div><p class="set-note">${esc(c.description||'Описание не добавлено')}</p><button class="ghost members-open-btn" onclick="showConvoMembers('${c.id}')">👥 Посмотреть участников (${c.members.length})</button>`;
  renderConvoSettings(c);
  profileMediaCat='media';['media','voice','files','links'].forEach(k=>$('mcat-'+k)?.classList.toggle('active',k==='media'));
  $('media-cats').style.display='flex';$('media-grid').style.display='grid';$('links-list').style.display='none';$('profile-actions').style.display='none';showScreen('scr-profile');renderMediaGrid(c.id);
}
function saveConvoAvatar(cid,input){const c=DB.convos.find(x=>x.id===cid);const f=input.files&&input.files[0];if(!c||!canManageConvo(c)||!f)return;if(!f.type.startsWith('image/'))return alert('Выберите изображение');if(f.size>5*1024*1024)return alert('Аватарка должна быть меньше 5 МБ');const r=new FileReader();r.onload=async e=>{c.avatar=e.target.result;DB.convos=DB.convos;await DB.flush();openConvoProfile(cid);};r.readAsDataURL(f);}

function renderConvoSettings(c){
  const host=$('convo-settings');if(!host)return;const owner=c.ownerId===DB.session,admin=canManageConvo(c);if(!admin){host.style.display='none';host.innerHTML='';return;}host.style.display='block';const st=c.settings||(c.settings={whoCanPost:c.kind==='channel'?'admins':'members',whoCanAdd:'admins',media:true,links:true,stickers:true,pin:true,invite:true,history:'visible',slowMode:0,approval:false,forwarding:true,admins:[],banned:[]});
  const row=(label,key,yes,no)=>`<label class="set-row"><span>${label}</span><select ${admin?'':'disabled'} onchange="setConvoSetting('${c.id}','${key}',this.value)"><option value="true" ${st[key]===true?'selected':''}>${yes||'Включено'}</option><option value="false" ${st[key]===false?'selected':''}>${no||'Выключено'}</option></select></label>`;
  host.innerHTML=`<section class="settings-section"><h3>Основные настройки</h3>
    <label class="set-row"><span>Название</span><input ${admin?'':'disabled'} maxlength="60" value="${esc(c.title)}" onchange="renameConvo('${c.id}',this.value)"></label>
    <label class="set-row vertical"><span>Описание</span><textarea ${admin?'':'disabled'} maxlength="300" onchange="describeConvo('${c.id}',this.value)" placeholder="О чём эта ${c.kind==='channel'?'канал':'группа'}?">${esc(c.description||'')}</textarea></label>
    <div class="set-row"><span>Тип</span><b>${c.hidden?'Приватная':'Публичная'}</b><button class="ghost" ${admin?'':'disabled'} onclick="toggleConvoPrivacy('${c.id}')">Изменить</button></div>
    <div class="set-row"><span>Участники / подписчики</span><b>${c.members.length}</b>${admin?`<button class="ghost" onclick="showConvoMembers('${c.id}')">Управлять</button>`:''}</div>
    <div class="set-row"><span>Пригласительная ссылка</span><button class="ghost" ${st.invite===false?'disabled':''} onclick="copyConvoInvite('${c.id}')">Копировать</button></div>
    </section>
    <section class="settings-section"><h3>Права участников</h3>
    <label class="set-row"><span>Кто может отправлять сообщения</span><select ${admin?'':'disabled'} onchange="setConvoSetting('${c.id}','whoCanPost',this.value)"><option value="members" ${st.whoCanPost==='members'?'selected':''}>Все участники</option><option value="admins" ${st.whoCanPost==='admins'?'selected':''}>Только администраторы</option></select></label>
    <label class="set-row"><span>Кто может добавлять участников</span><select ${admin?'':'disabled'} onchange="setConvoSetting('${c.id}','whoCanAdd',this.value)"><option value="members" ${st.whoCanAdd==='members'?'selected':''}>Все участники</option><option value="admins" ${st.whoCanAdd!=='members'?'selected':''}>Только администраторы</option></select></label>
    ${row('Отправка фото и файлов','media')}${row('Отправка ссылок','links')}
    <label class="set-row"><span>Медленный режим</span><select ${admin?'':'disabled'} onchange="setConvoSetting('${c.id}','slowMode',this.value)"><option value="0" ${!st.slowMode?'selected':''}>Выключен</option><option value="5" ${st.slowMode==5?'selected':''}>5 секунд</option><option value="15" ${st.slowMode==15?'selected':''}>15 секунд</option><option value="30" ${st.slowMode==30?'selected':''}>30 секунд</option><option value="60" ${st.slowMode==60?'selected':''}>1 минута</option></select></label>
    <label class="set-row"><span>История для новых участников</span><select ${admin?'':'disabled'} onchange="setConvoSetting('${c.id}','history',this.value)"><option value="visible" ${st.history!=='hidden'?'selected':''}>Видна</option><option value="hidden" ${st.history==='hidden'?'selected':''}>Скрыта</option></select></label>
    ${row('Заявки на вступление','approval','Включены','Выключены')}
    ${row('Разрешить пересылку сообщений','forwarding','Разрешена','Запрещена')}
    </section>
    ${owner?`<section class="settings-section"><h3>Управление создателя</h3><button class="danger" onclick="deleteConvo('${c.id}')">🗑 Удалить ${c.kind==='channel'?'канал':'группу'} навсегда</button></section>`:`<section class="settings-section"><button class="danger" onclick="leaveConvo('${c.id}')">Покинуть ${c.kind==='channel'?'канал':'группу'}</button></section>`}`;
}
function setConvoSetting(cid,key,value){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c))return;c.settings=c.settings||{};c.settings[key]=['true','false'].includes(value)?value==='true':(key==='slowMode'?Number(value):value);DB.convos=DB.convos;currentConvo=c;}
function renameConvo(cid,value){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c))return;value=value.trim();if(value.length<2)return alert('Название должно содержать минимум 2 символа');c.title=value;DB.convos=DB.convos;openConvoProfile(cid);}
function describeConvo(cid,value){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c))return;c.description=value.trim();DB.convos=DB.convos;}
function toggleConvoPrivacy(cid){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c))return;c.hidden=!c.hidden;DB.convos=DB.convos;openConvoProfile(cid);}
function copyConvoInvite(cid){const c=DB.convos.find(x=>x.id===cid);if(!c)return;const url=location.origin+location.pathname+'?join='+encodeURIComponent(cid);navigator.clipboard?.writeText(url).then(()=>showToast({name:'Ссылка скопирована'},c.title),()=>prompt('Скопируйте ссылку',url));}
function showConvoMembers(cid){const c=DB.convos.find(x=>x.id===cid);if(!c||!c.members)return;const host=$('member-list');const owner=c.ownerId===DB.session,admin=canManageConvo(c);let html=c.members.map(uid=>{const u=DB.users.find(x=>x.id===uid);const isAdmin=(c.settings?.admins||[]).includes(uid)||uid===c.ownerId;return `<div class="item member-profile-row" onclick="openMemberProfile('${uid}')"><div class="avatar">${u?avatarHTML(u):'👤'}</div><div class="info"><div class="name">${esc(u?.name||'Пользователь')}</div><div class="sub">${uid===c.ownerId?'Создатель':isAdmin?'Администратор':'Участник'}</div></div>${owner&&uid!==DB.session?`<button class="ghost member-action" onclick="event.stopPropagation();toggleConvoAdmin('${cid}','${uid}')">${isAdmin?'Снять админа':'Назначить админом'}</button>`:''}${admin&&uid!==DB.session&&uid!==c.ownerId&&!((c.settings?.admins||[]).includes(uid)&&!owner)?`<button class="danger member-action" onclick="event.stopPropagation();removeConvoMember('${cid}','${uid}')">Удалить</button>`:''}</div>`}).join('');
  if(admin&&(c.joinRequests||[]).length)html+='<h3>Заявки на вступление</h3>'+c.joinRequests.map(uid=>{const u=DB.users.find(x=>x.id===uid);return `<div class="item"><div class="info"><div class="name">${esc(u?.name||'Пользователь')}</div><div class="sub">Ожидает подтверждения</div></div><button class="ghost" onclick="resolveJoinRequest('${cid}','${uid}',true)">Принять</button><button class="danger" onclick="resolveJoinRequest('${cid}','${uid}',false)">Отклонить</button></div>`}).join('');
  const mayAdd=owner||c.settings?.whoCanAdd==='members'||(c.settings?.admins||[]).includes(DB.session);if(mayAdd)html+=`<button class="del-me" onclick="addConvoContacts('${cid}')">＋ Добавить из контактов</button>`;
  host.innerHTML=html||'<div class="empty">Пока никого нет</div>';$('member-modal').classList.add('open');}
function openMemberProfile(uid){$('member-modal').classList.remove('open');if(DB.users.some(x=>x.id===uid))openProfile(uid);}

function resolveJoinRequest(cid,uid,accept){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c))return;c.joinRequests=(c.joinRequests||[]).filter(x=>x!==uid);if(accept&&!c.members.includes(uid)){c.members.push(uid);c.joinedAt=c.joinedAt||{};c.joinedAt[uid]=Date.now();logConvoEvent(cid,`${DB.users.find(x=>x.id===uid)?.name||'Пользователь'} присоединился${c.kind==='channel'?' к каналу':' к группе'}`);}DB.convos=DB.convos;showConvoMembers(cid);}
function addConvoContacts(cid){const c=DB.convos.find(x=>x.id===cid);if(!c)return;const can=c.ownerId===DB.session||c.settings?.whoCanAdd==='members'||(c.settings?.admins||[]).includes(DB.session);if(!can)return alert('У вас нет прав добавлять участников');const available=myContacts().filter(uid=>!c.members.includes(uid));if(!available.length)return alert('Нет контактов, которых можно добавить');const choices=available.map(uid=>{const u=DB.users.find(x=>x.id===uid);return `${u?.name||u?.nick||uid} (${uid})`;}).join('\n');const chosen=prompt('Введите ID пользователя из списка для добавления:\n'+choices,available[0]);if(!chosen||!available.includes(chosen.trim()))return;c.members.push(chosen.trim());c.joinedAt=c.joinedAt||{};c.joinedAt[chosen.trim()]=Date.now();DB.convos=DB.convos;logConvoEvent(cid,`${DB.users.find(x=>x.id===chosen.trim())?.name||'Пользователь'} добавлен${c.kind==='channel'?' в канал':' в группу'}`);showConvoMembers(cid);}

function toggleConvoAdmin(cid,uid){const c=DB.convos.find(x=>x.id===cid);if(!c||c.ownerId!==DB.session)return;c.settings=c.settings||{};c.settings.admins=c.settings.admins||[];c.settings.admins=c.settings.admins.includes(uid)?c.settings.admins.filter(x=>x!==uid):[...c.settings.admins,uid];DB.convos=DB.convos;showConvoMembers(cid);}
function removeConvoMember(cid,uid){const c=DB.convos.find(x=>x.id===cid);if(!c||!canManageConvo(c)||uid===c.ownerId)return;if(!isConvoAdmin(c)&&!canManageConvo(c))return;if(c.ownerId!==DB.session&&((c.settings?.admins||[]).includes(uid)))return;const name=DB.users.find(x=>x.id===uid)?.name||'Пользователь';c.members=c.members.filter(x=>x!==uid);c.settings.admins=(c.settings.admins||[]).filter(x=>x!==uid);DB.convos=DB.convos;logConvoEvent(cid,`${name} удалён${c.kind==='channel'?' из канала':' из группы'}`);showConvoMembers(cid);}
function deleteConvo(cid){const c=DB.convos.find(x=>x.id===cid);if(!c||c.ownerId!==DB.session)return alert('Удалить может только создатель');if(!confirm(`Удалить ${c.kind==='channel'?'канал':'группу'} «${c.title}» у всех участников? Это действие нельзя отменить.`))return;DB.convos=DB.convos.filter(x=>x.id!==cid);const chats={...DB.chats};delete chats[cid];DB.chats=chats;DB.hiddenChats=Object.fromEntries(Object.entries(DB.hiddenChats).map(([u,a])=>[u,a.filter(x=>x!==cid)]));$('convo-settings').innerHTML='';openMain();}
function leaveConvo(cid){const c=DB.convos.find(x=>x.id===cid);if(!c||c.ownerId===DB.session)return;if(!confirm('Покинуть эту беседу?'))return;const name=me()?.name||'Пользователь';c.members=c.members.filter(x=>x!==DB.session);c.settings.admins=(c.settings.admins||[]).filter(x=>x!==DB.session);DB.convos=DB.convos;logConvoEvent(cid,`${name} покинул${c.kind==='channel'?' канал':' группу'}`);openMain();}

function switchMediaCat(cat){
  profileMediaCat=cat;['media','voice','files','links'].forEach(k=>$('mcat-'+k)?.classList.toggle('active',k===cat));
  const cid=currentConvo?currentConvo.id:(currentOtherId==='support'?supportChatId():(currentOtherId?chatIdWith(currentOtherId):null));if(!cid)return;
  if(cat==='media'){$('media-grid').style.display='grid';$('links-list').style.display='none';renderMediaGrid(cid);}
  else if(cat==='voice'){$('media-grid').style.display='none';$('links-list').style.display='flex';renderVoiceList(cid);}
  else if(cat==='files'){$('media-grid').style.display='none';$('links-list').style.display='flex';renderFilesList(cid);}
  else{$('media-grid').style.display='none';$('links-list').style.display='flex';renderLinksList(cid);}
}

/* ---------- ЛАЙТБОКС ---------- */
let touchStartX = 0;
let touchEndX = 0;

async function openLightbox(mid, index = 0, cidOverride = null) {
  if (DB.clickOpen === '0') return;
  
  // Ищем в текущем чате, либо в чате профиля
  let cid = cidOverride || currentChatId;
  if (!cid && currentOtherId==='support') cid=supportChatId();
  if (!cid && currentOtherId) cid = chatIdWith(currentOtherId);
  if (!cid && currentConvo) cid = currentConvo.id;
  
  const raw = DB.chats[cid] || [];
  const m = raw.find(x => x.id === mid);
  if(!m) return;
  
  const decrypted = await decryptMessageFields(m);
  
  currentLbMsgId = mid;
  currentLbChatId = cid; // Запоминаем, из какого чата открыли
  
  if(decrypted.attachments && decrypted.attachments.length) {
    currentLbAttachments = decrypted.attachments;
  } else {
    currentLbAttachments = [{ media: decrypted.media, mediaType: decrypted.mediaType, fileName: decrypted.fileName }];
  }
  
  currentLbIndex = Math.max(0, Math.min(index, currentLbAttachments.length - 1));
  renderLightboxContent();
  
  $('lb-find-btn').style.display = 'flex';
  $('lightbox').classList.add('open');
  document.body.classList.add('lb-open');
}

function renderLightboxContent() {
  const att = currentLbAttachments[currentLbIndex];
  if (!att) return;
  let mediaSrc = att.media;
  if (mediaSrc && typeof mediaSrc === 'object') {
    mediaSrc = ''; // Если объект - значит зашифровано, покажем заглушку
  }
  const mediaType = att.mediaType;
  const title = att.fileName || t('media');
  currentLbMedia = mediaSrc;
  $('lb-title').textContent = `${title} (${currentLbIndex + 1}/${currentLbAttachments.length})`;
  const wrap = $('lb-media-wrap');
  wrap.innerHTML = ''; 
  if(!mediaSrc) {
    wrap.innerHTML = `<div style="color:#fff; text-align:center;">Ошибка: файл зашифрован или поврежден</div>`;
  } else if(mediaType === 'video' || mediaType === 'videocircle') { 
    wrap.innerHTML = `<video src="${esc(mediaSrc)}" controls autoplay playsinline style="max-width:100%;max-height:100%;"></video>`; 
  } else if(mediaType === 'voice') {
    wrap.innerHTML = `<audio src="${esc(mediaSrc)}" controls autoplay></audio>`;
  } else { 
    wrap.innerHTML = `<img src="${esc(mediaSrc)}" alt="Медиа" style="max-width:100%;max-height:100%;object-fit:contain;">`; 
  }
  
  $('lb-prev').style.display = currentLbIndex > 0 ? 'flex' : 'none';
  $('lb-next').style.display = currentLbIndex < currentLbAttachments.length - 1 ? 'flex' : 'none';
}

function lightboxNav(dir) {
  if(!currentLbAttachments) return;
  const newIndex = currentLbIndex + dir;
  if(newIndex >= 0 && newIndex < currentLbAttachments.length) {
    currentLbIndex = newIndex;
    renderLightboxContent();
  }
}

function closeLightbox(e) {
  if(e && e.target !== $('lightbox') && !e.target.closest('.lb-btn') && e.target.id !== 'lb-media-wrap') return;
  $('lightbox').classList.remove('open'); $('lb-media-wrap').innerHTML = ''; currentLbMedia = null;
  document.body.classList.remove('lb-open');
}

const lbContentEl = document.getElementById('lb-content');
if (lbContentEl) {
  lbContentEl.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, {passive: true});

  lbContentEl.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchEndX < touchStartX - 50) lightboxNav(1);
    if (touchEndX > touchStartX + 50) lightboxNav(-1);
  }, {passive: true});
}

function downloadMedia() {
  if(!currentLbMedia) return;
  const a = document.createElement('a'); a.href = currentLbMedia; a.download = $('lb-title').textContent || 'media';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}
function findInChat() {
  if(!currentLbMsgId) return; closeLightbox();
  const cid = currentLbChatId || (currentConvo ? currentConvo.id : chatIdWith(currentOtherId));
  if(currentLbChatId===supportChatId())openSupport();
  else if(currentLbChatId && currentLbChatId.includes('|')) openChat(currentLbChatId.split('|').find(x=>x!==DB.session));
  else openConvoChat(cid);
  setTimeout(() => { jumpToMsg(currentLbMsgId); }, 300);
}

/* ---------- Удаление чата ---------- */
function askDeleteChat(){$('delchat-modal').classList.add('open');}
function closeChatDeleteModal(){$('delchat-modal').classList.remove('open');}
async function deleteChatForMe(){const h=DB.hiddenChats;h[DB.session]=h[DB.session]||[];h[DB.session].push(currentChatId);DB.hiddenChats=h;closeChatDeleteModal();await DB.flush();openMain();}
async function deleteChatForAll(){if(!currentChatId)return closeChatDeleteModal();const chats=DB.chats;delete chats[currentChatId];DB.chats=chats;closeChatDeleteModal();await IDB.deleteChat(currentChatId).catch(()=>{});openMain();}

/* ---------- Меню / настройки ---------- */
function toggleDrawer(){$('main-drawer').classList.toggle('open');}
function openMyProfile(){if(DB.session)openProfile(DB.session);}
function openSettings(){
  const u=me();if(!u)return;$('set-name').value=u.name||'';$('set-nick').value=u.nick||'';$('set-about').value=u.about||'';$('set-contact-cur').textContent=u.contact||'';
  $('set-avatar').innerHTML=u.avatar?`<img src="${u.avatar}" alt="">`:esc((u.name||'?')[0].toUpperCase());
  $('set-created').textContent=t('acc_created')+new Date(u.created).toLocaleString(DB.language||'ru');
  ['find','lastseen','groups'].forEach(k=>{const seg=$('seg-'+k);if(!seg)return;seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===((u.privacy||{})[k]||'all')));});
  $('set-dark').checked=DB.theme==='dark';$('set-sound').checked=DB.mute!=='1';$('set-notif').checked=DB.notif==='1';$('set-encrypt-all').checked=DB.encryption==='1';
  
  const fontVal = DB.fontSize || 'medium';
  $('seg-font').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === fontVal));
  
  const wpVal = DB.wallpaper || 'default';
  $('seg-wallpaper').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === wpVal));
  
  const alVal = DB.autoLoad || 'wifi';
  $('seg-autoload').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === alVal));
  
  $('set-clickopen').checked = DB.clickOpen !== '0';
  $('select-double-reaction').value = u.doubleTapReaction || '❤️';
  
  const langVal = DB.language || 'ru';
  $('select-lang').value = langVal;

  showScreen('scr-settings');
}
async function saveProfile(){
  const u=me();if(!u)return;err('set-profile-err','');const users=DB.users;const acc=users.find(x=>x.id===u.id);
  const newNick=$('set-nick').value.trim().toLowerCase();if(newNick&&newNick!==acc.nick){if(!/^[a-z0-9_\.]{3,}$/.test(newNick))return err('set-profile-err',t('nick_err'));if(users.some(x=>x.id!==acc.id&&x.nick===newNick))return err('set-profile-err',t('nick_taken'));acc.nick=newNick;}
  acc.name=$('set-name').value.trim()||acc.name;acc.about=$('set-about').value.trim();DB.users=users;await DB.flush();
  err('set-profile-err',t('saved')+' ✓');$('drawer-nick').textContent='@'+acc.nick;
}
async function changePassword(){
  err('set-pass-err','');const u=me();if(!u)return;const cur=$('set-pass-cur').value,n1=$('set-pass-new').value,n2=$('set-pass-new2').value;
  if(u.pass!==cur)return err('set-pass-err',t('cur_pass_wrong'));if(n1.length<8)return err('set-pass-err',t('pass_8'));if(n1!==n2)return err('set-pass-err',t('pass_mismatch'));
  const owned={};for(const [cid,msgs] of Object.entries(DB.chats)){if(chatBelongsToUser(cid,u.id)){owned[cid]=[];for(const m of msgs)owned[cid].push(await decryptMessageFields(m));}}
  const users=DB.users;users.find(x=>x.id===u.id).pass=n1;DB.users=users;await initEncryption(n1);
  for(const [cid,msgs] of Object.entries(owned)){const shouldEncrypt=DB.encryption==='1'||DB.encryptedChats?.[cid]==='1';const next=[];for(const m of msgs)next.push(shouldEncrypt?await encryptMessageFields(m):m);DB.chats[cid]=next;}
  await DB.flush();err('set-pass-err',t('pass_changed')+' ✓');$('set-pass-cur').value=$('set-pass-new').value=$('set-pass-new2').value='';
}
async function changeContact(){
  err('set-contact-err','');const u=me();if(!u)return;const raw=$('set-contact').value.trim();if(!isEmail(raw)&&!isPhone(raw))return err('set-contact-err',t('invalid_contact'));
  const norm=normContact(raw);if(DB.users.some(x=>x.id!==u.id&&normContact(x.contact).toLowerCase()===norm.toLowerCase()))return err('set-contact-err',t('contact_exists'));
  if(!contactCodeState){contactCodeState={contact:norm,code:String(Math.floor(100000+Math.random()*900000))};$('set-demo-code').textContent=contactCodeState.code;$('set-contact-code-wrap').style.display='block';$('set-contact-btn').textContent=t('confirm_code');return;}
  if($('set-contact-code').value.trim()!==contactCodeState.code)return err('set-contact-err',t('invalid_code'));
  const users=DB.users;users.find(x=>x.id===u.id).contact=contactCodeState.contact;DB.users=users;contactCodeState=null;
  $('set-contact-code-wrap').style.display='none';$('set-contact-btn').textContent=t('send_code');$('set-contact').value='';$('set-contact-cur').textContent=u.contact;await DB.flush();err('set-contact-err',t('contact_changed')+' ✓');
}
function setPrivacy(kind,val){
  const u=me();if(!u)return;const users=DB.users;const acc=users.find(x=>x.id===u.id);acc.privacy=acc.privacy||{};acc.privacy[kind]=val;DB.users=users;
  const seg=$('seg-'+kind);if(seg)seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===val));DB.flush();
}

/* ---------- Новые настройки ---------- */
function setFontSize(size) {
  DB.fontSize = size;
  $('seg-font').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === size));
  applyFontSize();
  DB.flush();
}
function setWallpaper(wp) {
  DB.wallpaper = wp;
  $('seg-wallpaper').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === wp));
  applyWallpaper();
  DB.flush();
}
function setAutoLoad(val) {
  DB.autoLoad = val;
  $('seg-autoload').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === val));
  DB.flush();
}
function toggleClickOpen() {
  DB.clickOpen = $('set-clickopen').checked ? '1' : '0';
  DB.flush();
}

function toggleDarkSetting(){DB.theme=$('set-dark').checked?'dark':'light';applyTheme();DB.flush();}
function toggleSound(){DB.mute=$('set-sound').checked?'0':'1';applyMute();DB.flush();}
function toggleNotifSetting(){DB.notif=$('set-notif').checked?'1':'0';if(DB.notif==='1'&&'Notification' in window)Notification.requestPermission();DB.flush();}

function toggleEncryptionAll(){
  DB.encryption = $('set-encrypt-all').checked ? '1' : '0';
  encryptEnabled = DB.encryption === '1';
  DB.flush();
}

function openProfileSettings() {
  $('profile-settings-modal').classList.add('open');
  let cid = currentChatId || (currentOtherId ? chatIdWith(currentOtherId) : null) || (currentConvo ? currentConvo.id : null);
  
  // Проверяем, включено ли шифрование для этого чата (если оно не глобальное)
  const chatEnc = DB.encryptedChats?.[cid] === '1';
  $('set-encrypt-chat').checked = DB.encryption === '1' || chatEnc;
  $('set-encrypt-chat').disabled = DB.encryption === '1'; // Если включено глобально, нельзя выключить тут
}

async function toggleChatEncryption() {
  let cid = currentChatId || (currentOtherId ? chatIdWith(currentOtherId) : null) || (currentConvo ? currentConvo.id : null);
  if (!cid) return;
  
  if (!DB.encryptedChats) DB.encryptedChats = {};
  DB.encryptedChats[cid] = $('set-encrypt-chat').checked ? '1' : '0';
  
  // Если включаем для чата, нужно перешифровать старые сообщения (упрощенно - только новые)
  // Для полной безопасности нужно перебрать DB.chats[cid] и пересохранить.
  if ($('set-encrypt-chat').checked) {
    if(!sessionKey) await initEncryption(me().pass);
    const msgs = DB.chats[cid] || [];
    for(let i = 0; i < msgs.length; i++) {
        msgs[i] = await encryptMessageFields(msgs[i]);
    }
    DB.chats[cid] = msgs;
  }
  
  await DB.flush();
  $('profile-settings-modal').classList.remove('open');
  renderMessages(); // Перерисовываем, если это открытый чат
}

function openForgot(){$('forgot-modal').classList.add('open');err('forgot-error','');}
function forgotSendCode(){
  err('forgot-error','');const raw=$('forgot-contact').value.trim();if(!isEmail(raw)&&!isPhone(raw))return err('forgot-error',t('invalid_contact'));
  const v=normContact(raw).toLowerCase();const u=DB.users.find(x=>normContact(x.contact).toLowerCase()===v);if(!u)return err('forgot-error',t('user_not_found'));
  if(u.deleted)return err('forgot-error',t('acc_deleted'));forgotCode=String(Math.floor(100000+Math.random()*900000));forgotAttempts=0;forgotContact=v;forgotCodeAt=Date.now();alert(t('recovery_code')+forgotCode);
}
async function forgotReset(){
  err('forgot-error','');const raw=$('forgot-contact').value.trim();const v=normContact(raw).toLowerCase();const u=DB.users.find(x=>normContact(x.contact).toLowerCase()===v);
  if(!u)return err('forgot-error',t('user_not_found'));if(u.deleted)return err('forgot-error',t('acc_deleted'));if(!forgotCode||v!==forgotContact||Date.now()-forgotCodeAt>10*60*1000){forgotCode=null;forgotContact=null;return err('forgot-error',t('get_code_first'));}if(forgotAttempts>=3)return err('forgot-error',t('too_many_attempts'));
  if($('forgot-code').value.trim()!==forgotCode){forgotAttempts++;return err('forgot-error',t('invalid_code')+' '+ (3-forgotAttempts));}
  const np=$('forgot-newpass').value;if(np.length<8)return err('forgot-error',t('pass_8'));
  const hasEncryptedData=Object.entries(DB.chats).some(([cid,msgs])=>chatBelongsToUser(cid,u.id)&&Array.isArray(msgs)&&msgs.some(m=>{const has=x=>!!(x&&typeof x==='object'&&x.ct);return has(m.text)||has(m.media)||(Array.isArray(m.attachments)&&m.attachments.some(a=>has(a.media)));}));
  if(hasEncryptedData)return err('forgot-error',t('recovery_encrypted_block'));
  const users=DB.users;users.find(x=>x.id===u.id).pass=np;DB.users=users;await DB.flush();$('forgot-modal').classList.remove('open');forgotCode=null;forgotContact=null;forgotCodeAt=0;alert(t('pass_changed_login'));
}
function sendSupport(){const text=$('support-text').value.trim();if(!text)return;ensureSupportChat();pushMessage(supportChatId(),{id:'m'+Date.now(),from:DB.session,text,ts:Date.now(),reactions:{}});$('support-text').value='';alert(t('ticket_sent'));}

/* ---------- Прокрутка чата ---------- */
(function setupScrollButton() {
  const messagesEl = $('messages'); if (!messagesEl) return;
  const btn = document.createElement('button'); btn.className = 'scroll-down-btn'; btn.innerHTML = '↓';
  btn.onclick = () => { messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' }); btn.classList.remove('visible'); };
  const chatScreen = $('scr-chat'); if (chatScreen) chatScreen.appendChild(btn);
  messagesEl.addEventListener('scroll', () => {
    const dist = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight;
    if (dist > 150) btn.classList.add('visible'); else btn.classList.remove('visible');
  });
})();

/* ---------- Таймеры ---------- */
function startTimers(){
  if(incomingTimer)clearInterval(incomingTimer);
  incomingTimer=setInterval(()=>{
    if(!DB.session)return;
    if(currentChatId&&!currentConvo&&currentOtherId)updateChatHeader();
    if(currentConvo)updateConvoHeader();
    if($('scr-main').classList.contains('active'))renderList();
    processScheduled().catch(()=>{});
    ping();
  },5000);
}

// Keep the active account marker synchronously recoverable across reloads/navigation.
window.addEventListener('pagehide', () => {
  try { if (DB.session) localStorage.setItem('ml_session_fallback', DB.session); } catch (e) {}
});

/* ============================================================
   BOOT
   ============================================================ */
(async function boot(){
  try{
    // IndexedDB is the primary store; localStorage is a synchronous recovery copy.
    const fallbackSession = localStorage.getItem('ml_session_fallback') || localStorage.getItem('ml_session');
    await DB.init();
    const savedSession = fallbackSession || DB.session;
    if (savedSession && DB.users.some(u => u.id === savedSession)) {
      DB.session = savedSession;
      localStorage.setItem('ml_session_fallback', savedSession);
      await DB.flush();
    }
    
    applyTheme();applyMute();applyFontSize();applyWallpaper();
    setLanguage(DB.language);
    
    if('Notification' in window&&DB.notif==='1'&&Notification.permission==='default'){Notification.requestPermission();}
    
    // 4. Проверяем, есть ли такой пользователь
    const currentUser = DB.users.find(u => u.id === DB.session);
    
    if(currentUser && !currentUser.deleted){
      $('drawer-nick').textContent='@'+currentUser.nick;
      ensureSupportChat();
      encryptEnabled=(DB.encryption==='1');
      openMain();
      startTimers();
    } else { 
      // Если пользователь не найден, сбрасываем
      DB.session=null; 
      localStorage.removeItem('ml_session_fallback');
      showScreen('scr-login'); 
    }
  } catch(e){ 
    console.error('Boot failed:',e); 
    showScreen('scr-login'); 
  }
})();

window.addEventListener('resize', () => {
  if (!DB.session) return;                    // не залогинен — пропускаем
  if (isDesktop()) {
    document.body.classList.add('app-ready');
    if (currentChatId) document.body.classList.add('chat-open');
    else document.body.classList.remove('chat-open');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  } else {
    if (currentChatId) showScreen('scr-chat');
    else showScreen('scr-main');
  }
});
