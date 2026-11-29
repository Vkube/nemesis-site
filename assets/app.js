/* Nemesis — static catalog. Data lives in /data/*.json and is edited via /admin (Decap CMS).
   Orders (cart + custom form) are sent to /api/order (Netlify Function) and land in the CRM (/crm). */
(function () {
  'use strict';

  const T = {
    ru: {
      nav_catalog: 'Каталог', nav_custom: 'На заказ', nav_about: 'О мастере', nav_delivery: 'Доставка', nav_contacts: 'Контакты',
      cta_catalog: 'Смотреть каталог', cta_custom: 'Изделие по эскизу',
      strip_years: 'лет опыта', strip_leather: 'натуральная кожа', strip_hand: 'дней на изготовление', strip_ship: 'лет службы изделия',
      strip_years_v: '15+', strip_leather_v: '100%', strip_hand_v: '2–7', strip_ship_v: '20+',
      cats_eyebrow: 'Коллекции', cats_title: 'Категории', all: 'Все',
      best_eyebrow: 'Выбор клиентов', best_title: 'Бестселлеры', see_all: 'Весь каталог',
      process_eyebrow: 'Индивидуальный заказ', process_title: 'Как создаётся ваше изделие',
      about_eyebrow: 'О мастере', about_title: 'Мастерская Nemesis', more: 'Подробнее',
      corp_eyebrow: 'Для бизнеса', corp_title: 'Корпоративные подарки и интерьер', corp_cta: 'Обсудить проект',
      showroom_eyebrow: 'Шоурум', showroom_title: 'Примерьте в Белграде', showroom_text: 'Изделия можно посмотреть, примерить и купить в нашем магазине. Или закажите онлайн — отправим почтой по всей Сербии.',
      catalog_title: 'Каталог', catalog_sub: 'Каждое изделие можно изменить под вас: цвет и фактура кожи, фурнитура, размер, гравировка инициалов.',
      search: 'Поиск', sort_default: 'По умолчанию', sort_asc: 'Сначала дешевле', sort_desc: 'Сначала дороже', nothing: 'Ничего не найдено',
      from: 'от', rsd: 'дин.', on_request: 'Цена по запросу',
      av_in_stock: 'Есть в наличии в шоу-руме', av_made_to_order: 'Под заказ', av_sold_out: 'Продано — можно заказать похожее',
      av_short_in_stock: 'В наличии в шоу-руме', av_short_made_to_order: 'Под заказ', av_short_sold_out: 'Продано',
      badge_bestseller: 'Бестселлер', badge_new: 'Новинка', badge_limited: 'Единственный экземпляр',
      opt_leather: 'Материал', opt_leather_v: 'Натуральная итальянская кожа', opt_custom: 'Можно изменить', opt_custom_v: 'Цвет кожи, фактуру, фурнитуру, размер',
      opt_engrave: 'Персонализация', opt_engrave_v: 'Гравировка инициалов', opt_time: 'Изготовление', opt_time_v: 'Обычно 2–7 дней',
      order_title: 'Заказать', order_note: 'Напишите нам — уточним цвет, размер и сроки. Оплата при получении или предоплата 50% для индивидуальных заказов.',
      order_msg: 'Здравствуйте! Хочу заказать: {name}{price}\n{url}',
      order_custom_msg: 'Здравствуйте! Хочу обсудить индивидуальный заказ.',
      copied: 'Текст заказа скопирован — вставьте его в чат',
      no_contacts: 'Контакты ещё не указаны — добавьте их в админке (Настройки → Контакты)',
      related: 'Вам может понравиться', back: 'Каталог',
      about_story_t: 'История', name_t: 'Почему Nemesis', materials_t: 'Материалы и техники',
      care_title: 'Уход за изделиями', ws_title: 'Из мастерской', ws_eyebrow: 'Процесс', care_cleaning: 'Очистка', care_drying: 'Сушка', care_storage: 'Хранение', care_conditioning: 'Уход',
      custom_title: 'Изделия на заказ', custom_sub: 'Возьмите за основу модель из каталога или принесите свою идею — я воплощу её в коже.',
      custom_how: 'Как это работает', timing_t: 'Сроки изготовления', write_us: 'Написать мастеру',
      delivery_title: 'Доставка и оплата', delivery_t: 'Доставка', payment_t: 'Оплата', warranty_t: 'Гарантия и ремонт',
      f_showroom: 'Шоурум', f_contacts: 'Связаться', f_catalog: 'Каталог', f_handmade: 'Сделано вручную в Белграде', f_map: 'Открыть на карте',
      not_found: 'Страница не найдена', home: 'На главную', master: 'Мастер'
    },
    sr: {
      nav_catalog: 'Katalog', nav_custom: 'Po meri', nav_about: 'O majstoru', nav_delivery: 'Dostava', nav_contacts: 'Kontakt',
      cta_catalog: 'Pogledajte katalog', cta_custom: 'Izrada po skici',
      strip_years: 'godina iskustva', strip_leather: 'prirodna koža', strip_hand: 'dana za izradu', strip_ship: 'godina trajanja',
      strip_years_v: '15+', strip_leather_v: '100%', strip_hand_v: '2–7', strip_ship_v: '20+',
      cats_eyebrow: 'Kolekcije', cats_title: 'Kategorije', all: 'Sve',
      best_eyebrow: 'Izbor kupaca', best_title: 'Najprodavanije', see_all: 'Ceo katalog',
      process_eyebrow: 'Porudžbina po meri', process_title: 'Kako nastaje vaš predmet',
      about_eyebrow: 'O majstoru', about_title: 'Radionica Nemesis', more: 'Saznajte više',
      corp_eyebrow: 'Za firme', corp_title: 'Korporativni pokloni i enterijer', corp_cta: 'Razgovarajmo o projektu',
      showroom_eyebrow: 'Radnja', showroom_title: 'Probajte u Beogradu', showroom_text: 'Predmete možete pogledati, probati i kupiti u našoj radnji. Ili naručite onlajn — šaljemo poštom po celoj Srbiji.',
      catalog_title: 'Katalog', catalog_sub: 'Svaki predmet može se prilagoditi vama: boja i tekstura kože, okovi, veličina, graviranje inicijala.',
      search: 'Pretraga', sort_default: 'Podrazumevano', sort_asc: 'Cena: rastuće', sort_desc: 'Cena: opadajuće', nothing: 'Nema rezultata',
      from: 'od', rsd: 'din.', on_request: 'Cena na upit',
      av_in_stock: 'Ima na stanju u šou-rumu', av_made_to_order: 'Po porudžbini', av_sold_out: 'Prodato — možete naručiti sličan',
      av_short_in_stock: 'Na stanju u šou-rumu', av_short_made_to_order: 'Po porudžbini', av_short_sold_out: 'Prodato',
      badge_bestseller: 'Najprodavanije', badge_new: 'Novo', badge_limited: 'Unikat',
      opt_leather: 'Materijal', opt_leather_v: 'Prirodna italijanska koža', opt_custom: 'Može se promeniti', opt_custom_v: 'Boja kože, tekstura, okovi, veličina',
      opt_engrave: 'Personalizacija', opt_engrave_v: 'Graviranje inicijala', opt_time: 'Izrada', opt_time_v: 'Obično 2–7 dana',
      order_title: 'Poručite', order_note: 'Pišite nam — dogovorićemo boju, veličinu i rok. Plaćanje pri preuzimanju ili avans 50% za porudžbine po meri.',
      order_msg: 'Zdravo! Želim da poručim: {name}{price}\n{url}',
      order_custom_msg: 'Zdravo! Želim da razgovaramo o porudžbini po meri.',
      copied: 'Tekst porudžbine je kopiran — nalepite ga u čet',
      no_contacts: 'Kontakti još nisu uneti — dodajte ih u admin panelu (Podešavanja → Kontakti)',
      related: 'Možda će vam se dopasti', back: 'Katalog',
      about_story_t: 'Priča', name_t: 'Zašto Nemesis', materials_t: 'Materijali i tehnike',
      care_title: 'Održavanje', ws_title: 'Iz radionice', ws_eyebrow: 'Proces', care_cleaning: 'Čišćenje', care_drying: 'Sušenje', care_storage: 'Čuvanje', care_conditioning: 'Nega',
      custom_title: 'Izrada po meri', custom_sub: 'Uzmite model iz kataloga kao osnovu ili donesite svoju ideju — pretočiću je u kožu.',
      custom_how: 'Kako funkcioniše', timing_t: 'Rokovi izrade', write_us: 'Pišite majstoru',
      delivery_title: 'Dostava i plaćanje', delivery_t: 'Dostava', payment_t: 'Plaćanje', warranty_t: 'Garancija i popravke',
      f_showroom: 'Radnja', f_contacts: 'Kontakt', f_catalog: 'Katalog', f_handmade: 'Ručno izrađeno u Beogradu', f_map: 'Otvori na mapi',
      not_found: 'Stranica nije pronađena', home: 'Početna', master: 'Majstor'
    }
  };

  const ICON = {
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>',
    viber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c5.5 0 9 1.6 9 8.3s-3.5 8.2-9 8.2c-.8 0-1.6 0-2.3-.1L6 21.5v-3.4C3.8 16.9 3 14.6 3 10.8 3 4.1 6.5 2.5 12 2.5Z"/><path d="M9.2 7.3c.4 0 .7.2.9.6l.6 1.3c.1.4 0 .7-.3 1l-.4.4a5 5 0 0 0 2.9 2.9l.4-.4c.3-.3.7-.4 1-.3l1.3.6c.4.2.6.5.6.9 0 1-.9 1.7-1.9 1.6a7.7 7.7 0 0 1-6.7-6.7c-.1-1 .6-1.9 1.6-1.9Z"/><path d="M13 6.5a4 4 0 0 1 3.5 3.5M13 4.8a5.7 5.7 0 0 1 5.2 5.2"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM8.6 13.4l9.2-5.8c.5-.3.8-.1.5.2l-7.6 6.9-.3 3.2-1.8-4.5Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>'
  };

  const state = { lang: 'ru', cats: [], products: [], settings: {}, content: {}, q: '', sort: '' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = k => (T[state.lang][k] ?? T.ru[k] ?? k);
  const L = (o, f) => (o && (o[`${f}_${state.lang}`] || o[`${f}_ru`] || o[`${f}_sr`])) || '';
  const C = k => (state.content[state.lang] && state.content[state.lang][k]) || (state.content.ru && state.content.ru[k]) || '';
  const paras = s => String(s || '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const lines = s => `<ul class="list">${String(s || '').split('\n').filter(x => x.trim()).map(x => `<li>${esc(x.replace(/^[-•]\s*/, ''))}</li>`).join('')}</ul>`;
  const digits = s => String(s || '').replace(/\D/g, '');
  const handle = s => String(s || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me)\//, '').replace(/\/$/, '');

  function store(k, v) { try { v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v); return v; } catch (e) { return null; } }

  const nf = n => Number(n).toLocaleString(state.lang === 'sr' ? 'sr-Latn-RS' : 'ru-RU').replace(/[\u00a0\u202f.]/g, ' ');
  function fmtPrice(p, full) {
    if (p.price === null || p.price === undefined || p.price === '' || Number(p.price) === 0) return `<span class="price" style="font-size:15px">${t('on_request')}</span>`;
    const rsd = Number(p.price_rsd) ? `<span class="rsd">${p.price_from ? t('from') + ' ' : ''}${nf(p.price_rsd)} ${t('rsd')}</span>` : '';
    const note = full && L(p, 'price_note') ? `<span class="pnote">${esc(L(p, 'price_note'))}</span>` : '';
    return `<span class="price">${p.price_from ? `<small>${t('from')}</small>` : ''}${nf(p.price)} €${full ? rsd : ''}</span>${note}`;
  }
  const priceLine = p => Number(p.price) ? `${p.price_from ? t('from') + ' ' : ''}${nf(p.price)} €${Number(p.price_rsd) ? ' / ' + nf(p.price_rsd) + ' ' + t('rsd') : ''}` : '';
  const img = p => (p.images && p.images[0] && (p.images[0].image || p.images[0])) || '/images/placeholders/cat-bags.svg';
  const visible = () => state.products.filter(p => !p.hidden);
  const shownCats = () => state.cats.filter(c => visible().some(p => p.category === c.id));
  const catById = id => state.cats.find(c => c.id === id);

  function card(p) {
    const imgs = (p.images || []).map(i => i.image || i).filter(Boolean);
    const badge = p.badge ? `<span class="badge">${t('badge_' + p.badge)}</span>` : '';
    return `<a class="card reveal" href="#/p/${encodeURIComponent(p.id)}">
      <div class="card-img">${badge}<img src="${esc(imgs[0] || img(p))}" alt="${esc(L(p, 'name'))}" loading="lazy">${imgs[1] ? `<img class="alt" src="${esc(imgs[1])}" alt="" loading="lazy">` : ''}</div>
      <div class="card-b"><div><h3>${esc(L(p, 'name'))}</h3><span class="av">${esc(L(p, 'subtitle')) || t('av_short_' + (p.availability || 'in_stock'))}</span></div>${fmtPrice(p)}</div>
    </a>`;
  }

  /* ---------- messengers ---------- */
  function channels() {
    const s = state.settings;
    const list = [];
    if (s.whatsapp) list.push({ k: 'whatsapp', label: 'WhatsApp', href: m => `https://wa.me/${digits(s.whatsapp)}?text=${encodeURIComponent(m)}` });
    if (s.viber) list.push({ k: 'viber', label: 'Viber', copy: true, href: () => `viber://chat?number=%2B${digits(s.viber)}` });
    if (s.telegram) list.push({ k: 'telegram', label: 'Telegram', copy: true, href: () => `https://t.me/${handle(s.telegram)}` });
    if (s.instagram) list.push({ k: 'instagram', label: 'Instagram', copy: true, href: () => `https://ig.me/m/${handle(s.instagram)}` });
    return list;
  }
  function msgrButtons(message) {
    let ch = channels();
    const demo = !ch.length;
    if (demo) ch = ['whatsapp', 'viber', 'telegram', 'instagram'].map(k => ({ k, label: { whatsapp: 'WhatsApp', viber: 'Viber', telegram: 'Telegram', instagram: 'Instagram' }[k], demo: true }));
    return `<div class="msgr" data-msg="${esc(message)}">${ch.map((c, i) =>
      `<a href="${c.demo ? '#' : esc(c.href(message))}" ${c.demo ? 'data-demo="1"' : ''} ${c.copy ? 'data-copy="1"' : ''} target="_blank" rel="noopener" class="${i === 0 ? 'primary' : ''}">${ICON[c.k]}<span>${c.label}</span></a>`).join('')}</div>`;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('.msgr a');
    if (!a) return;
    const msg = a.closest('.msgr').dataset.msg;
    if (a.dataset.demo) { e.preventDefault(); toast(t('no_contacts')); return; }
    if (a.dataset.copy && navigator.clipboard) { navigator.clipboard.writeText(msg).then(() => toast(t('copied'))).catch(() => {}); }
  });

  let toastTimer;
  function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800); }

  /* ---------- shop / forms strings ---------- */
  Object.assign(T.ru, {
    nav_cart: 'Корзина', add_cart: 'В корзину', added: 'Добавлено в корзину', go_cart: 'Перейти в корзину', in_cart: 'В корзине',
    cart_title: 'Корзина', cart_empty: 'Корзина пуста', cart_empty_sub: 'Загляните в каталог — каждое изделие можно изменить под вас.',
    remove: 'Удалить', total: 'Итого', variant: 'Вариант', qty: 'Количество', or_write: 'Или напишите мастеру напрямую',
    checkout: 'Оформление заказа', f_name: 'Имя', f_phone: 'Телефон', f_tg: 'Telegram', f_ig: 'Instagram', f_email: 'Email',
    f_contact_hint: 'Укажите хотя бы один способ связи — телефон, Telegram, Instagram или email.',
    f_delivery: 'Получение', d_pickup: 'Самовывоз в Белграде', d_post_express: 'Post Express — почта по Сербии', d_d_express: 'D Express — курьер', d_aks: 'AKS — курьер',
    f_address: 'Адрес доставки', f_address_ph: 'Город, улица, дом, индекс', f_comment: 'Комментарий', f_comment_ph: 'Размер, цвет, пожелания',
    f_consent: 'Я согласен(на) на обработку моих данных для выполнения заказа.', privacy_link: 'Политика конфиденциальности',
    submit: 'Отправить заказ', submitting: 'Отправляем…',
    ok_title: 'Заказ №{n} принят', ok_custom_title: 'Заявка №{n} отправлена', ok_text: 'Мастер свяжется с вами в ближайшее время, чтобы уточнить детали и сроки.',
    ok_tg: 'Узнавать статус заказа в Telegram', ok_tg_note: 'Нажмите «Start» в боте — и мы будем сообщать, когда изделие в работе, готово и отправлено.', ok_back: 'Вернуться в каталог',
    err_generic: 'Не удалось отправить. Попробуйте ещё раз или напишите нам в мессенджер.', err_fields: 'Проверьте выделенные поля',
    err_photos: 'Не больше 5 фото, форматы JPG, PNG или WEBP.',
    price_request_note: 'Цена некоторых изделий уточняется — мастер сообщит её до оплаты.',
    pay_note_cart: 'Изделия в наличии оплачиваются при получении. Для изготовления под заказ мастер может попросить предоплату.',
    cf_title: 'Заявка на индивидуальный заказ', cf_sub: 'Опишите идею — мастер посчитает стоимость и сроки и свяжется с вами.',
    cf_base: 'Модель-основа из каталога', cf_none: '— своя идея —', cf_desc: 'Опишите изделие', cf_desc_ph: 'Что за изделие, размеры, для кого, особые пожелания',
    cf_leather: 'Цвет и фактура кожи', cf_leather_ph: 'Например: чёрная гладкая, коньяк, питон', cf_hw: 'Фурнитура',
    hw_silver: 'Серебро', hw_gold: 'Золото', hw_black: 'Чёрная', hw_any: 'На выбор мастера',
    cf_engrave: 'Гравировка инициалов', cf_engrave_ph: 'Например: M.S.', cf_due: 'Желаемый срок', cf_budget: 'Бюджет', cf_budget_ph: 'Например: до 120 €',
    cf_photos: 'Фото-референсы', cf_photos_hint: 'До 5 фото: эскиз, похожее изделие, цвета', cf_add_photo: 'Добавить фото',
    cf_submit: 'Отправить заявку', cf_prepay: 'После согласования эскиза и цены вносится предоплата 50%, остаток — при получении.',
    privacy_title: 'Политика конфиденциальности', f_privacy: 'Конфиденциальность', optional: 'необязательно'
  });
  Object.assign(T.sr, {
    nav_cart: 'Korpa', add_cart: 'U korpu', added: 'Dodato u korpu', go_cart: 'Idi u korpu', in_cart: 'U korpi',
    cart_title: 'Korpa', cart_empty: 'Korpa je prazna', cart_empty_sub: 'Pogledajte katalog — svaki predmet može se prilagoditi vama.',
    remove: 'Ukloni', total: 'Ukupno', variant: 'Varijanta', qty: 'Količina', or_write: 'Ili pišite majstoru direktno',
    checkout: 'Poručivanje', f_name: 'Ime', f_phone: 'Telefon', f_tg: 'Telegram', f_ig: 'Instagram', f_email: 'Email',
    f_contact_hint: 'Navedite bar jedan način kontakta — telefon, Telegram, Instagram ili email.',
    f_delivery: 'Preuzimanje', d_pickup: 'Lično preuzimanje u Beogradu', d_post_express: 'Post Express — pošta po Srbiji', d_d_express: 'D Express — kurir', d_aks: 'AKS — kurir',
    f_address: 'Adresa za dostavu', f_address_ph: 'Grad, ulica, broj, poštanski broj', f_comment: 'Komentar', f_comment_ph: 'Veličina, boja, želje',
    f_consent: 'Saglasan/na sam sa obradom mojih podataka radi izvršenja porudžbine.', privacy_link: 'Politika privatnosti',
    submit: 'Pošalji porudžbinu', submitting: 'Šaljemo…',
    ok_title: 'Porudžbina br. {n} je primljena', ok_custom_title: 'Zahtev br. {n} je poslat', ok_text: 'Majstor će vas uskoro kontaktirati radi dogovora o detaljima i roku.',
    ok_tg: 'Pratite status porudžbine u Telegramu', ok_tg_note: 'Pritisnite „Start” u botu — javićemo kada je predmet u izradi, gotov i poslat.', ok_back: 'Nazad u katalog',
    err_generic: 'Slanje nije uspelo. Pokušajte ponovo ili nam pišite u mesindžer.', err_fields: 'Proverite označena polja',
    err_photos: 'Najviše 5 fotografija, formati JPG, PNG ili WEBP.',
    price_request_note: 'Cena nekih predmeta se dogovara — majstor će je javiti pre plaćanja.',
    pay_note_cart: 'Predmeti na stanju plaćaju se pri preuzimanju. Za izradu po porudžbini majstor može tražiti avans.',
    cf_title: 'Zahtev za izradu po meri', cf_sub: 'Opišite ideju — majstor će izračunati cenu i rok i javiti vam se.',
    cf_base: 'Model iz kataloga kao osnova', cf_none: '— sopstvena ideja —', cf_desc: 'Opišite predmet', cf_desc_ph: 'Kakav predmet, dimenzije, za koga, posebne želje',
    cf_leather: 'Boja i tekstura kože', cf_leather_ph: 'Na primer: crna glatka, konjak, piton', cf_hw: 'Okovi',
    hw_silver: 'Srebro', hw_gold: 'Zlato', hw_black: 'Crni', hw_any: 'Po izboru majstora',
    cf_engrave: 'Graviranje inicijala', cf_engrave_ph: 'Na primer: M.S.', cf_due: 'Željeni rok', cf_budget: 'Budžet', cf_budget_ph: 'Na primer: do 120 €',
    cf_photos: 'Fotografije-reference', cf_photos_hint: 'Do 5 fotografija: skica, sličan predmet, boje', cf_add_photo: 'Dodaj fotografiju',
    cf_submit: 'Pošalji zahtev', cf_prepay: 'Nakon dogovora o skici i ceni plaća se avans 50%, ostatak pri preuzimanju.',
    privacy_title: 'Politika privatnosti', f_privacy: 'Privatnost', optional: 'opciono'
  });

  const PRIVACY = {
    ru: `Кто обрабатывает данные. Мастерская Nemesis (Белград, Сербия) — контакты указаны внизу страницы.

Какие данные мы получаем. Имя, телефон, Telegram, Instagram, email, адрес доставки, комментарии и фото, которые вы прикладываете к заявке.

Зачем. Только чтобы выполнить ваш заказ: связаться с вами, согласовать детали, изготовить и передать изделие, сообщать о статусе заказа. Мы не передаём данные третьим лицам, кроме службы доставки (имя, телефон и адрес — только при отправке почтой или курьером), и не используем их для рекламных рассылок.

Где хранятся. В защищённой базе данных Supabase. Доступ есть только у мастерской.

Как долго. В течение срока выполнения заказа и гарантийного обслуживания, но не дольше 3 лет после последнего заказа — затем данные удаляются.

Ваши права. По Закону Республики Сербия о защите персональных данных вы можете запросить, какие данные о вас хранятся, исправить их, отозвать согласие или попросить удалить данные. Для этого просто напишите нам любым удобным способом. Вы также можете обратиться к Комиссару по информации общественного значения и защите персональных данных (poverenik.rs).`,
    sr: `Ko obrađuje podatke. Radionica Nemesis (Beograd, Srbija) — kontakti su navedeni na dnu stranice.

Koje podatke dobijamo. Ime, telefon, Telegram, Instagram, email, adresu za dostavu, komentare i fotografije koje priložite uz zahtev.

Zašto. Isključivo radi izvršenja vaše porudžbine: da vas kontaktiramo, dogovorimo detalje, izradimo i predamo predmet i obaveštavamo vas o statusu. Podatke ne dajemo trećim licima, osim kurirskoj službi (ime, telefon i adresa — samo pri slanju), i ne koristimo ih za reklamne poruke.

Gde se čuvaju. U zaštićenoj bazi podataka Supabase. Pristup ima samo radionica.

Koliko dugo. Tokom izrade porudžbine i garantnog roka, ali ne duže od 3 godine od poslednje porudžbine — nakon toga se brišu.

Vaša prava. Prema Zakonu o zaštiti podataka o ličnosti Republike Srbije možete zatražiti uvid u podatke, njihovu ispravku, opozvati saglasnost ili zatražiti brisanje. Dovoljno je da nam pišete na bilo koji način. Možete se obratiti i Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti (poverenik.rs).`
  };

  /* ---------- cart ---------- */
  const CART_KEY = 'nemesis_cart';
  function cartLoad() { try { const c = JSON.parse(store(CART_KEY) || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function cartSave(c) { store(CART_KEY, JSON.stringify(c)); renderCartBadge(); }
  const cartKey = i => i.id + '|' + (i.variant || '');
  function cartAdd(id, variant) {
    const c = cartLoad(); const k = cartKey({ id, variant });
    const ex = c.find(i => cartKey(i) === k);
    if (ex) ex.qty = Math.min(10, ex.qty + 1); else c.push({ id, variant: variant || '', qty: 1 });
    cartSave(c);
  }
  function cartLines() {
    return cartLoad().map(i => ({ ...i, p: state.products.find(p => p.id === i.id) })).filter(i => i.p && !i.p.hidden && i.p.availability !== 'sold_out');
  }
  function renderCartBadge() {
    const n = cartLoad().reduce((s, i) => s + (i.qty || 1), 0);
    const el = $('#cart-n'); if (el) { el.textContent = n || ''; el.hidden = !n; }
  }

  /* ---------- form helpers ---------- */
  const field = (name, label, input, opts = {}) =>
    `<label class="fld ${opts.wide ? 'wide' : ''}" data-f="${name}"><span>${label}${opts.optional ? ` <i>${t('optional')}</i>` : ''}</span>${input}</label>`;
  const inp = (name, type = 'text', extra = '') => `<input name="${name}" type="${type}" ${extra}>`;
  function contactBlock() {
    return `
      <p class="fhint">${t('f_contact_hint')}</p>
      <div class="fgrid">
        ${field('name', t('f_name'), inp('name', 'text', 'required autocomplete="name" maxlength="100"'), { wide: true })}
        ${field('phone', t('f_phone'), inp('phone', 'tel', 'autocomplete="tel" placeholder="+381 …" maxlength="40"'))}
        ${field('telegram', t('f_tg'), inp('telegram', 'text', 'placeholder="@username" maxlength="60"'))}
        ${field('instagram', t('f_ig'), inp('instagram', 'text', 'placeholder="@username" maxlength="60"'))}
        ${field('email', t('f_email'), inp('email', 'email', 'autocomplete="email" maxlength="120"'))}
        ${field('delivery_method', t('f_delivery'), `<select name="delivery_method">${['pickup', 'post_express', 'd_express', 'aks'].map(d => `<option value="${d}">${t('d_' + d)}</option>`).join('')}</select>`, { wide: true })}
        ${field('address', t('f_address'), inp('address', 'text', `autocomplete="street-address" placeholder="${t('f_address_ph')}" maxlength="300"`), { wide: true })}
        ${field('comment', t('f_comment'), `<textarea name="comment" rows="3" maxlength="2000" placeholder="${t('f_comment_ph')}"></textarea>`, { wide: true, optional: true })}
      </div>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="consent" data-f="consent"><input type="checkbox" name="consent" required><span>${t('f_consent')} <a href="#/privacy" class="link-inline">${t('privacy_link')}</a></span></label>
      <p class="ferr" role="alert"></p>`;
  }
  function syncAddress(form) {
    const pickup = form.delivery_method.value === 'pickup';
    const a = form.querySelector('[data-f="address"]');
    a.hidden = pickup; form.address.required = !pickup;
  }
  function formPayload(form) {
    const f = n => (form[n] ? form[n].value.trim() : '');
    return {
      lang: state.lang, name: f('name'), phone: f('phone'), telegram: f('telegram'), instagram: f('instagram'), email: f('email'),
      delivery_method: f('delivery_method'), address: f('address'), comment: f('comment'), consent: form.consent.checked, website: f('website')
    };
  }
  async function sendOrder(form, payload) {
    const btn = form.querySelector('button[type="submit"]');
    const err = form.querySelector('.ferr');
    $$('.fld.bad, .consent.bad', form).forEach(el => el.classList.remove('bad'));
    err.textContent = '';
    if (!payload.phone && !payload.telegram && !payload.instagram && !payload.email) {
      ['phone', 'telegram', 'instagram', 'email'].forEach(n => form.querySelector(`[data-f="${n}"]`).classList.add('bad'));
      err.textContent = t('f_contact_hint'); return;
    }
    const label = btn.textContent; btn.disabled = true; btn.textContent = t('submitting');
    try {
      const res = await fetch('/api/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        (data.fields || []).forEach(n => {
          const map = { contact: ['phone', 'telegram', 'instagram', 'email'], items: [], photos: ['photos'] };
          (map[n] || [n]).forEach(k => { const el = form.querySelector(`[data-f="${k}"]`); if (el) el.classList.add('bad'); });
        });
        err.textContent = data.fields ? (data.fields.includes('photos') ? t('err_photos') : t('err_fields')) : (data.error || t('err_generic'));
        return;
      }
      return data;
    } catch (e) {
      err.textContent = t('err_generic');
    } finally { btn.disabled = false; btn.textContent = label; }
  }
  function successView(data, custom) {
    const title = t(custom ? 'ok_custom_title' : 'ok_title').replace('{n}', data.number || '');
    return `<div class="done reveal in">
      <div class="divider"><i></i></div>
      <h2>${esc(title)}</h2>
      <p>${t('ok_text')}</p>
      ${data.telegram_link ? `<a class="btn btn-silver" href="${esc(data.telegram_link)}" target="_blank" rel="noopener">${ICON.telegram}<span>${t('ok_tg')}</span></a><p class="muted small">${t('ok_tg_note')}</p>` : ''}
      <p><a class="link" href="#/catalog">${t('ok_back')}</a></p>
    </div>`;
  }

  /* ---------- photos: shrink in the browser before upload ---------- */
  async function shrinkImage(file) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.82));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return { type: 'image/jpeg', data: btoa(bin), url: URL.createObjectURL(blob) };
  }
  let customPhotos = [];
  function renderPhotoThumbs() {
    const box = $('#cf-thumbs'); if (!box) return;
    box.innerHTML = customPhotos.map((p, i) => `<figure><img src="${p.url}" alt=""><button type="button" data-rm-photo="${i}" aria-label="${t('remove')}">×</button></figure>`).join('') +
      (customPhotos.length < 5 ? `<label class="addph"><input type="file" accept="image/jpeg,image/png,image/webp" multiple id="cf-files"><span>+</span><em>${t('cf_add_photo')}</em></label>` : '');
  }

  /* ---------- pages: cart, privacy ---------- */
  function pageCart() {
    const lines = cartLines();
    if (!lines.length) return `<div class="wrap"><div class="page-hd"><span class="eyebrow">Nemesis</span><h1>${t('cart_title')}</h1><p>${t('cart_empty')}. ${t('cart_empty_sub')}</p><p style="margin-top:28px"><a class="btn btn-silver" href="#/catalog">${t('cta_catalog')}</a></p></div></div>`;
    const eur = lines.reduce((s, l) => s + (Number(l.p.price) || 0) * l.qty, 0);
    const rsd = lines.reduce((s, l) => s + (Number(l.p.price_rsd) || 0) * l.qty, 0);
    const onReq = lines.some(l => !Number(l.p.price));
    return `
    <div class="wrap">
      <div class="page-hd"><span class="eyebrow">Nemesis</span><h1>${t('checkout')}</h1></div>
      <div class="checkout">
        <div class="cart-list">
          ${lines.map(l => `<div class="cline" data-key="${esc(cartKey(l))}">
            <a href="#/p/${encodeURIComponent(l.p.id)}" class="cimg"><img src="${esc(img(l.p))}" alt=""></a>
            <div class="cinfo"><a href="#/p/${encodeURIComponent(l.p.id)}"><b>${esc(L(l.p, 'name'))}</b></a><span>${esc(l.variant || L(l.p, 'subtitle'))}</span>
              <div class="qty"><button type="button" data-qty="-1" aria-label="−">−</button><span>${l.qty}</span><button type="button" data-qty="1" aria-label="+">+</button><button type="button" class="rm" data-rm="1">${t('remove')}</button></div></div>
            <div class="cprice">${Number(l.p.price) ? `${nf(l.p.price * l.qty)} €` : `<small>${t('on_request')}</small>`}</div>
          </div>`).join('')}
          <div class="ctotal"><span>${t('total')}</span><span><b class="price">${nf(eur)} €</b>${rsd ? ` <small class="muted">${nf(rsd)} ${t('rsd')}</small>` : ''}</span></div>
          ${onReq ? `<p class="fhint">${t('price_request_note')}</p>` : ''}
          <p class="fhint">${t('pay_note_cart')}</p>
        </div>
        <form class="oform" id="cart-form" novalidate>
          ${contactBlock()}
          <button type="submit" class="btn btn-silver wide">${t('submit')}</button>
        </form>
      </div>
      <div style="height:clamp(56px,8vw,110px)"></div>
    </div>`;
  }

  function customForm() {
    const opts = visible().map(p => `<option value="${esc(p.id)}">${esc(L(p, 'name'))} — ${esc(L(catById(p.category) || {}, 'name'))}</option>`).join('');
    return `
    <section class="sec band" id="custom-form"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">${t('process_eyebrow')}</span><h2>${t('cf_title')}</h2></div></div>
      <form class="oform cform" id="custom-form-el" novalidate>
        <p class="fhint">${t('cf_sub')}</p>
        <div class="fgrid">
          ${field('base_product', t('cf_base'), `<select name="base_product"><option value="">${t('cf_none')}</option>${opts}</select>`, { wide: true, optional: true })}
          ${field('description', t('cf_desc'), `<textarea name="description" rows="5" required minlength="5" maxlength="3000" placeholder="${t('cf_desc_ph')}"></textarea>`, { wide: true })}
          ${field('leather', t('cf_leather'), inp('leather', 'text', `maxlength="120" placeholder="${t('cf_leather_ph')}"`), { optional: true })}
          ${field('hardware', t('cf_hw'), `<select name="hardware">${['any', 'silver', 'gold', 'black'].map(h => `<option value="${t('hw_' + h)}">${t('hw_' + h)}</option>`).join('')}</select>`)}
          ${field('engraving', t('cf_engrave'), inp('engraving', 'text', `maxlength="60" placeholder="${t('cf_engrave_ph')}"`), { optional: true })}
          ${field('due', t('cf_due'), inp('due', 'date', `min="${new Date().toISOString().slice(0, 10)}"`), { optional: true })}
          ${field('budget', t('cf_budget'), inp('budget', 'text', `maxlength="60" placeholder="${t('cf_budget_ph')}"`), { optional: true, wide: true })}
          <div class="fld wide" data-f="photos"><span>${t('cf_photos')} <i>${t('cf_photos_hint')}</i></span><div class="thumbs-up" id="cf-thumbs"></div></div>
        </div>
        ${contactBlock()}
        <p class="fhint">${t('cf_prepay')}</p>
        <button type="submit" class="btn btn-silver wide">${t('cf_submit')}</button>
      </form>
    </div></section>`;
  }

  function pagePrivacy() {
    return `<div class="wrap"><div class="page-hd"><span class="eyebrow">Nemesis</span><h1>${t('privacy_title')}</h1></div>
      <div class="prose privacy">${paras(PRIVACY[state.lang] || PRIVACY.ru)}</div><div style="height:clamp(56px,8vw,110px)"></div></div>`;
  }

  /* ---------- shop events ---------- */
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add-cart]');
    if (add) {
      const sel = $('#variant');
      cartAdd(add.dataset.addCart, sel ? sel.value : '');
      toast(t('added'));
      const go = $('#go-cart'); if (go) go.hidden = false;
      return;
    }
    const line = e.target.closest('.cline');
    if (line && (e.target.closest('[data-qty]') || e.target.closest('[data-rm]'))) {
      const c = cartLoad(); const i = c.findIndex(x => cartKey(x) === line.dataset.key);
      if (i < 0) return;
      const d = e.target.closest('[data-qty]');
      if (d) { c[i].qty = Math.max(1, Math.min(10, c[i].qty + Number(d.dataset.qty))); } else c.splice(i, 1);
      cartSave(c); route(); return;
    }
    const rm = e.target.closest('[data-rm-photo]');
    if (rm) { customPhotos.splice(Number(rm.dataset.rmPhoto), 1); renderPhotoThumbs(); }
  });
  document.addEventListener('change', async e => {
    if (e.target.name === 'delivery_method') syncAddress(e.target.form);
    if (e.target.id === 'cf-files') {
      const files = [...e.target.files].filter(f => /^image\/(jpeg|png|webp)$/.test(f.type)).slice(0, 5 - customPhotos.length);
      for (const f of files) { try { customPhotos.push(await shrinkImage(f)); } catch (err) { toast(t('err_photos')); } }
      renderPhotoThumbs();
    }
  });
  document.addEventListener('submit', async e => {
    const form = e.target;
    if (form.id === 'cart-form') {
      e.preventDefault();
      const payload = { ...formPayload(form), type: 'catalog', items: cartLoad().map(i => ({ id: i.id, qty: i.qty, variant: i.variant })) };
      const data = await sendOrder(form, payload);
      if (data) { cartSave([]); $('.checkout').innerHTML = successView(data, false); window.scrollTo({ top: 0, behavior: 'instant' }); }
    }
    if (form.id === 'custom-form-el') {
      e.preventDefault();
      const f = n => form[n].value.trim();
      const base = state.products.find(p => p.id === f('base_product'));
      const payload = {
        ...formPayload(form), type: 'custom',
        custom: { description: f('description'), base_product: base ? base.name_ru : '', leather: f('leather'), hardware: f('hardware'), engraving: f('engraving'), due: f('due'), budget: f('budget') },
        photos: customPhotos.map(p => ({ type: p.type, data: p.data }))
      };
      if (payload.custom.description.length < 5) { form.querySelector('[data-f="description"]').classList.add('bad'); form.querySelector('.ferr').textContent = t('err_fields'); return; }
      const data = await sendOrder(form, payload);
      if (data) { customPhotos = []; form.outerHTML = successView(data, true); }
    }
  });

  /* ---------- pages ---------- */
  function pageHome() {
    const best = visible().filter(p => p.featured).slice(0, 8);
    const steps = C('process') || [];
    return `
    <section class="hero"><div class="wrap hero-in">
      <span class="eyebrow">${esc(C('hero_eyebrow'))}</span>
      <img class="hero-logo" src="/assets/logo.png" alt="Nemesis Leather Accessories">
      <h1>${esc(C('hero_title'))}</h1>
      <p>${esc(C('hero_subtitle'))}</p>
      <div class="hero-cta"><a class="btn btn-silver" href="#/catalog">${t('cta_catalog')}</a><a class="btn" href="#/custom">${t('cta_custom')}</a></div>
    </div><span class="scroll-cue"></span></section>

    <div class="strip"><div class="wrap strip-in">
      ${['years', 'leather', 'hand', 'ship'].map(k => `<div class="strip-item"><b class="silver">${t('strip_' + k + '_v')}</b><span>${t('strip_' + k)}</span></div>`).join('')}
    </div></div>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">${t('cats_eyebrow')}</span><h2>${t('cats_title')}</h2></div><a class="link" href="#/catalog">${t('see_all')}</a></div>
      <div class="cats">${shownCats().map(c => `<a class="cat reveal" href="#/catalog/${encodeURIComponent(c.id)}"><img src="${esc(c.image || '/images/placeholders/cat-bags.svg')}" alt="" loading="lazy"><div class="cat-t"><h3>${esc(L(c, 'name'))}</h3><p>${esc(L(c, 'desc'))}</p></div></a>`).join('')}</div>
    </div></section>

    ${best.length ? `<section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">${t('best_eyebrow')}</span><h2>${t('best_title')}</h2></div><a class="link" href="#/catalog">${t('see_all')}</a></div>
      <div class="grid">${best.map(card).join('')}</div>
    </div></section>` : ''}

    <section class="sec band"><div class="wrap quote reveal">
      <div class="divider"><i></i></div>
      <blockquote>${esc(C('name_meaning'))}</blockquote>
      <div class="divider"><i></i></div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">${t('process_eyebrow')}</span><h2>${t('process_title')}</h2></div><a class="link" href="#/custom">${t('more')}</a></div>
      <div class="steps">${steps.map((s, i) => `<div class="step reveal"><span class="n">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap split">
      <div class="split-img reveal"><img src="${esc(state.settings.master_photo || '/images/placeholders/cat-accessories.svg')}" alt="" id="about-img"></div>
      <div class="reveal"><span class="eyebrow">${t('about_eyebrow')}</span><h2>${esc(state.settings.master_name || t('about_title'))}</h2>
        <div class="prose"><p class="lead">${esc(C('about_short'))}</p></div>
        <a class="btn" href="#/about">${t('more')}</a></div>
    </div></section>

    <section class="sec band"><div class="wrap split">
      <div class="reveal"><span class="eyebrow">${t('corp_eyebrow')}</span><h2>${t('corp_title')}</h2>
        <div class="prose"><p>${esc(C('corporate_text'))}</p></div>
        <div style="max-width:420px">${msgrButtons(t('order_custom_msg'))}</div></div>
      <div class="reveal"><span class="eyebrow">${t('showroom_eyebrow')}</span><h2>${t('showroom_title')}</h2>
        <div class="prose"><p>${t('showroom_text')}</p><p><b>${esc(L(state.settings, 'address'))}</b><br><span class="muted">${esc(L(state.settings, 'hours'))}</span></p></div>
        ${state.settings.map_url ? `<a class="btn" href="${esc(state.settings.map_url)}" target="_blank" rel="noopener">${t('f_map')}</a>` : ''}</div>
    </div></section>`;
  }

  function pageCatalog(catId) {
    const cat = catId && catById(catId);
    const counts = id => visible().filter(p => p.category === id).length;
    let items = visible().filter(p => !cat || p.category === cat.id);
    const q = state.q.trim().toLowerCase();
    if (q) items = items.filter(p => [p.name_ru, p.name_sr, p.subtitle_ru, p.subtitle_sr, p.description_ru, p.description_sr].join(' ').toLowerCase().includes(q));
    const price = p => (Number(p.price) || Infinity);
    if (state.sort === 'asc') items = [...items].sort((a, b) => price(a) - price(b));
    if (state.sort === 'desc') items = [...items].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    return `
    <div class="wrap">
      <div class="page-hd"><span class="eyebrow">Nemesis</span><h1>${esc(cat ? L(cat, 'name') : t('catalog_title'))}</h1><p>${esc(cat ? L(cat, 'desc') : t('catalog_sub'))}</p></div>
      <div class="filters">
        <div class="chips">
          <a class="chip ${!cat ? 'on' : ''}" href="#/catalog">${t('all')}<sup>${visible().length}</sup></a>
          ${shownCats().map(c => `<a class="chip ${cat && cat.id === c.id ? 'on' : ''}" href="#/catalog/${encodeURIComponent(c.id)}">${esc(L(c, 'name'))}<sup>${counts(c.id)}</sup></a>`).join('')}
        </div>
        <div class="tools">
          <input class="search" id="q" type="search" placeholder="${t('search')}" value="${esc(state.q)}">
          <select class="sort" id="sort" aria-label="Sort">
            <option value="">${t('sort_default')}</option><option value="asc" ${state.sort === 'asc' ? 'selected' : ''}>${t('sort_asc')}</option><option value="desc" ${state.sort === 'desc' ? 'selected' : ''}>${t('sort_desc')}</option>
          </select>
        </div>
      </div>
      <div class="grid" id="grid">${items.map(card).join('') || ''}</div>
      ${items.length ? '' : `<p class="empty">${t('nothing')}</p>`}
      <div style="height:clamp(56px,8vw,110px)"></div>
    </div>`;
  }

  function pageProduct(id) {
    const p = state.products.find(x => x.id === id);
    if (!p) return page404();
    const cat = catById(p.category);
    const imgs = (p.images || []).map(i => i.image || i).filter(Boolean);
    if (!imgs.length) imgs.push(img(p));
    const name = L(p, 'name');
    const priceTxt = priceLine(p) ? ' — ' + priceLine(p) : '';
    const url = location.href;
    const msg = t('order_msg').replace('{name}', name).replace('{price}', priceTxt).replace('{url}', url);
    const av = p.availability || 'in_stock';
    const noLeather = ['chain-necklaces', 'brooches'].includes(p.category);
    const related = visible().filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
    const vars = p['variants_' + state.lang] || p.variants_ru || [];
    const inCart = cartLoad().some(i => i.id === p.id);
    return `
    <div class="wrap">
      <div class="crumbs"><a href="#/catalog">${t('back')}</a> / ${cat ? `<a href="#/catalog/${encodeURIComponent(cat.id)}">${esc(L(cat, 'name'))}</a> / ` : ''}<span>${esc(name)}</span></div>
      <div class="pdp">
        <div class="gallery ${imgs.length < 2 ? 'single' : ''}">
          <div class="thumbs">${imgs.map((s, i) => `<button class="${i ? '' : 'on'}" data-src="${esc(s)}" aria-label="${i + 1}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>
          <div class="main-img"><img id="main-img" src="${esc(imgs[0])}" alt="${esc(name)}"></div>
        </div>
        <div class="pinfo">
          <span class="eyebrow">${esc(cat ? L(cat, 'name') : '')}${p.badge ? ' · ' + t('badge_' + p.badge) : ''}</span>
          <h1>${esc(name)}</h1>
          ${L(p, 'subtitle') ? `<p class="psub">${esc(L(p, 'subtitle'))}</p>` : ''}
          <div class="pprice">${fmtPrice(p, true)}</div>
          <div><span class="avail ${av === 'made_to_order' ? 'mto' : av === 'sold_out' ? 'out' : ''}">${t('av_' + av)}</span></div>
          <div class="pdesc">${paras(L(p, 'description'))}</div>
          ${(p['variants_' + state.lang] || p.variants_ru || []).length ? `<ul class="pvars">${(p['variants_' + state.lang] || p.variants_ru).map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}
          ${L(p, 'notes') ? `<div class="pnotes">${paras(L(p, 'notes'))}</div>` : ''}
          <ul class="opts">
            ${(p.specs && p.specs.length) ? p.specs.map(sp => `<li><b>${esc(sp['label_' + state.lang] || sp.label_ru)}</b><span>${esc(sp['value_' + state.lang] || sp.value_ru)}</span></li>`).join('') : `${noLeather ? '' : `<li><b>${t('opt_leather')}</b><span>${t('opt_leather_v')}</span></li>
            <li><b>${t('opt_custom')}</b><span>${t('opt_custom_v')}</span></li>
            <li><b>${t('opt_engrave')}</b><span>${t('opt_engrave_v')}</span></li>`}
            <li><b>${t('opt_time')}</b><span>${esc(L(p, 'timing') || t('opt_time_v'))}</span></li>`}
          </ul>
          <div class="order"><h3>${t('order_title')}</h3>
            ${av !== 'sold_out' ? `${vars.length ? `<label class="fld"><span>${t('variant')}</span><select id="variant">${vars.map(v => `<option>${esc(v)}</option>`).join('')}</select></label>` : ''}
            <div class="buy"><button type="button" class="btn btn-silver" data-add-cart="${esc(p.id)}">${t('add_cart')}</button><a class="btn" href="#/cart" id="go-cart" ${inCart ? '' : 'hidden'}>${t('go_cart')}</a></div>
            <p class="or">${t('or_write')}</p>` : ''}
            ${msgrButtons(msg)}<p>${t('order_note')}</p></div>
        </div>
      </div>
    </div>
    ${related.length ? `<section class="related band"><div class="wrap"><div class="sec-head"><h2>${t('related')}</h2></div><div class="grid">${related.map(card).join('')}</div></div></section>` : ''}`;
  }

  function pageAbout() {
    return `
    <div class="wrap">
      <div class="page-hd"><span class="eyebrow">${t('about_eyebrow')}</span><h1>${esc(state.settings.master_name || t('about_title'))}</h1></div>
      <div class="split" style="align-items:start">
        <div class="split-img reveal"><img src="${esc(state.settings.master_photo || '/images/placeholders/cat-bags.svg')}" alt=""></div>
        <div class="prose reveal"><span class="eyebrow">${t('about_story_t')}</span><div style="height:18px"></div>${paras(C('about_story'))}</div>
      </div>
    </div>
    <section class="sec band" style="margin-top:clamp(56px,8vw,100px)"><div class="wrap quote reveal"><span class="eyebrow">${t('name_t')}</span><div class="divider"><i></i></div><blockquote>${esc(C('name_meaning'))}</blockquote></div></section>
    <section class="sec"><div class="wrap split" style="align-items:start">
      <div><span class="eyebrow">Nemesis</span><h2>${t('materials_t')}</h2></div>
      <div class="reveal">${lines(C('materials'))}</div>
    </div></section>
    ${(state.settings.workshop_photos || []).length ? `<section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">${t('ws_eyebrow')}</span><h2>${t('ws_title')}</h2></div></div>
      <div class="ws">${state.settings.workshop_photos.map(w => `<figure class="reveal"><img src="${esc(w.image || w)}" alt="" loading="lazy"></figure>`).join('')}</div>
    </div></section>` : ''}
    <section class="sec band" id="care"><div class="wrap">
      <div class="sec-head"><h2>${t('care_title')}</h2></div>
      <div class="care">${['cleaning', 'drying', 'storage', 'conditioning'].map(k => `<div class="box reveal"><h3>${t('care_' + k)}</h3><p>${esc(C('care_' + k))}</p></div>`).join('')}</div>
    </div></section>`;
  }

  function pageCustom() {
    const steps = C('process') || [];
    return `
    <div class="wrap">
      <div class="page-hd"><span class="eyebrow">${t('process_eyebrow')}</span><h1>${t('custom_title')}</h1><p>${t('custom_sub')}</p></div>
      <div class="steps" style="margin-bottom:clamp(56px,8vw,100px)">${steps.map((s, i) => `<div class="step reveal"><span class="n">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
      <div class="split" style="align-items:start">
        <div class="prose reveal"><span class="eyebrow">${t('custom_how')}</span><div style="height:18px"></div>${paras(C('custom_order'))}
          <div style="max-width:440px;margin-top:28px">${msgrButtons(t('order_custom_msg'))}</div></div>
        <div class="reveal"><span class="eyebrow">${t('timing_t')}</span><div style="height:10px"></div>${lines(C('timing'))}</div>
      </div>
    </div>
    ${customForm()}
    <section class="sec band" style="margin-top:clamp(56px,8vw,100px)"><div class="wrap split">
      <div><span class="eyebrow">${t('corp_eyebrow')}</span><h2>${t('corp_title')}</h2></div>
      <div class="prose reveal"><p class="lead">${esc(C('corporate_text'))}</p></div>
    </div></section>`;
  }

  function pageDelivery() {
    return `
    <div class="wrap">
      <div class="page-hd"><span class="eyebrow">Nemesis</span><h1>${t('delivery_title')}</h1></div>
      <div class="cards3" style="margin-bottom:clamp(56px,8vw,100px)">
        <div class="box reveal"><h3>${t('delivery_t')}</h3>${paras(C('delivery_text').replace(/\n/g, '\n\n'))}</div>
        <div class="box reveal"><h3>${t('payment_t')}</h3>${paras(C('payment_text').replace(/\n/g, '\n\n'))}</div>
        <div class="box reveal"><h3>${t('warranty_t')}</h3>${paras(C('warranty_text'))}</div>
      </div>
      <div class="split" style="align-items:start;margin-bottom:clamp(56px,8vw,100px)">
        <div><span class="eyebrow">${t('custom_how')}</span><h2>${t('timing_t')}</h2></div>
        <div class="reveal">${lines(C('timing'))}<p style="margin-top:22px"><a class="link" href="#/about">${t('care_title')} →</a></p></div>
      </div>
    </div>`;
  }

  function page404() { return `<div class="wrap page-hd" style="padding:120px 0"><h1>404</h1><p>${t('not_found')}</p><p style="margin-top:28px"><a class="btn" href="#/">${t('home')}</a></p></div>`; }

  /* ---------- chrome ---------- */
  function renderChrome() {
    document.documentElement.lang = state.lang === 'sr' ? 'sr-Latn' : 'ru';
    $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === state.lang));
    const s = state.settings;
    $('#f-address').textContent = L(s, 'address');
    $('#f-hours').textContent = L(s, 'hours');
    $('#f-map').innerHTML = s.map_url ? `<a class="link" href="${esc(s.map_url)}" target="_blank" rel="noopener">${t('f_map')}</a>` : '';
    const c = [];
    if (s.phone) c.push(`<a href="tel:${esc(s.phone.replace(/\s/g, ''))}">${esc(s.phone)}</a>`);
    if (s.email) c.push(`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`);
    if (s.instagram) c.push(`<a href="https://instagram.com/${esc(handle(s.instagram))}" target="_blank" rel="noopener">Instagram</a>`);
    if (s.facebook) c.push(`<a href="${esc(s.facebook)}" target="_blank" rel="noopener">Facebook</a>`);
    if (s.tiktok) c.push(`<a href="${esc(s.tiktok)}" target="_blank" rel="noopener">TikTok</a>`);
    channels().filter(x => x.k !== 'instagram').forEach(x => c.push(`<a href="${esc(x.href(''))}" target="_blank" rel="noopener">${x.label}</a>`));
    $('#f-contacts').innerHTML = c.join('') || `<span class="muted">—</span>`;
    $('#f-cats').innerHTML = shownCats().map(x => `<a href="#/catalog/${encodeURIComponent(x.id)}">${esc(L(x, 'name'))}</a>`).join('');
    $('#year').textContent = new Date().getFullYear();
    renderCartBadge();
    const cl = $('#cart-link'); if (cl) cl.setAttribute('aria-label', t('nav_cart'));
  }

  function route() {
    let h = location.hash.replace(/^#/, '');
    if (h === 'contacts') h = '';
    const parts = h.replace(/^\//, '').split('/').map(decodeURIComponent);
    let html, navKey = '';
    switch (parts[0]) {
      case '': html = pageHome(); break;
      case 'catalog': html = pageCatalog(parts[1]); navKey = 'catalog'; break;
      case 'p': html = pageProduct(parts[1]); navKey = 'catalog'; break;
      case 'about': html = pageAbout(); navKey = 'about'; break;
      case 'custom': html = pageCustom(); navKey = 'custom'; break;
      case 'delivery': html = pageDelivery(); navKey = 'delivery'; break;
      case 'cart': html = pageCart(); navKey = 'cart'; break;
      case 'privacy': html = pagePrivacy(); break;
      default: html = page404();
    }
    const app = $('#app');
    app.innerHTML = html;
    $$('.nav a').forEach(a => a.classList.toggle('on', navKey && a.getAttribute('href') === '#/' + navKey));
    document.body.classList.remove('menu-open');
    const titleBase = 'Nemesis — ' + (state.lang === 'sr' ? 'kožni aksesoari' : 'кожаные аксессуары');
    const h1 = $('h1', app);
    document.title = parts[0] && h1 ? `${h1.textContent} · Nemesis` : titleBase;
    bindPage();
    observe();
  }

  function bindPage() {
    $$('form.oform').forEach(syncAddress);
    renderPhotoThumbs();
    const q = $('#q'), sort = $('#sort');
    if (q) q.addEventListener('input', () => {
      state.q = q.value; const pos = q.selectionStart; route();
      const nq = $('#q'); nq.focus(); nq.setSelectionRange(pos, pos);
    });
    if (sort) sort.addEventListener('change', () => { state.sort = sort.value; route(); });
    $$('.thumbs button').forEach(b => b.addEventListener('click', () => {
      $('#main-img').src = b.dataset.src; $$('.thumbs button').forEach(x => x.classList.toggle('on', x === b));
    }));
  }

  let io;
  function observe() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  }

  function setLang(l) { state.lang = l; store('nemesis_lang', l); renderChrome(); route(); }

  async function load() {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const [cats, prods, settings, content] = await Promise.all([get('/data/categories.json'), get('/data/products.json'), get('/data/settings.json'), get('/data/content.json')]);
    state.cats = cats.items || []; state.products = prods.items || []; state.settings = settings || {}; state.content = content || {};
  }

  async function init() {
    const saved = store('nemesis_lang');
    state.lang = saved === 'sr' || saved === 'ru' ? saved : (/^(sr|hr|bs|me)/i.test(navigator.language) ? 'sr' : 'ru');
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang === 'sr' || urlLang === 'ru') state.lang = urlLang;
    $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href="#contacts"]');
      if (a) { e.preventDefault(); document.body.classList.remove('menu-open'); $('#contacts').scrollIntoView({ behavior: 'smooth' }); }
    });
    $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
    window.addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', scrollY > 10), { passive: true });
    window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
    await load();
    renderChrome();
    route();
  }
  init();
})();
