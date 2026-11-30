/* ============================================================
   I18N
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
    hidden_privacy:"скрыто настройками приватности", last_seen:"был(а) в сети",
    sms_simulation:"СИМУЛЯЦИЯ SMS/EMAIL API", sent_to:"успешно отправлен на",
    real_phone_err:"Введите реальный номер телефона (например, +7 999 123-45-67) или email.",
    contact_deleted:"Этот контакт принадлежал удалённому аккаунту.", contact_exists:"Этот контакт уже зарегистрирован.",
    invalid_code:"Неверный код.", nick_err:"Ник: мин. 3 символа, латиница/цифры/_/.", nick_taken:"Этот никнейм занят.",
    name_req:"Укажите имя.", pass_short:"Пароль короче 6 символов.", pass_mismatch:"Пароли не совпадают.",
    contact_req:"Контакт не указан.", login_pass_req:"Введите логин и пароль.", invalid_login:"Неверный логин или пароль.",
    acc_deleted:"Аккаунт был удалён.", reason:"Причина", no_reason:"не указана", can_restore:"Можно восстановить", days:"дн.",
    restore_q:"Восстановить?", acc_deleted_long:"Аккаунт удалён более 5 дней назад.",
    del_reason_prompt:"Укажите причину удаления — она будет видна другим пользователям:", reason_req:"Причина не указана — удаление отменено.",
    del_acc_confirm:"Удалить аккаунт?\n\nВ течение 5 дней его можно восстановить, войдя снова.", acc_deleted_alert:"Аккаунт удалён.",
    support_welcome:"Это ваш личный чат поддержки. Опишите проблему или пожелание.", describe_problem:"Опишите проблему...",
    msg_deleted:"Сообщение удалено", attachments:"влож.", video:"Видео", photo:"Фото", document:"Документ", download:"Скачать",
    first_msg:"Напишите первое сообщение 👋", edited:"изменено", forwarded:"Пересланное", user:"Пользователь", you:"Вы",
    schedule_prompt:"Когда отправить? YYYY-MM-DD HH:MM", future_date:"Укажите будущую дату.", enter_msg:"Введите сообщение.",
    scheduled:"Запланировано", will_be_sent:"Будет отправлено", scan_to_find:"Отсканируйте, чтобы найти", nick_copied:"Ник скопирован: ", copy_nick:"Скопируйте ник:",
    cannot_send:"Невозможно отправить.", no_record_support:"Запись не поддерживается.", no_mic:"Нет доступа к микрофону (нужен HTTPS).", no_cam:"Нет доступа к камере (нужен HTTPS).",
    del_all_note:"Можно удалить у всех (прошло меньше 5 минут).", del_me_note:"Прошло больше 5 минут — можно удалить только у себя.",
    too_late_delete:"Прошло больше 5 минут — «удалить у всех» уже нельзя. Удалено только у вас.", edit_msg:"Изменить сообщение:", edit_expired:"Редактировать можно только 5 минут.",
    forward_unavailable:"Пересылка доступна в полной версии", file_too_big:"Файл больше 25 МБ: ", other_unavailable:"Доступно в полной версии.",
    no_media:"Медиа пока нет", no_voice:"Голосовых пока нет", no_files:"Файлов пока нет", no_links:"Ссылок пока нет",
    group_channel:"Группа / канал", acc_created:"Аккаунт создан: ", saved:"Профиль сохранён", cur_pass_wrong:"Текущий пароль неверен.",
    pass_changed:"Пароль изменён", invalid_contact:"Введите корректный контакт.", confirm_code:"Подтвердить код", contact_changed:"Контакт изменён",
    user_not_found:"Пользователь не найден.", get_code_first:"Сначала запросите код.", too_many_attempts:"Превышено число попыток.",
    pass_8:"Пароль должен быть от 8 символов.", pass_changed_login:"Пароль изменён. Войдите с новым паролем.", ticket_sent:"Обращение отправлено в чат поддержки.",
    search_contacts:"Поиск по контактам...", nothing_found:"Ничего не найдено", groups_channels:"Группы и каналы", channel:"канал", group:"группа",
    open:"Открыть", people:"Люди", write:"Написать", add:"Добавить", no_contacts:"Контактов пока нет.<br>Найдите людей во вкладке «Поиск».",
    no_chats:"Чатов пока нет.<br>Найдите людей или создайте группу!", deleted_acc:"🚫 аккаунт удалён", online:"онлайн",
    videocircle:"Видеосообщение", channel_only_owner:"Только владелец канала может писать", members:"участников", subscribers:"подписчиков",
    title_err:"Введите название (мин. 2 символа).", channel_created:"Канал создан", group_created:"Группа создана", private:"приватный", public:"публичный",
    pick_contact:"Отправить контакт", no_contacts_to_send:"У вас пока нет контактов.<br>Добавьте кого-нибудь в разделе «Поиск».",
    send_geo:"Отправить геолокацию", geo_hint:"Введите координаты (Широта, Долгота) или ссылку на карту.",
    geo_lat:"Широта (например, 55.7558)", geo_lon:"Долгота (например, 37.6173)", detect_geo:"📍 Определить мое местоположение",
    geo_location:"Местоположение", geo_coords:"Координаты: ", geo_click_map:"Нажмите, чтобы открыть на карте",
    contact_sent:"Контакт", click_to_write:"Нажмите, чтобы написать",
    chat_settings:"Настройки чата", encrypt_all:"🔒 Шифровать всё", encrypt_note:"Если выключено, вы можете включить шифрование отдельно для конкретных чатов в их профиле.", encrypt_this_chat:"🔐 Шифровать этот чат",
    saved_notes:"Избранное", saved_notes_sub:"Заметки для себя", save_to_saved:"Сохранить в Избранное", qr_title:"QR-код", copy_my_nick:"📋 Скопировать ник", my_qr:"🔳 Мой QR-код",
    ttl_off:"Выкл", ttl_20s:"20 сек", ttl_1m:"1 мин", ttl_5m:"5 мин", ttl_1h:"1 час", ttl_1d:"1 день",
    ttl_0s:"0с", ttl_s:"с", ttl_m:"м", ttl_h:"ч", ttl_d:"д",
    saved_desc:"Здесь вы можете хранить заметки, ссылки и файлы для себя.", saved_placeholder:"Заметка для себя...",
    code_expired:"Срок действия кода истёк. Запросите новый код.",
    toast_channel_created:"📢 Канал создан", toast_group_created:"👥 Группа создана",
    join_request_sent:"Заявка на вступление отправлена создателю.",
    joined_channel:"присоединился к каналу", joined_group:"присоединился к группе",
    new_messages:"Новые сообщения",
    votes_one:"голос", votes_few:"голоса", votes_many:"голосов",
    poll_multiple:"Можно выбрать несколько", poll_single:"Один вариант",
    poll_end_btn:"Окончить опрос", poll_show_results:"Показать результаты", poll_ended_tag:"(завершён)",
    poll_q_req:"Введите вопрос опроса", poll_opts_req:"Добавьте минимум два непустых варианта", max_10_options:"Максимум 10 вариантов",
    poll_option_n:"Вариант {0}",
    poll_ended_votes:"Опрос завершён · проголосовало: {0}", poll_you_voted_votes:"Вы проголосовали · проголосовало: {0}", voted:"проголосовало",
    poll_ended_no_votes:"Опрос завершён — голоса больше не принимаются.", poll_already_voted:"Вы уже проголосовали. Изменить голос нельзя.",
    poll_only_owner:"Только автор опроса может его завершить.", poll_end_confirm:"Завершить опрос? После этого голоса нельзя будет изменить.",
    no_forward_targets:"Нет других чатов для пересылки", fwd_forbidden:"Пересылка в этой группе/канале запрещена",
    left_group:"Вы больше не состоите в этой группе", no_post_rights:"У вас нет прав отправлять сообщения в этот чат", fwd_done:"Сообщение переслано",
    links_disabled:"Отправка ссылок отключена администратором", media_disabled:"Отправка медиа отключена администратором", files_disabled:"Отправка файлов отключена администратором",
    media_send_fail:"Не удалось отправить медиа. Подпись сохранена — попробуйте ещё раз.",
    rec_empty:"Запись не содержит данных. Попробуйте ещё раз.", rec_process_fail:"Не удалось обработать запись.",
    rec_save_fail:"Не удалось сохранить запись. Возможно, закончилась память браузера.",
    rec_too_big:"Запись превышает лимит {0}.", file_too_big_full:"Файл «{0}» весит {1}. Лимит вашей версии: {2}.",
    media_placeholder:"[медиа]", message_placeholder:"[сообщение]", decrypt_failed:"[не удалось расшифровать]", encrypted_tag:"[зашифровано]",
    text_too_long:"Слишком длинный текст",
    pm_chat:"Личный чат",
    pick_image:"Выберите изображение", avatar_too_big:"Аватарка должна быть меньше 5 МБ",
    no_avatar:"Нет аватарки", avatar:"Аватарка", avatar_n_of_n:"Аватарка {0} из {1}",
    geo_unsupported:"Геолокация не поддерживается браузером.", geo_fail:"Не удалось получить геолокацию. Введите координаты вручную.",
    geo_invalid:"Введите корректные координаты: широта от -90 до 90, долгота от -180 до 180.",
        qr_login:"Вход по QR-коду", qr_login_waiting:"Ожидание подтверждения…", qr_login_approved:"Устройство подтверждено. Входим…",
    qr_login_hint:"Подтверждение входа — в «Настройки → Подключённые устройства» на устройстве, где вы уже залогинены.",
    qr_code_not_found:"Код не найден или истёк.", qr_approve:"Подтвердить вход", qr_no_pending:"Нет запросов на вход.",
    qr_enter_code:"Или введите код вручную", qr_approved:"Вход подтверждён!",
    devices:"💻 Подключённые устройства", devices_note:"Устройства с активным входом. Через «Зайти по QR-коду» можно подтвердить вход с нового устройства.",
    device_this:"это устройство", device_terminate:"Завершить сеанс", device_terminate_confirm:"Завершить сеанс на этом устройстве?",
    chat_mute:"🔕 Отключить уведомления этого чата", chat_pin:"📌 Закрепить в «Избранных» (сверху списка)",
    slow_mode_wait:"Медленный режим: подождите {0} сек.",
    ttl_btn:"⏳ Таймер (самоуничтожение)", ttl_btn_on:"⏳ Таймер: {0}", ttl_set:"Таймер установлен: {0}",
    img_edited:"Изображение отредактировано",
    ed_title:"Редактор фото", ed_rotate_l:"Повернуть влево", ed_rotate_r:"Повернуть вправо",
    ed_flip:"Отразить по горизонтали", ed_flip_v:"Отразить по вертикали",
    ed_crop:"Обрезать", ed_apply:"Применить", ed_reset:"Сбросить", ed_done:"Готово",
    ed_brightness:"Яркость", ed_contrast:"Контраст", ed_saturation:"Насыщенность",
    ed_original:"Оригинал", ed_bw:"Ч\u2011Б", ed_sepia:"Сепия", ed_invert:"Инверсия",
    ed_crop_hint:"Выделите область обрезки мышью или пальцем", ed_crop_small:"Слишком маленькая область обрезки"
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
    hidden_privacy:"hidden by privacy settings", last_seen:"last seen", sms_simulation:"SMS/EMAIL API SIMULATION", sent_to:"successfully sent to",
    real_phone_err:"Enter a real phone number (e.g., +1 234 567-89-01) or email.", contact_deleted:"This contact belonged to a deleted account.",
    contact_exists:"This contact is already registered.", invalid_code:"Invalid code.", nick_err:"Nick: min 3 chars, latin/digits/_/.", nick_taken:"This nickname is taken.",
    name_req:"Enter your name.", pass_short:"Password shorter than 6 chars.", pass_mismatch:"Passwords do not match.", contact_req:"Contact not specified.",
    login_pass_req:"Enter login and password.", invalid_login:"Invalid login or password.", acc_deleted:"Account was deleted.",
    reason:"Reason", no_reason:"not specified", can_restore:"Can be restored", days:"days", restore_q:"Restore?", acc_deleted_long:"Account deleted more than 5 days ago.",
    del_reason_prompt:"Enter the reason for deletion — it will be visible to other users:", reason_req:"Reason not specified — deletion cancelled.",
    del_acc_confirm:"Delete account?\n\nYou can restore it within 5 days by logging in again.", acc_deleted_alert:"Account deleted.",
    support_welcome:"This is your personal support chat. Describe the problem or suggestion.", describe_problem:"Describe the problem...",
    msg_deleted:"Message deleted", attachments:"att.", video:"Video", photo:"Photo", document:"Document", download:"Download",
    first_msg:"Write the first message 👋", edited:"edited", forwarded:"Forwarded", user:"User", you:"You",
    schedule_prompt:"When to send? YYYY-MM-DD HH:MM", future_date:"Specify a future date.", enter_msg:"Enter a message.",
    scheduled:"Scheduled", will_be_sent:"Will be sent", scan_to_find:"Scan to find", nick_copied:"Nick copied: ", copy_nick:"Copy nick:",
    cannot_send:"Cannot send.", no_record_support:"Recording not supported.", no_mic:"No microphone access (HTTPS required).", no_cam:"No camera access (HTTPS required).",
    del_all_note:"Can delete for everyone (less than 5 minutes passed).", del_me_note:"More than 5 minutes passed — can delete only for yourself.",
    too_late_delete:"More than 5 minutes passed — 'delete for everyone' is no longer possible. Deleted only for you.", edit_msg:"Edit message:", edit_expired:"Can edit only within 5 minutes.",
    forward_unavailable:"Forwarding available in full version", file_too_big:"File larger than 25 MB: ", other_unavailable:"Available in full version.",
    no_media:"No media yet", no_voice:"No voice messages yet", no_files:"No files yet", no_links:"No links yet",
    group_channel:"Group / Channel", acc_created:"Account created: ", saved:"Profile saved", cur_pass_wrong:"Current password is incorrect.",
    pass_changed:"Password changed", invalid_contact:"Enter a valid contact.", confirm_code:"Confirm code", contact_changed:"Contact changed",
    user_not_found:"User not found.", get_code_first:"Request code first.", too_many_attempts:"Too many attempts.",
    pass_8:"Password must be at least 8 characters.", pass_changed_login:"Password changed. Log in with the new one.", ticket_sent:"Ticket sent to support chat.",
    search_contacts:"Search contacts...", nothing_found:"Nothing found", groups_channels:"Groups & Channels", channel:"channel", group:"group",
    open:"Open", people:"People", write:"Write", add:"Add", no_contacts:"No contacts yet.<br>Find people in the 'Search' tab.",
    no_chats:"No chats yet.<br>Find people or create a group!", deleted_acc:"🚫 account deleted", online:"● online",
    videocircle:"Video message", channel_only_owner:"Only channel owner can write", members:"members", subscribers:"subscribers",
    title_err:"Enter a title (min 2 chars).", channel_created:"Channel created", group_created:"Group created", private:"private", public:"public",
    pick_contact:"Send contact", no_contacts_to_send:"You have no contacts yet.<br>Add someone in the 'Search' tab.",
    send_geo:"Send location", geo_hint:"Enter coordinates (Latitude, Longitude) or a map link.",
    geo_lat:"Latitude (e.g., 40.7128)", geo_lon:"Longitude (e.g., -74.0060)", detect_geo:"📍 Detect my location",
    geo_location:"Location", geo_coords:"Coordinates: ", geo_click_map:"Click to open on map",
    contact_sent:"Contact", click_to_write:"Click to write",
    chat_settings:"Chat settings", encrypt_all:"🔒 Encrypt all", encrypt_note:"If off, you can enable encryption for specific chats in their profile.", encrypt_this_chat:"🔐 Encrypt this chat",
    saved_notes:"Saved", saved_notes_sub:"Notes to self", save_to_saved:"Save to Saved", qr_title:"QR Code", copy_my_nick:"📋 Copy nick", my_qr:"🔳 My QR code",
    ttl_off:"Off", ttl_20s:"20 sec", ttl_1m:"1 min", ttl_5m:"5 min", ttl_1h:"1 hour", ttl_1d:"1 day",
    ttl_0s:"0s", ttl_s:"s", ttl_m:"m", ttl_h:"h", ttl_d:"d",
    saved_desc:"Store your notes, links and files here.", saved_placeholder:"Note to self...",
    code_expired:"The code has expired. Request a new one.",
    toast_channel_created:"📢 Channel created", toast_group_created:"👥 Group created",
    join_request_sent:"Your join request has been sent to the owner.",
    joined_channel:"joined the channel", joined_group:"joined the group",
    new_messages:"New messages",
    votes_one:"vote", votes_few:"votes", votes_many:"votes",
    poll_multiple:"Multiple answers allowed", poll_single:"Single choice",
    poll_end_btn:"End poll", poll_show_results:"Show results", poll_ended_tag:"(ended)",
    poll_q_req:"Enter the poll question", poll_opts_req:"Add at least two non-empty options", max_10_options:"Up to 10 options",
    poll_option_n:"Option {0}",
    poll_ended_votes:"Poll ended · votes: {0}", poll_you_voted_votes:"You voted · votes: {0}", voted:"voted",
    poll_ended_no_votes:"Poll ended — no more votes accepted.", poll_already_voted:"You have already voted. Votes cannot be changed.",
    poll_only_owner:"Only the poll author can end it.", poll_end_confirm:"End the poll? Votes cannot be changed afterwards.",
    no_forward_targets:"No other chats to forward to", fwd_forbidden:"Forwarding is not allowed in this group/channel",
    left_group:"You are no longer a member of this group", no_post_rights:"You are not allowed to post in this chat", fwd_done:"Message forwarded",
    links_disabled:"Link sharing is disabled by the admin", media_disabled:"Media sharing is disabled by the admin", files_disabled:"File sharing is disabled by the admin",
    media_send_fail:"Could not send media. Caption saved — try again.",
    rec_empty:"Recording is empty. Try again.", rec_process_fail:"Could not process the recording.",
    rec_save_fail:"Could not save the recording. Browser storage may be full.",
    rec_too_big:"Recording exceeds the limit of {0}.", file_too_big_full:"File \"{0}\" is {1}. Your limit: {2}.",
    media_placeholder:"[media]", message_placeholder:"[message]", decrypt_failed:"[failed to decrypt]", encrypted_tag:"[encrypted]",
    text_too_long:"Text is too long",
    pm_chat:"Private chat",
    pick_image:"Choose an image", avatar_too_big:"Avatar must be under 5 MB",
    no_avatar:"No avatar", avatar:"Avatar", avatar_n_of_n:"Avatar {0} of {1}",
    geo_unsupported:"Geolocation is not supported by this browser.", geo_fail:"Could not get your location. Enter coordinates manually.",
    geo_invalid:"Enter valid coordinates: latitude -90 to 90, longitude -180 to 180.",
    slow_mode_wait:"Slow mode: wait {0} sec.",
    qr_login:"Log in via QR", qr_login_waiting:"Waiting for approval…", qr_login_approved:"Device approved. Logging in…",
    qr_login_hint:"Approve the login in Settings → Connected devices on a device where you are already logged in.",
    qr_code_not_found:"Code not found or expired.", qr_approve:"Approve login", qr_no_pending:"No pending login requests.",
    qr_enter_code:"Or enter the code manually", qr_approved:"Login approved!",
    devices:"💻 Connected devices", devices_note:"Devices with an active session. Use 'Approve by QR' to approve a login from a new device.",
    device_this:"this device", device_terminate:"End session", device_terminate_confirm:"End session on this device?",
    chat_mute:"🔕 Mute this chat", chat_pin:"📌 Pin to top (Favorites)",
    ttl_btn:"⏳ Timer (self-destruct)", ttl_btn_on:"⏳ Timer: {0}", ttl_set:"Timer set: {0}",
    img_edited:"Image edited",
    ed_title:"Photo Editor", ed_rotate_l:"Rotate left", ed_rotate_r:"Rotate right",
    ed_flip:"Flip horizontally", ed_flip_v:"Flip vertically",
    ed_crop:"Crop", ed_apply:"Apply", ed_reset:"Reset", ed_done:"Done",
    ed_brightness:"Brightness", ed_contrast:"Contrast", ed_saturation:"Saturation",
    ed_original:"Original", ed_bw:"B&W", ed_sepia:"Sepia", ed_invert:"Invert",
    ed_crop_hint:"Drag to select the crop area", ed_crop_small:"Crop area is too small"
  }
};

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
  if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) return TRANSLATIONS[lang][key];
  if (lang !== 'ru' && TRANSLATIONS['en'] && TRANSLATIONS['en'][key]) return TRANSLATIONS['en'][key];
  return TRANSLATIONS['ru'][key] || key;
}
function tf(key, ...args){
  let s = t(key);
  args.forEach((a,i)=>{ s = s.split('{'+i+'}').join(String(a)); });
  return s;
}
function votesWord(n){
  if ((DB.language || 'ru') !== 'ru') return t(n === 1 ? 'votes_one' : 'votes_many');
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return t('votes_one');
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return t('votes_few');
  return t('votes_many');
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
