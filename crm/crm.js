/* Nemesis CRM — одностраничное приложение без сборки.
   Данные — Supabase (вход, база, фото), каталог — /data/*.json сайта, уведомления — Netlify Functions. */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/* =====================================================================
   Справочники
   ===================================================================== */
const STATUS = {
  new: 'Новая заявка', discussion: 'Обсуждение и расчёт', prepaid: 'Предоплата получена', production: 'В производстве',
  ready: 'Готово', shipped: 'Отправлено', received: 'Получено', cancelled: 'Отказ',
};
const FLOW = ['new', 'discussion', 'prepaid', 'production', 'ready', 'shipped', 'received'];
const NEXT_LABEL = { discussion: 'Обсуждение', prepaid: 'Предоплата', production: 'В работу', ready: 'Готово', shipped: 'Отправлено', received: 'Получено' };
const GROUPS = [
  { k: 'new', label: 'Новые', st: ['new', 'discussion'] },
  { k: 'work', label: 'В работе', st: ['prepaid', 'production'] },
  { k: 'ready', label: 'Готово', st: ['ready'] },
  { k: 'sent', label: 'Отправлено', st: ['shipped'] },
  { k: 'archive', label: 'Архив', st: ['received', 'cancelled'] },
];
const ACTIVE = ['new', 'discussion', 'prepaid', 'production', 'ready', 'shipped'];
const DELIVERY = { pickup: 'Самовывоз в Белграде', post_express: 'Post Express', d_express: 'D Express', aks: 'AKS', other: 'Другое' };
const SOURCE = { site: 'Сайт', instagram: 'Instagram', telegram: 'Telegram', showroom: 'Шоурум', other: 'Другое' };
const srcLabel = (s) => (s ? SOURCE[s] || (s === 'manual' ? 'Вручную' : s) : '');
const METHOD = { cash: 'Наличные', transfer: 'Перевод на счёт', cod: 'При получении (почта)', other: 'Другое' };
const MASTER_STATUSES = ['production', 'ready'];

// Тексты сообщений клиенту — те же, что отправляет бот (для ручной отправки в Instagram)
const CLIENT_MSG = {
  ru: {
    discussion: 'Здравствуйте! Заказ №{n} «{t}»: изучаю детали и скоро вернусь с расчётом.',
    prepaid: 'Заказ №{n} «{t}»: предоплату получила, спасибо! Ставлю в работу.',
    production: 'Заказ №{n} «{t}» в работе — начала изготовление.',
    ready: 'Заказ №{n} «{t}» готов! {d}',
    shipped: 'Заказ №{n} «{t}» отправлен.{tr}',
    received: 'Спасибо, что выбрали Nemesis! Буду рада отзыву о заказе №{n}.',
    cancelled: 'Заказ №{n} «{t}» отменён. Если это ошибка — напишите мне.',
    pickup: 'Можно забрать в Белграде — напишите, когда удобно.', ship: 'Скоро отправлю.', track: ' Трек-номер: {x}',
  },
  sr: {
    discussion: 'Zdravo! Porudžbina br. {n} „{t}”: proučavam detalje i uskoro vam šaljem cenu.',
    prepaid: 'Porudžbina br. {n} „{t}”: avans je primljen, hvala! Počinjem izradu.',
    production: 'Porudžbina br. {n} „{t}” je u izradi.',
    ready: 'Porudžbina br. {n} „{t}” je gotova! {d}',
    shipped: 'Porudžbina br. {n} „{t}” je poslata.{tr}',
    received: 'Hvala što ste izabrali Nemesis! Biće mi drago da čujem utiske o porudžbini br. {n}.',
    cancelled: 'Porudžbina br. {n} „{t}” je otkazana. Ako je greška — pišite mi.',
    pickup: 'Možete je preuzeti u Beogradu — javite kada vam odgovara.', ship: 'Uskoro je šaljem.', track: ' Broj za praćenje: {x}',
  },
};

const ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/></svg>',
  clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8l9-5 9 5v10l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v10"/></svg>',
  stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>',
  tg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};

/* =====================================================================
   Состояние и помощники
   ===================================================================== */
let sb = null;
let cfg = {};
let me = null;               // профиль: { id, role, full_name }
let team = [];               // все сотрудники
let catalog = { products: new Map(), cats: new Map() };
const ui = { orderGroup: 'new', orderQ: '', clientSrc: '', clientQ: '', stockKind: 'leather', statsPeriod: 'month' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = () => $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isOwner = () => me?.role === 'owner';
const num = (n) => Number(n) || 0;
const nf = (n, d = 0) => Number(n).toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: 2 }).replace(/ /g, ' ');
const eur = (n) => (n === null || n === undefined || n === '' ? '—' : `${nf(n)} €`);
const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const todayISO = () => new Date().toISOString().slice(0, 10);
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const fmtDate = (d) => { if (!d) return ''; const x = new Date(d); return `${x.getDate()} ${MONTHS[x.getMonth()]}`; };
const fmtDT = (d) => { const x = new Date(d); return `${fmtDate(d)}, ${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; };
const handle = (s) => String(s || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me)\//, '').replace(/\/$/, '');
const dayDiff = (d) => Math.round((new Date(d + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 86400000);
const WEEKDAYS = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

function duePill(d) {
  if (!d) return '';
  const n = dayDiff(d);
  if (n < 0) return '<span class="pill late">Просрочен</span>';
  if (n === 0) return '<span class="pill hot">Сегодня</span>';
  if (n === 1) return '<span class="pill">Завтра</span>';
  return `<span class="pill">${esc(fmtDate(d))}</span>`;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

function fail(e, fallback = 'Не получилось сохранить') {
  console.error(e);
  const msg = e?.message || '';
  toast(/JWT|session|auth/i.test(msg) ? 'Сессия истекла — войдите заново' : msg && msg.length < 120 ? msg : fallback);
}

// Модальное окно с формой. onSubmit(formData, form) → true/undefined закрывает окно.
function dialog(title, bodyHtml, onSubmit, { submit = 'Сохранить', danger = '' } = {}) {
  const dlg = $('#dlg');
  dlg.innerHTML = `<h3>${esc(title)}</h3><form method="dialog" novalidate>${bodyHtml}
    <div class="form-actions"><button type="button" class="btn" data-close>Отмена</button>
    ${danger ? `<button type="button" class="btn danger" data-danger>${esc(danger)}</button>` : ''}
    ${onSubmit ? `<button type="submit" class="btn silver">${esc(submit)}</button>` : ''}</div></form>`;
  const form = $('form', dlg);
  return new Promise((resolve) => {
    const close = (v) => { dlg.close(); resolve(v); };
    dlg.oncancel = () => resolve(null);
    $('[data-close]', dlg).onclick = () => close(null);
    const dz = $('[data-danger]', dlg);
    if (dz) dz.onclick = () => close('danger');
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (!onSubmit) return close(true);
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        const r = await onSubmit(new FormData(form), form);
        if (r !== false) close(r ?? true);
      } catch (err) { fail(err); } finally { btn.disabled = false; }
    };
    dlg.showModal();
    const first = $('input:not([type=hidden]),select,textarea', form);
    if (first && window.innerWidth > 900) first.focus();
  });
}

const fld = (label, input, cls = '') => `<label class="fld ${cls}"><span>${esc(label)}</span>${input}</label>`;
const opt = (v, label, sel) => `<option value="${esc(v)}" ${String(v) === String(sel ?? '') ? 'selected' : ''}>${esc(label)}</option>`;
const selectOf = (name, map, sel, extra = '') => `<select name="${name}" ${extra}>${Object.entries(map).map(([k, v]) => opt(k, v, sel)).join('')}</select>`;
const val = (fd, k) => { const v = (fd.get(k) ?? '').toString().trim(); return v === '' ? null : v; };

async function shrinkImage(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * scale);
  cv.height = Math.round(bmp.height * scale);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  return new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.84));
}

function productImage(productId) {
  const p = catalog.products.get(productId);
  const im = p?.images?.[0];
  return im ? (im.image || im) : '';
}
function swatch(o) {
  const src = (o.items || []).map((i) => productImage(i.product_id)).find(Boolean);
  return `<span class="sw">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}</span>`;
}

async function api(path, body) {
  const { data } = await sb.auth.getSession();
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token || ''}` },
    body: JSON.stringify(body || {}),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.error || 'Ошибка сервера');
  return out;
}

/* =====================================================================
   Загрузка данных
   ===================================================================== */
const OWNER_ORDER_SEL = 'id,number,title,status,kind,total_eur,total_rsd,due_date,created_at,status_changed_at,master_id,source,prepayment_required,prepayment_eur,delivery_method,details,customers(id,name,source,instagram,telegram,phone),order_items(product_id,name,qty,price_eur),payments(amount_eur)';

function normOrder(o) {
  o.customer_name = o.customers?.name ?? o.customer_name ?? '';
  o.items = o.order_items ?? o.items ?? [];
  o.paid = (o.payments || []).reduce((s, p) => s + num(p.amount_eur), 0);
  o.due = o.total_eur ? Math.max(0, num(o.total_eur) - o.paid) : 0;
  o.needsPrepay = isOwner() && o.prepayment_required && o.paid <= 0 && ['new', 'discussion'].includes(o.status);
  return o;
}

async function loadOrders() {
  const q = isOwner()
    ? sb.from('orders').select(OWNER_ORDER_SEL).order('created_at', { ascending: false }).limit(1000)
    : sb.from('master_orders').select('*').order('created_at', { ascending: false }).limit(500);
  const { data, error } = await q;
  if (error) throw error;
  return data.map(normOrder);
}

async function loadCatalog() {
  try {
    const [p, c] = await Promise.all([
      fetch('/data/products.json', { cache: 'no-cache' }).then((r) => r.json()),
      fetch('/data/categories.json', { cache: 'no-cache' }).then((r) => r.json()),
    ]);
    catalog.products = new Map((p.items || []).map((x) => [x.id, x]));
    catalog.cats = new Map((c.items || []).map((x) => [x.id, x]));
  } catch (e) { console.warn('catalog', e); }
}

/* =====================================================================
   Каркас: шапка, меню, маршруты
   ===================================================================== */
function header(eyebrow, title, tools = '') {
  return `<header class="top"><div class="top-t"><span class="eyebrow">${esc(eyebrow)}</span><span class="title">${esc(title)}</span></div>
    <div class="top-tools">${tools}<a class="avatar" href="#/settings" aria-label="Настройки и профиль">${esc(initials(me.full_name || 'Я'))}</a></div></header>`;
}

function renderTabs(active) {
  const tabs = [
    ['today', 'Сегодня', '#/today'],
    ['orders', 'Заказы', '#/orders'],
    ...(isOwner() ? [['clients', 'Клиенты', '#/clients']] : []),
    ['stock', 'Склад', '#/stock'],
    ...(isOwner() ? [['stats', 'Аналитика', '#/stats']] : []),
  ];
  const bar = $('#tabbar');
  bar.hidden = false;
  bar.innerHTML = `<a class="brand" href="#/today"><img src="/assets/mark.png" alt="">Nemesis</a>` +
    tabs.map(([k, l, h]) => `<a href="${h}" class="${k === active ? 'on' : ''}">${ICON[k]}<span>${l}</span></a>`).join('');
}

const routes = {
  today: pageToday, orders: pageOrders, order: pageOrder, new: pageNewOrder, clients: pageClients, client: pageClient,
  stock: pageStock, stats: pageStats, settings: pageSettings,
};
const TAB_OF = { today: 'today', orders: 'orders', order: 'orders', new: 'orders', clients: 'clients', client: 'clients', stock: 'stock', stats: 'stats', settings: '' };

class Stale extends Error {}
let routeSeq = 0;
window.addEventListener('unhandledrejection', (e) => { if (e.reason instanceof Stale) e.preventDefault(); });

async function router() {
  if (!me) return;
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [name = 'today', arg] = path.split('/');
  const page = routes[name] || pageToday;
  if (!isOwner() && ['clients', 'client', 'stats', 'new'].includes(name)) { location.hash = '#/today'; return; }
  renderTabs(TAB_OF[name] ?? 'today');
  // Защита от «устаревшей» отрисовки: если пользователь ушёл на другой экран, пока грузились данные,
  // старый экран не перезапишет новый.
  const seq = ++routeSeq;
  const real = view();
  const v = { set innerHTML(h) { if (seq !== routeSeq) throw new Stale(); real.innerHTML = h; } };
  try {
    await page(v, decodeURIComponent(arg || ''), new URLSearchParams(query));
  } catch (e) {
    if (e instanceof Stale) return;
    console.error(e);
    if (seq !== routeSeq) return;
    real.innerHTML = `${header('Nemesis CRM', 'Ошибка')}<div class="empty">Не удалось загрузить данные.<br><span class="small">${esc(e.message || '')}</span><br><br><button class="btn" onclick="location.reload()">Обновить</button></div>`;
  }
}

/* =====================================================================
   Страница «Сегодня»
   ===================================================================== */
async function pageToday(v) {
  const now = new Date();
  const eyebrow = `${WEEKDAYS[now.getDay()]} · ${now.getDate()} ${MONTHS[now.getMonth()]}`;
  const [orders, mats] = await Promise.all([loadOrders(), sb.from('materials').select('*').order('name')]);
  const active = orders.filter((o) => ACTIVE.includes(o.status));
  const lowStock = (mats.data || []).filter((m) => num(m.quantity) <= num(m.min_quantity));
  const deadlines = active.filter((o) => o.due_date && o.status !== 'shipped').sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 6);
  const fresh = orders.filter((o) => o.status === 'new').slice(0, 5);

  let kpis;
  if (isOwner()) {
    const owed = active.filter((o) => o.due > 0);
    const noPre = active.filter((o) => o.needsPrepay);
    kpis = `<div class="kpi"><span class="l">Ждём оплат</span><span class="v">${eur(owed.reduce((s, o) => s + o.due, 0))}</span><span class="s">${owed.length} ${plural(owed.length, 'заказ', 'заказа', 'заказов')}</span></div>
      <div class="kpi ${noPre.length ? 'warn' : ''}"><span class="l">Без предоплаты</span><span class="v">${noPre.length}</span><span class="s">${noPre.length ? 'не запускать в работу' : 'всё оплачено'}</span></div>`;
  } else {
    const prod = active.filter((o) => o.status === 'production').length;
    const ready = active.filter((o) => o.status === 'ready').length;
    kpis = `<div class="kpi"><span class="l">В работе</span><span class="v">${prod}</span><span class="s">мои заказы</span></div>
      <div class="kpi"><span class="l">Готово</span><span class="v">${ready}</span><span class="s">ждут выдачи</span></div>`;
  }

  v.innerHTML = `${header(eyebrow, 'Сегодня', `<a class="icon-btn" href="#/orders" aria-label="Все заказы">${ICON.search}</a>`)}
    <div class="grid2 sec">${kpis}</div>
    <section class="sec"><div class="sec-h"><h2 class="h">Сроки</h2><a class="more" href="#/orders">Все заказы</a></div>
      ${deadlines.length ? deadlines.map((o) => `<a class="row" href="#/order/${o.id}">${duePill(o.due_date)}
        <div class="main"><span class="name">${esc(o.title)}</span><span class="sub">${esc(STATUS[o.status])} · ${esc(o.customer_name)}</span></div>
        ${isOwner() && o.total_eur ? `<span class="amt">${eur(o.total_eur)}</span>` : ''}</a>`).join('') : '<div class="empty">Нет заказов со сроком — можно выдохнуть</div>'}
    </section>
    ${lowStock.length ? `<section class="sec"><h2 class="h">Склад</h2>${lowStock.slice(0, 4).map((m) => `<a class="alert" href="#/stock">${ICON.warn}<span>${esc(m.name)} — осталось <b>${nf(m.quantity)} ${esc(m.unit)}</b> (минимум ${nf(m.min_quantity)})</span></a>`).join('')}</section>` : ''}
    <section class="sec"><h2 class="h">Новые заявки</h2>
      ${fresh.length ? fresh.map((o) => `<a class="row" href="#/order/${o.id}"><span class="ini">${esc(initials(o.customer_name))}</span>
        <div class="main"><span class="name">${esc(o.title)}</span><span class="sub">${esc([srcLabel(o.source), fmtDT(o.created_at)].filter(Boolean).join(' · '))}</span></div>
        <span class="btn silver">Открыть</span></a>`).join('') : '<div class="empty">Новых заявок нет</div>'}
    </section>`;
}

function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/* =====================================================================
   Заказы (канбан по вкладкам)
   ===================================================================== */
async function pageOrders(v) {
  const orders = await loadOrders();
  const draw = () => {
    const g = GROUPS.find((x) => x.k === ui.orderGroup) || GROUPS[0];
    const q = ui.orderQ.trim().toLowerCase();
    const list = orders.filter((o) => g.st.includes(o.status)).filter((o) => !q || [o.title, o.customer_name, String(o.number), o.customers?.phone, o.customers?.instagram, o.customers?.telegram].join(' ').toLowerCase().includes(q));
    $('#tabs').innerHTML = GROUPS.map((x) => `<button class="tab ${x.k === g.k ? 'on' : ''}" data-g="${x.k}">${x.label}<sup>${orders.filter((o) => x.st.includes(o.status)).length}</sup></button>`).join('');
    $('#olist').innerHTML = list.length ? list.map(orderCard).join('') : `<div class="empty">${q ? 'Ничего не найдено' : 'Здесь пока пусто'}</div>`;
  };
  v.innerHTML = `${header('CRM · Мастерская', 'Заказы')}
    <input class="search" type="search" id="oq" placeholder="Поиск: клиент, изделие, номер" value="${esc(ui.orderQ)}" aria-label="Поиск заказов">
    <div class="tabs" id="tabs" role="tablist"></div>
    <div class="olist" id="olist"></div>
    ${isOwner() ? '<a class="btn silver fab" href="#/new">+ Заказ</a>' : ''}`;
  $('#tabs').onclick = (e) => { const b = e.target.closest('[data-g]'); if (b) { ui.orderGroup = b.dataset.g; draw(); } };
  $('#oq').oninput = (e) => { ui.orderQ = e.target.value; draw(); };
  draw();
}

function orderCard(o) {
  const tags = [];
  if (o.kind === 'custom') tags.push('<span class="tag">Индивидуальный</span>');
  if (o.source) tags.push(`<span class="tag">${esc(srcLabel(o.source))}</span>`);
  if (o.due_date) {
    const n = dayDiff(o.due_date);
    tags.push(`<span class="tag ${n < 0 && ACTIVE.includes(o.status) && o.status !== 'shipped' ? 'late' : ''}">${n < 0 ? 'просрочен ' : 'до '}${esc(fmtDate(o.due_date))}</span>`);
  }
  if (o.master_id && isOwner()) { const m = team.find((t) => t.id === o.master_id); if (m) tags.push(`<span class="tag">Мастер: ${esc(m.full_name)}</span>`); }
  if (o.needsPrepay) tags.push('<span class="tag warn">Нужна предоплата</span>');
  else if (isOwner() && o.status === 'new' && !o.total_eur) tags.push('<span class="tag warn">Нужен расчёт</span>');
  const sub = o.items.length ? o.items.map((i) => i.name + (i.qty > 1 ? ` ×${i.qty}` : '')).join(', ') : (o.details?.description || STATUS[o.status]);
  return `<a class="ocard" href="#/order/${o.id}">
    <div class="hd">${swatch(o)}<div style="min-width:0"><div class="nm">${esc(o.title)}</div><div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">№${o.number} · ${esc(String(sub).slice(0, 80))}</div></div></div>
    <div class="ln"><span>${esc(o.customer_name)}</span>${isOwner() ? `<b>${o.total_eur ? eur(o.total_eur) : '<span class="muted">цена не указана</span>'}</b>` : `<span class="muted">${esc(STATUS[o.status])}</span>`}</div>
    ${tags.length ? `<div class="tags">${tags.join('')}</div>` : ''}</a>`;
}

/* =====================================================================
   Карточка заказа
   ===================================================================== */
async function pageOrder(v, id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) { location.hash = '#/orders'; return; }
  const orderQ = isOwner()
    ? sb.from('orders').select('*, customers(*), order_items(*), payments(*)').eq('id', id).maybeSingle()
    : sb.from('master_orders').select('*').eq('id', id).maybeSingle();
  const [ord, stages, events, photos] = await Promise.all([
    orderQ,
    sb.from('order_stages').select('*').eq('order_id', id).order('position'),
    sb.from('order_events').select('*').eq('order_id', id).order('created_at', { ascending: false }),
    sb.from('order_photos').select('*').eq('order_id', id).order('created_at'),
  ]);
  if (ord.error) throw ord.error;
  if (!ord.data) { v.innerHTML = `${header('Заказ', 'Не найден')}<div class="empty">Заказ не найден или у вас нет к нему доступа.<br><br><a class="btn" href="#/orders">К заказам</a></div>`; return; }
  const o = normOrder(ord.data);
  o.customer = o.customers || { name: o.customer_name, lang: o.customer_lang, sizes: o.customer_sizes };
  const st = stages.data || [];
  const ev = events.data || [];
  const ph = photos.data || [];
  let urls = {};
  if (ph.length) {
    const { data } = await sb.storage.from('order-photos').createSignedUrls(ph.map((p) => p.path), 3600);
    (data || []).forEach((d) => { if (d.signedUrl) urls[d.path] = d.signedUrl; });
  }

  const idx = FLOW.indexOf(o.status);
  const next = o.status === 'cancelled' ? null : FLOW[idx + 1];
  const canNext = next && (isOwner() || (MASTER_STATUSES.includes(next) && o.master_id === me.id));
  const d = o.details || {};
  const c = o.customer;
  const catName = (() => { const p = catalog.products.get(o.items[0]?.product_id); return p ? (catalog.cats.get(p.category)?.name_ru || '') : ''; })();
  const master = team.find((t) => t.id === o.master_id);
  const people = (id) => team.find((t) => t.id === id)?.full_name || '';

  const detailRows = [
    ['Изделия', o.items.map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ''}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')],
    ['Основа', d.base_product], ['Описание', d.description], ['Кожа', d.leather], ['Фурнитура', d.hardware], ['Гравировка', d.engraving],
    ['Бюджет клиента', isOwner() ? d.budget : null], ['Срок', o.due_date ? fmtDate(o.due_date) : ''], ['Размеры клиента', c.sizes],
  ].filter(([, x]) => x);

  v.innerHTML = `
    <header class="top"><a class="back" href="#/orders">${ICON.back}Заказы</a><span class="small muted">№ ${o.number} · ${esc(fmtDT(o.created_at))}</span></header>
    <section class="hero">${swatch(o)}<div style="display:flex;flex-direction:column;gap:6px;min-width:0">
      <span class="eyebrow">${esc([catName, o.kind === 'custom' ? 'индивидуальный' : (o.details?.made_to_order ? 'под заказ' : '')].filter(Boolean).join(' · ') || 'Заказ')}</span>
      <h1>${esc(o.title)}</h1>${o.items[0] && o.items.length > 1 ? `<span class="small muted">${o.items.length} ${plural(o.items.length, 'позиция', 'позиции', 'позиций')}</span>` : ''}</div></section>

    <section class="sec">
      <div class="steps">${FLOW.slice(0, 6).map((s, i) => `<span class="${o.status !== 'cancelled' && i <= idx ? 'on' : ''}"></span>`).join('')}</div>
      <div class="status-row"><div style="display:flex;flex-direction:column"><span class="small muted">${o.status === 'cancelled' ? 'Заказ отменён' : `Статус · шаг ${Math.min(idx + 1, 7)} из 7`}</span><span style="font-weight:600">${esc(STATUS[o.status])}</span></div>
        <div style="display:flex;gap:8px">${canNext ? `<button class="btn silver" id="next">→ ${esc(NEXT_LABEL[next])}</button>` : ''}${isOwner() ? '<button class="btn" id="status" aria-label="Выбрать статус">⋯</button>' : ''}</div></div>
    </section>

    <div class="order-cols"><div>
    ${isOwner() ? `<section class="box"><div class="bh"><h2 class="h">Клиент</h2>${c.id ? `<a class="edit-link" href="#/client/${c.id}">Карточка →</a>` : ''}</div>
      <div style="display:flex;gap:12px;align-items:center"><span class="ini" style="width:44px;height:44px">${esc(initials(c.name))}</span>
        <div style="display:flex;flex-direction:column;min-width:0"><span style="font-weight:600">${esc(c.name || '—')}</span>
        <span class="small muted">${esc([c.lang === 'sr' ? 'пишет на сербском' : 'пишет на русском', SOURCE[c.source] ? 'из: ' + SOURCE[c.source] : '', c.telegram_chat_id ? 'бот подключён ✓' : ''].filter(Boolean).join(' · '))}</span></div></div>
      <div class="contacts">
        ${c.instagram ? `<a class="btn" href="https://ig.me/m/${esc(handle(c.instagram))}" target="_blank" rel="noopener">${ICON.ig}Instagram</a>` : ''}
        ${c.telegram ? `<a class="btn" href="https://t.me/${esc(handle(c.telegram))}" target="_blank" rel="noopener">${ICON.tg}Telegram</a>` : ''}
        ${c.phone ? `<a class="btn" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">${ICON.phone}Звонок</a>` : ''}
        ${c.email ? `<a class="btn" href="mailto:${esc(c.email)}">Email</a>` : ''}
      </div></section>` : `<section class="box"><h2 class="h">Клиент</h2><span>${esc(c.name || '—')}</span></section>`}

    <section class="box"><div class="bh"><h2 class="h">Детали изделия</h2>${isOwner() ? '<button class="edit-link" id="edit-details">Изменить</button>' : ''}</div>
      ${detailRows.map(([k, x]) => `<div class="kv"><span>${esc(k)}</span><span>${esc(x)}</span></div>`).join('') || '<span class="muted small">Пока не заполнено</span>'}
      <div class="kv" style="align-items:center"><span>Мастер</span>${isOwner()
        ? `<select id="master" aria-label="Мастер" style="max-width:200px;min-height:36px;background:var(--bg);color:var(--text);border:1px solid var(--line2);border-radius:4px;padding:0 10px">${opt('', '— не назначен —', o.master_id)}${team.map((t) => opt(t.id, t.full_name || 'Без имени', o.master_id)).join('')}</select>`
        : `<span>${esc(master?.full_name || me.full_name)}</span>`}</div>
      ${o.client_comment ? `<div class="quote">«${esc(o.client_comment)}»</div>` : ''}
    </section>

    ${isOwner() ? moneyBox(o) : ''}
    </div><div>

    <section class="box"><h2 class="h">Производство</h2>
      ${st.map((s) => `<label class="check"><input type="checkbox" data-stage="${s.id}" ${s.done ? 'checked' : ''}><span>${esc(s.name)}${s.done && s.done_at ? ` <span class="small muted">· ${esc(fmtDate(s.done_at))}${people(s.done_by) ? ', ' + esc(people(s.done_by)) : ''}</span>` : ''}</span></label>`).join('')}
      <div class="photos">
        ${ph.map((p) => urls[p.path] ? `<a href="${esc(urls[p.path])}" target="_blank" rel="noopener"><img src="${esc(urls[p.path])}" alt="" loading="lazy"><span class="k">${p.kind === 'result' ? 'готово' : 'референс'}</span></a>` : '').join('')}
        <label><input type="file" accept="image/*" id="photo-up" multiple><span>+</span>Фото изделия</label>
      </div>
      <span class="small muted">Референсы клиента и фото готового изделия</span>
    </section>

    <section class="box"><div class="bh"><h2 class="h">Доставка</h2>${isOwner() ? '<button class="edit-link" id="edit-delivery">Изменить</button>' : ''}</div>
      <div class="kv"><span>Способ</span><span>${esc(DELIVERY[o.delivery_method] || '—')}</span></div>
      ${isOwner() ? `<div class="kv"><span>Адрес</span><span>${esc(o.delivery_address || (o.delivery_method === 'pickup' ? 'Белград, самовывоз' : '—'))}</span></div>
      <div class="kv"><span>Трек-номер</span><span class="${o.tracking_number ? '' : 'dim'}">${esc(o.tracking_number || 'появится после отправки')}</span></div>
      ${o.delivery_cost_eur ? `<div class="kv"><span>Стоимость</span><span>${eur(o.delivery_cost_eur)}</span></div>` : ''}` : ''}
    </section>
    </div></div>

    <section class="sec"><h2 class="h">История</h2>
      <form class="note-form" id="note-form"><input name="text" placeholder="Заметка к заказу…" aria-label="Заметка к заказу" maxlength="2000" autocomplete="off"><button class="icon-btn" aria-label="Добавить заметку">${ICON.send}</button></form>
      <div class="timeline">${ev.map((e) => `<div class="ev ${e.kind === 'note' ? 'note' : ''}"><i></i><div class="t"><span>${esc(e.text)}</span><span class="small muted">${esc(fmtDT(e.created_at))}${people(e.created_by) ? ' · ' + esc(people(e.created_by)) : ''}</span></div></div>`).join('')}</div>
    </section>
    ${isOwner() ? '<p style="text-align:center;margin-top:24px"><button class="edit-link" id="cancel-order" style="color:var(--bad)">Отменить заказ</button></p>' : ''}`;

  const reload = () => { if (location.hash.startsWith('#/order/' + id)) return pageOrder(v, id); };

  // --- статус ---
  $('#next')?.addEventListener('click', () => changeStatus(o, next).then(reload));
  $('#status')?.addEventListener('click', async () => {
    const r = await dialog('Статус заказа', fld('Новый статус', selectOf('status', STATUS, o.status)), async (fd) => ({ status: fd.get('status') }), { submit: 'Применить' });
    if (r?.status && r.status !== o.status) { await changeStatus(o, r.status); reload(); }
  });
  $('#cancel-order')?.addEventListener('click', async () => {
    const r = await dialog('Отменить заказ?', '<p class="muted">Заказ уйдёт в архив со статусом «Отказ». Его можно будет вернуть, сменив статус.</p>', () => true, { submit: 'Да, отменить' });
    if (r) { await changeStatus(o, 'cancelled'); reload(); }
  });

  // --- мастер ---
  $('#master')?.addEventListener('change', async (e) => {
    const { error } = await sb.from('orders').update({ master_id: e.target.value || null }).eq('id', o.id);
    if (error) return fail(error);
    toast('Мастер назначен');
  });

  // --- этапы ---
  $$('[data-stage]').forEach((cb) => cb.addEventListener('change', async () => {
    const { error } = await sb.from('order_stages').update({ done: cb.checked }).eq('id', cb.dataset.stage);
    if (error) { cb.checked = !cb.checked; return fail(error); }
    const all = $$('[data-stage]').every((x) => x.checked);
    if (all && cb.checked && ['prepaid', 'production'].includes(o.status) && (isOwner() || o.master_id === me.id)) {
      const r = await dialog('Все этапы выполнены', '<p class="muted">Перевести заказ в статус «Готово»?</p>', () => true, { submit: 'Да, готово' });
      if (r) { await changeStatus(o, 'ready'); return reload(); }
    }
    reload();
  }));

  // --- фото ---
  $('#photo-up').addEventListener('change', async (e) => {
    const files = [...e.target.files].slice(0, 10);
    if (!files.length) return;
    toast('Загружаем фото…');
    try {
      for (const f of files) {
        const blob = await shrinkImage(f);
        const path = `${o.id}/res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const up = await sb.storage.from('order-photos').upload(path, blob, { contentType: 'image/jpeg' });
        if (up.error) throw up.error;
        const ins = await sb.from('order_photos').insert({ order_id: o.id, path, kind: 'result', created_by: me.id });
        if (ins.error) throw ins.error;
      }
      await sb.from('order_events').insert({ order_id: o.id, kind: 'photo', text: `Добавлено фото: ${files.length}`, created_by: me.id });
      reload();
    } catch (err) { fail(err, 'Не удалось загрузить фото'); }
  });

  // --- заметка ---
  $('#note-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = e.target.text.value.trim();
    if (!text) return;
    const { error } = await sb.from('order_events').insert({ order_id: o.id, kind: 'note', text, created_by: me.id });
    if (error) return fail(error);
    reload();
  });

  if (!isOwner()) return;

  // --- детали (владелец) ---
  $('#edit-details').addEventListener('click', async () => {
    const r = await dialog('Детали изделия', `<div class="fgrid">
      ${fld('Название', `<input name="title" value="${esc(o.title)}" required maxlength="120">`, 'wide')}
      ${fld('Описание', `<textarea name="description" rows="3">${esc(d.description || '')}</textarea>`, 'wide')}
      ${fld('Кожа', `<input name="leather" value="${esc(d.leather || '')}">`)}
      ${fld('Фурнитура', `<input name="hardware" value="${esc(d.hardware || '')}">`)}
      ${fld('Гравировка', `<input name="engraving" value="${esc(d.engraving || '')}">`)}
      ${fld('Срок', `<input type="date" name="due_date" value="${esc(o.due_date || '')}">`)}
      ${fld('Комментарий клиента', `<textarea name="client_comment" rows="2">${esc(o.client_comment || '')}</textarea>`, 'wide')}
      </div>`, async (fd) => {
      const details = { ...d, description: val(fd, 'description'), leather: val(fd, 'leather'), hardware: val(fd, 'hardware'), engraving: val(fd, 'engraving') };
      Object.keys(details).forEach((k) => details[k] === null && delete details[k]);
      const { error } = await sb.from('orders').update({ title: val(fd, 'title') || o.title, details, due_date: val(fd, 'due_date'), client_comment: val(fd, 'client_comment') }).eq('id', o.id);
      if (error) throw error;
    });
    if (r) reload();
  });

  // --- доставка (владелец) ---
  $('#edit-delivery').addEventListener('click', async () => {
    const r = await dialog('Доставка', `<div class="fgrid">
      ${fld('Способ', selectOf('delivery_method', DELIVERY, o.delivery_method || 'pickup'), 'wide')}
      ${fld('Адрес', `<input name="delivery_address" value="${esc(o.delivery_address || '')}">`, 'wide')}
      ${fld('Трек-номер', `<input name="tracking_number" value="${esc(o.tracking_number || '')}">`)}
      ${fld('Стоимость доставки, €', `<input name="delivery_cost_eur" type="number" step="0.01" min="0" value="${esc(o.delivery_cost_eur ?? '')}">`)}
      </div>`, async (fd) => {
      const { error } = await sb.from('orders').update({
        delivery_method: val(fd, 'delivery_method'), delivery_address: val(fd, 'delivery_address'),
        tracking_number: val(fd, 'tracking_number'), delivery_cost_eur: val(fd, 'delivery_cost_eur'),
      }).eq('id', o.id);
      if (error) throw error;
    });
    if (r) reload();
  });

  // --- деньги (владелец) ---
  $('#edit-money').addEventListener('click', async () => {
    const r = await dialog('Стоимость', `<div class="fgrid">
      ${fld('Итого, €', `<input name="total_eur" type="number" step="0.01" min="0" value="${esc(o.total_eur ?? '')}">`)}
      ${fld('Итого, динары', `<input name="total_rsd" type="number" step="1" min="0" value="${esc(o.total_rsd ?? '')}">`)}
      <label class="check wide"><input type="checkbox" name="prepayment_required" ${o.prepayment_required ? 'checked' : ''}><span>Нужна предоплата</span></label>
      ${fld('Предоплата, €', `<input name="prepayment_eur" type="number" step="0.01" min="0" value="${esc(o.prepayment_eur ?? '')}" placeholder="по умолчанию 50%">`, 'wide')}
      </div>`, async (fd) => {
      const { error } = await sb.from('orders').update({
        total_eur: val(fd, 'total_eur'), total_rsd: val(fd, 'total_rsd'),
        prepayment_required: fd.get('prepayment_required') === 'on', prepayment_eur: val(fd, 'prepayment_eur'),
      }).eq('id', o.id);
      if (error) throw error;
    });
    if (r) reload();
  });
  const payDialog = async (kind) => {
    const pre = o.prepayment_eur || (o.total_eur ? Math.round(num(o.total_eur) / 2) : '');
    const amount = kind === 'prepayment' ? pre : o.due || '';
    const r = await dialog(kind === 'prepayment' ? 'Предоплата получена' : 'Оплата получена', `<div class="fgrid">
      ${fld('Сумма, €', `<input name="amount" type="number" step="0.01" min="0.01" required value="${esc(amount)}">`)}
      ${fld('Способ', selectOf('method', METHOD, 'cash'))}
      ${fld('Комментарий', '<input name="note" maxlength="200">', 'wide')}</div>`, async (fd) => {
      const amt = Number(fd.get('amount'));
      if (!(amt > 0)) { toast('Укажите сумму'); return false; }
      const { error } = await sb.from('payments').insert({ order_id: o.id, amount_eur: amt, kind, method: fd.get('method'), note: val(fd, 'note') });
      if (error) throw error;
      return { amt };
    }, { submit: 'Сохранить оплату' });
    if (!r) return;
    toast('Оплата записана');
    if (kind === 'prepayment' && ['new', 'discussion'].includes(o.status)) await changeStatus(o, 'prepaid');
    reload();
  };
  $('#pay-pre')?.addEventListener('click', () => payDialog('prepayment'));
  $('#pay-rest')?.addEventListener('click', () => payDialog('balance'));
}

function moneyBox(o) {
  const pre = o.prepayment_eur || (o.total_eur ? Math.round(num(o.total_eur) / 2) : null);
  const prePaid = (o.payments || []).filter((p) => p.kind === 'prepayment').reduce((s, p) => s + num(p.amount_eur), 0);
  return `<section class="box money"><div class="bh"><h2 class="h">Оплата</h2><button class="edit-link" id="edit-money">Изменить</button></div>
    <div class="kv" style="align-items:baseline"><span>Итого</span><span><span class="serif" style="font-size:28px">${o.total_eur ? eur(o.total_eur) : '—'}</span> ${o.total_rsd ? `<span class="small muted">${nf(o.total_rsd)} дин.</span>` : ''}</span></div>
    ${o.prepayment_required ? `<div class="kv"><span>Предоплата</span><span class="${prePaid > 0 ? 'okc' : 'gold'}" style="font-weight:600">${pre ? eur(pre) : 'сумма не указана'} · ${prePaid > 0 ? 'получена ✓' : 'не получена'}</span></div>` : ''}
    <div class="kv"><span>Оплачено</span><span>${eur(o.paid)}</span></div>
    ${o.total_eur ? `<div class="kv"><span>Остаток</span><span>${eur(o.due)}</span></div>` : ''}
    ${(o.payments || []).length ? `<div class="small muted">${o.payments.map((p) => `${eur(p.amount_eur)} — ${esc(METHOD[p.method] || '')}, ${esc(fmtDate(p.paid_at))}`).join('<br>')}</div>` : ''}
    <div class="form-actions">
      ${o.prepayment_required && prePaid <= 0 ? '<button class="btn goldb" id="pay-pre">Отметить предоплату</button>' : ''}
      ${o.total_eur && o.due > 0 && (!o.prepayment_required || prePaid > 0) ? '<button class="btn goldb" id="pay-rest">Отметить оплату</button>' : ''}
    </div></section>`;
}

// Смена статуса + предложение сообщить клиенту
async function changeStatus(o, status) {
  const owner = isOwner();
  const { error } = owner
    ? await sb.from('orders').update({ status }).eq('id', o.id)
    : await sb.rpc('set_order_status', { p_order: o.id, p_status: status });
  if (error) { fail(error); return; }
  toast(`Статус: ${STATUS[status]}`);
  if (['new'].includes(status)) return;

  // Клиент подключил бота → отправляем через бота (с подтверждением)
  const c = o.customers || {};
  const hasBot = owner ? Boolean(c.telegram_chat_id) : true; // мастер не видит контакты — сервер сам проверит
  if (hasBot) {
    const r = await dialog('Сообщить клиенту?', `<p class="muted">Отправить клиенту в Telegram сообщение о статусе «${esc(STATUS[status])}»?</p>`, () => true, { submit: 'Отправить' });
    if (!r) return;
    try {
      const res = await api('/api/notify', { order_id: o.id, status });
      toast(res.sent ? 'Сообщение отправлено клиенту' : res.reason || 'Сообщение не отправлено');
      if (res.sent || !owner) return;
    } catch (e) { fail(e, 'Не удалось отправить сообщение'); return; }
  }
  if (!owner) return;

  // Без бота — готовый текст для Instagram / Telegram вручную
  const lang = c.lang === 'sr' ? 'sr' : 'ru';
  const M = CLIENT_MSG[lang];
  const tpl = M[status];
  if (!tpl || !(c.instagram || c.telegram)) return;
  const text = tpl.replace('{n}', o.number).replace('{t}', o.title)
    .replace('{d}', o.delivery_method === 'pickup' ? M.pickup : M.ship)
    .replace('{tr}', o.tracking_number ? M.track.replace('{x}', o.tracking_number) : '');
  const link = c.instagram ? `https://ig.me/m/${handle(c.instagram)}` : `https://t.me/${handle(c.telegram)}`;
  const r = await dialog('Сообщение клиенту', `<p class="small muted">Клиент не подключил бота. Скопируйте текст и отправьте вручную:</p>
    <label class="fld"><textarea name="msg" rows="4">${esc(text)}</textarea></label>`, (fd) => ({ msg: fd.get('msg') }), { submit: `Скопировать и открыть ${c.instagram ? 'Instagram' : 'Telegram'}` });
  if (r?.msg) {
    try { await navigator.clipboard.writeText(r.msg); } catch (e) { /* буфер недоступен — откроем чат всё равно */ }
    window.open(link, '_blank', 'noopener');
    await sb.from('order_events').insert({ order_id: o.id, kind: 'message', text: 'Сообщение клиенту (вручную): ' + r.msg, created_by: me.id });
  }
}

/* =====================================================================
   Новый заказ (вручную — из Instagram, шоурума и т.п.)
   ===================================================================== */
async function pageNewOrder(v, _arg, params) {
  const { data: customers, error } = await sb.from('customers').select('id,name,phone,instagram,telegram').order('name').limit(2000);
  if (error) throw error;
  const preset = params.get('customer') || '';
  const prods = [...catalog.products.values()].filter((p) => !p.hidden);
  v.innerHTML = `<header class="top"><a class="back" href="#/orders">${ICON.back}Заказы</a></header>
    <h1 class="title" style="margin:0 0 16px">Новый заказ</h1>
    <form id="new-form" class="box" novalidate><div class="fgrid">
      ${fld('Клиент', `<select name="customer_id">${opt('', '+ Новый клиент', preset)}${customers.map((c) => opt(c.id, `${c.name}${c.phone ? ' · ' + c.phone : c.instagram ? ' · @' + c.instagram : ''}`, preset)).join('')}</select>`, 'wide')}
      <div class="wide fgrid" id="new-client" style="${preset ? 'display:none' : ''}">
        ${fld('Имя клиента', '<input name="c_name" maxlength="100">', 'wide')}
        ${fld('Телефон', '<input name="c_phone" type="tel">')}
        ${fld('Instagram', '<input name="c_instagram" placeholder="@username">')}
        ${fld('Telegram', '<input name="c_telegram" placeholder="@username">')}
        ${fld('Язык', selectOf('c_lang', { ru: 'Русский', sr: 'Сербский' }, 'ru'))}
        ${fld('Откуда', selectOf('c_source', SOURCE, 'instagram'), 'wide')}
      </div>
      ${fld('Тип', selectOf('kind', { catalog: 'Из каталога', custom: 'Индивидуальный' }, 'catalog'))}
      ${fld('Товар из каталога', `<select name="product_id">${opt('', '— не выбран —')}${prods.map((p) => opt(p.id, `${p.name_ru}${p.price ? ' — ' + p.price + ' €' : ''}`)).join('')}</select>`)}
      ${fld('Название заказа', '<input name="title" maxlength="120" placeholder="Например: Ламия в чёрном">', 'wide')}
      ${fld('Описание / детали', '<textarea name="description" rows="3"></textarea>', 'wide')}
      ${fld('Итого, €', '<input name="total_eur" type="number" step="0.01" min="0">')}
      ${fld('Срок', '<input name="due_date" type="date">')}
      <label class="check wide"><input type="checkbox" name="prepayment_required"><span>Нужна предоплата 50%</span></label>
      ${fld('Получение', selectOf('delivery_method', DELIVERY, 'pickup'))}
      ${fld('Мастер', `<select name="master_id">${opt('', '— не назначен —')}${team.map((t) => opt(t.id, t.full_name || 'Без имени')).join('')}</select>`)}
      ${fld('Адрес доставки', '<input name="delivery_address">', 'wide')}
    </div>
    <div class="form-actions"><button type="submit" class="btn silver block">Создать заказ</button></div></form>`;

  const form = $('#new-form');
  form.customer_id.onchange = () => { $('#new-client').style.display = form.customer_id.value ? 'none' : ''; };
  form.kind.onchange = () => { form.prepayment_required.checked = form.kind.value === 'custom'; };
  form.product_id.onchange = () => {
    const p = catalog.products.get(form.product_id.value);
    if (p) { if (!form.title.value) form.title.value = p.name_ru; if (!form.total_eur.value && p.price) form.total_eur.value = p.price; }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const btn = $('button[type=submit]', form);
    btn.disabled = true;
    try {
      let customerId = val(fd, 'customer_id');
      if (!customerId) {
        const name = val(fd, 'c_name');
        if (!name) { toast('Укажите имя клиента'); return; }
        const { data, error } = await sb.from('customers').insert({
          name, phone: val(fd, 'c_phone'), instagram: handle(val(fd, 'c_instagram')) || null, telegram: handle(val(fd, 'c_telegram')) || null,
          lang: fd.get('c_lang'), source: fd.get('c_source'),
        }).select('id').single();
        if (error) throw error;
        customerId = data.id;
      }
      const p = catalog.products.get(val(fd, 'product_id'));
      const title = val(fd, 'title') || p?.name_ru || (fd.get('kind') === 'custom' ? 'Индивидуальный заказ' : 'Заказ');
      const total = val(fd, 'total_eur');
      const { data: order, error } = await sb.from('orders').insert({
        kind: fd.get('kind'), customer_id: customerId, title, total_eur: total,
        total_rsd: p && total && Number(total) === Number(p.price) ? p.price_rsd || null : null,
        details: val(fd, 'description') ? { description: val(fd, 'description') } : {},
        due_date: val(fd, 'due_date'), prepayment_required: fd.get('prepayment_required') === 'on',
        delivery_method: fd.get('delivery_method'), delivery_address: val(fd, 'delivery_address'),
        master_id: val(fd, 'master_id'), source: 'manual',
      }).select('id').single();
      if (error) throw error;
      if (p) {
        const { error: e2 } = await sb.from('order_items').insert({ order_id: order.id, product_id: p.id, name: p.name_ru, qty: 1, price_eur: p.price || null, price_rsd: p.price_rsd || null });
        if (e2) throw e2;
      }
      toast('Заказ создан');
      location.hash = `#/order/${order.id}`;
    } catch (err) { fail(err); } finally { btn.disabled = false; }
  };
}

/* =====================================================================
   Клиенты
   ===================================================================== */
async function pageClients(v) {
  const { data, error } = await sb.from('customers').select('id,name,phone,email,instagram,telegram,lang,source,telegram_chat_id,created_at,orders(id,status,total_eur)').order('created_at', { ascending: false }).limit(2000);
  if (error) throw error;
  const SRC_TABS = [['', 'Все'], ['instagram', 'Instagram'], ['site', 'Сайт'], ['telegram', 'Telegram'], ['showroom', 'Шоурум']];
  const draw = () => {
    const q = ui.clientQ.trim().toLowerCase();
    const list = data.filter((c) => !ui.clientSrc || c.source === ui.clientSrc)
      .filter((c) => !q || [c.name, c.phone, c.email, c.instagram, c.telegram].join(' ').toLowerCase().includes(q));
    $('#ctabs').innerHTML = SRC_TABS.map(([k, l]) => `<button class="tab ${ui.clientSrc === k ? 'on' : ''}" data-s="${k}">${l}</button>`).join('');
    $('#clist').innerHTML = list.length ? list.map((c) => {
      const os = (c.orders || []).filter((o) => o.status !== 'cancelled');
      const total = os.reduce((s, o) => s + num(o.total_eur), 0);
      const meta = [SOURCE[c.source] || '', (c.lang || 'ru').toUpperCase(), c.instagram ? '@' + c.instagram : c.phone || ''].filter(Boolean).join(' · ');
      return `<a class="row" href="#/client/${c.id}"><span class="ini" style="width:44px;height:44px">${esc(initials(c.name))}</span>
        <div class="main"><span class="name">${esc(c.name)}</span><span class="sub">${esc(meta)}</span></div>
        <div style="display:flex;flex-direction:column;align-items:flex-end"><span class="amt">${total ? eur(total) : '—'}</span><span class="small muted">${os.length} ${plural(os.length, 'заказ', 'заказа', 'заказов')}</span></div></a>`;
    }).join('') : '<div class="empty">Никого не нашли</div>';
  };
  v.innerHTML = `${header('CRM · Мастерская', 'Клиенты')}
    <input class="search" type="search" id="cq" placeholder="Имя, телефон, @instagram" value="${esc(ui.clientQ)}" aria-label="Поиск клиентов">
    <div class="tabs" id="ctabs"></div><div class="olist" id="clist" style="gap:8px"></div>
    <a class="btn silver fab" href="#/new">+ Заказ</a>`;
  $('#ctabs').onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) { ui.clientSrc = b.dataset.s; draw(); } };
  $('#cq').oninput = (e) => { ui.clientQ = e.target.value; draw(); };
  draw();
}

async function pageClient(v, id) {
  const { data: c, error } = await sb.from('customers').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!c) { location.hash = '#/clients'; return; }
  const { data: orders } = await sb.from('orders').select(OWNER_ORDER_SEL).eq('customer_id', id).order('created_at', { ascending: false });
  const os = (orders || []).map(normOrder);
  const total = os.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + num(o.total_eur), 0);
  v.innerHTML = `<header class="top"><a class="back" href="#/clients">${ICON.back}Клиенты</a></header>
    <section class="hero"><span class="ini" style="width:72px;height:72px;font-size:20px">${esc(initials(c.name))}</span>
      <div style="display:flex;flex-direction:column;gap:4px"><span class="eyebrow">${esc(SOURCE[c.source] || 'Клиент')} · с ${esc(fmtDate(c.created_at))}</span><h1>${esc(c.name)}</h1>
      <span class="small muted">${os.length} ${plural(os.length, 'заказ', 'заказа', 'заказов')} · ${total ? eur(total) : 'сумма не указана'}</span></div></section>
    <section class="box"><div class="bh"><h2 class="h">Контакты</h2><button class="edit-link" id="edit-client">Изменить</button></div>
      <div class="contacts">
        ${c.instagram ? `<a class="btn" href="https://ig.me/m/${esc(handle(c.instagram))}" target="_blank" rel="noopener">${ICON.ig}Instagram</a>` : ''}
        ${c.telegram ? `<a class="btn" href="https://t.me/${esc(handle(c.telegram))}" target="_blank" rel="noopener">${ICON.tg}Telegram</a>` : ''}
        ${c.phone ? `<a class="btn" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">${ICON.phone}Звонок</a>` : ''}
      </div>
      ${[['Телефон', c.phone], ['Email', c.email], ['Instagram', c.instagram && '@' + c.instagram], ['Telegram', c.telegram && '@' + c.telegram], ['Язык', c.lang === 'sr' ? 'Сербский' : 'Русский'], ['Бот', c.telegram_chat_id ? 'подключён ✓' : 'не подключён'], ['Размеры', c.sizes], ['Заметки', c.notes]]
        .filter(([, x]) => x).map(([k, x]) => `<div class="kv"><span>${k}</span><span>${esc(x)}</span></div>`).join('')}
    </section>
    <section class="sec"><div class="sec-h"><h2 class="h">Заказы</h2><a class="more" href="#/new?customer=${c.id}">+ Новый</a></div>
      <div class="olist">${os.map(orderCard).join('') || '<div class="empty">Заказов пока нет</div>'}</div></section>`;
  $('#edit-client').onclick = async () => {
    const r = await dialog('Клиент', `<div class="fgrid">
      ${fld('Имя', `<input name="name" value="${esc(c.name)}" required>`, 'wide')}
      ${fld('Телефон', `<input name="phone" type="tel" value="${esc(c.phone || '')}">`)}
      ${fld('Email', `<input name="email" type="email" value="${esc(c.email || '')}">`)}
      ${fld('Instagram', `<input name="instagram" value="${esc(c.instagram || '')}">`)}
      ${fld('Telegram', `<input name="telegram" value="${esc(c.telegram || '')}">`)}
      ${fld('Язык', selectOf('lang', { ru: 'Русский', sr: 'Сербский' }, c.lang))}
      ${fld('Откуда', selectOf('source', SOURCE, c.source || 'other'))}
      ${fld('Размеры', `<input name="sizes" value="${esc(c.sizes || '')}" placeholder="Длина ремня 105 см, запястье 16 см">`, 'wide')}
      ${fld('Заметки', `<textarea name="notes" rows="3">${esc(c.notes || '')}</textarea>`, 'wide')}</div>`, async (fd) => {
      const { error: e } = await sb.from('customers').update({
        name: val(fd, 'name') || c.name, phone: val(fd, 'phone'), email: val(fd, 'email'), instagram: handle(val(fd, 'instagram')) || null,
        telegram: handle(val(fd, 'telegram')) || null, lang: fd.get('lang'), source: fd.get('source'), sizes: val(fd, 'sizes'), notes: val(fd, 'notes'),
      }).eq('id', c.id);
      if (e) throw e;
    });
    if (r && location.hash.startsWith('#/client/')) pageClient(v, id);
  };
}

/* =====================================================================
   Склад
   ===================================================================== */
async function pageStock(v) {
  const { data, error } = await sb.from('materials').select('*').order('name');
  if (error) throw error;
  const draw = () => {
    const list = data.filter((m) => m.kind === ui.stockKind);
    $('#stabs').innerHTML = [['leather', 'Кожа'], ['hardware', 'Фурнитура']].map(([k, l]) => `<button class="tab ${ui.stockKind === k ? 'on' : ''}" data-k="${k}">${l}<sup>${data.filter((m) => m.kind === k).length}</sup></button>`).join('');
    $('#slist').innerHTML = list.length ? list.map((m) => {
      const low = num(m.quantity) <= num(m.min_quantity);
      const pct = Math.max(3, Math.min(100, (num(m.quantity) / Math.max(num(m.min_quantity) * 3, num(m.quantity), 1)) * 100));
      return `<button class="mat ${low ? 'low' : ''}" data-m="${m.id}"><span class="tp"><span class="serif" style="font-size:19px">${esc(m.name)}</span><b class="${low ? 'gold' : ''}" style="font-size:13px;white-space:nowrap">${nf(m.quantity)} ${esc(m.unit)}</b></span>
        <span class="bar ${low ? 'low' : ''}"><i style="width:${pct}%"></i></span><span class="small muted">${low ? 'Мало · ' : ''}${esc(m.notes || (low ? `минимум ${nf(m.min_quantity)} ${m.unit}` : ''))}</span></button>`;
    }).join('') : `<div class="empty">Пока пусто${isOwner() ? ' — добавьте материал кнопкой ниже' : ''}</div>`;
  };
  v.innerHTML = `${header('CRM · Мастерская', 'Склад')}<div class="tabs" id="stabs"></div><div class="olist" id="slist" style="gap:8px"></div>
    ${isOwner() ? '<button class="btn silver fab" id="add-mat">+ Материал</button>' : ''}`;
  $('#stabs').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { ui.stockKind = b.dataset.k; draw(); } };
  $('#slist').onclick = async (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    const m = data.find((x) => x.id === b.dataset.m);
    const r = await dialog(m.name, `<p class="small muted">Сейчас: ${nf(m.quantity)} ${esc(m.unit)}</p><div class="fgrid">
      ${fld('Операция', selectOf('dir', { in: 'Приход (+)', out: 'Расход (−)' }, 'out'))}
      ${fld(`Количество, ${m.unit}`, '<input name="qty" type="number" step="0.01" min="0.01" required>')}
      ${fld('Причина', '<input name="reason" placeholder="Например: заказ №1042 или закупка">', 'wide')}</div>`, async (fd) => {
      const q = Number(fd.get('qty'));
      if (!(q > 0)) { toast('Укажите количество'); return false; }
      const { error: err } = await sb.from('material_movements').insert({ material_id: m.id, delta: fd.get('dir') === 'in' ? q : -q, reason: val(fd, 'reason'), created_by: me.id });
      if (err) throw err;
    }, { submit: 'Записать', danger: isOwner() ? 'Изменить карточку' : '' });
    if (r === 'danger') return editMaterial(m).then((x) => x && location.hash.startsWith('#/stock') && pageStock(v));
    if (r) { toast('Записано'); if (location.hash.startsWith('#/stock')) pageStock(v); }
  };
  $('#add-mat')?.addEventListener('click', () => editMaterial({ kind: ui.stockKind, unit: ui.stockKind === 'leather' ? 'м²' : 'шт', quantity: 0, min_quantity: 0 }).then((x) => x && pageStock(v)));
  draw();
}

function editMaterial(m) {
  return dialog(m.id ? 'Материал' : 'Новый материал', `<div class="fgrid">
    ${fld('Название', `<input name="name" value="${esc(m.name || '')}" required>`, 'wide')}
    ${fld('Тип', selectOf('kind', { leather: 'Кожа', hardware: 'Фурнитура' }, m.kind))}
    ${fld('Единица', `<input name="unit" value="${esc(m.unit || '')}" placeholder="м², шт, м">`)}
    ${m.id ? '' : fld('Остаток сейчас', '<input name="quantity" type="number" step="0.01" min="0" value="0">')}
    ${fld('Минимум (предупреждать ниже)', `<input name="min_quantity" type="number" step="0.01" min="0" value="${esc(m.min_quantity ?? 0)}">`)}
    ${fld('Заметка', `<input name="notes" value="${esc(m.notes || '')}" placeholder="Для каких изделий">`, 'wide')}</div>`, async (fd) => {
    const row = { name: val(fd, 'name'), kind: fd.get('kind'), unit: val(fd, 'unit') || 'шт', min_quantity: Number(fd.get('min_quantity')) || 0, notes: val(fd, 'notes') };
    if (!row.name) { toast('Укажите название'); return false; }
    const { error } = m.id
      ? await sb.from('materials').update(row).eq('id', m.id)
      : await sb.from('materials').insert({ ...row, quantity: Number(fd.get('quantity')) || 0 });
    if (error) throw error;
  });
}

/* =====================================================================
   Аналитика
   ===================================================================== */
async function pageStats(v) {
  const PERIODS = { week: ['Неделя', 7], month: ['Месяц', 30], quarter: ['Квартал', 91], year: ['Год', 365] };
  const days = PERIODS[ui.statsPeriod][1];
  const from = new Date(Date.now() - days * 86400000).toISOString();
  const [ords, pays] = await Promise.all([
    sb.from('orders').select('id,kind,status,total_eur,created_at,source,customers(source),order_items(product_id,qty,price_eur)').gte('created_at', from),
    sb.from('payments').select('amount_eur,paid_at').gte('paid_at', from),
  ]);
  if (ords.error) throw ords.error;
  const orders = (ords.data || []).filter((o) => o.status !== 'cancelled');
  const revenue = (pays.data || []).reduce((s, p) => s + num(p.amount_eur), 0);
  const priced = orders.filter((o) => num(o.total_eur) > 0);
  const avg = priced.length ? priced.reduce((s, o) => s + num(o.total_eur), 0) / priced.length : 0;
  const customShare = orders.length ? Math.round((orders.filter((o) => o.kind === 'custom').length / orders.length) * 100) : 0;

  const byCat = new Map();
  for (const o of orders) {
    for (const i of o.order_items || []) {
      const p = catalog.products.get(i.product_id);
      const name = p ? (catalog.cats.get(p.category)?.name_ru || 'Другое') : 'Другое';
      byCat.set(name, (byCat.get(name) || 0) + num(i.price_eur) * (i.qty || 1));
    }
    if (o.kind === 'custom' && num(o.total_eur)) byCat.set('Индивидуальные', (byCat.get('Индивидуальные') || 0) + num(o.total_eur));
  }
  const cats = [...byCat.entries()].filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxCat = cats[0]?.[1] || 1;
  const bySrc = new Map();
  for (const o of orders) { const s = o.customers?.source || o.source || 'other'; bySrc.set(s, (bySrc.get(s) || 0) + 1); }
  const srcs = [...bySrc.entries()].sort((a, b) => b[1] - a[1]);

  v.innerHTML = `${header('CRM · Мастерская', 'Аналитика')}
    <div class="tabs" id="ptabs">${Object.entries(PERIODS).map(([k, [l]]) => `<button class="tab ${ui.statsPeriod === k ? 'on' : ''}" data-p="${k}">${l}</button>`).join('')}</div>
    <div class="grid2 sec">
      <div class="kpi"><span class="l">Получено денег</span><span class="v">${eur(revenue)}</span><span class="s">по отмеченным оплатам</span></div>
      <div class="kpi"><span class="l">Заказы</span><span class="v">${orders.length}</span><span class="s">новые за период</span></div>
      <div class="kpi"><span class="l">Средний чек</span><span class="v">${avg ? eur(Math.round(avg)) : '—'}</span><span class="s">по заказам с ценой</span></div>
      <div class="kpi"><span class="l">Индивидуальные</span><span class="v">${customShare}%</span><span class="s">доля заказов</span></div>
    </div>
    <section class="sec"><h2 class="h">Сумма заказов по категориям</h2>
      ${cats.length ? cats.map(([n, x]) => `<div class="hbar"><div class="kv" style="font-size:13px"><span style="color:var(--text)">${esc(n)}</span><b>${eur(Math.round(x))}</b></div><span class="bar"><i style="width:${Math.max(3, (x / maxCat) * 100)}%"></i></span></div>`).join('') : '<div class="empty">Нет заказов с ценой за этот период</div>'}
    </section>
    <section class="sec"><h2 class="h">Откуда приходят клиенты</h2>
      ${srcs.length ? srcs.map(([s, n]) => `<div class="kv"><span>${esc(srcLabel(s))}</span><span>${n} ${plural(n, 'заказ', 'заказа', 'заказов')}</span></div>`).join('') : '<div class="empty">Нет данных</div>'}
    </section>`;
  $('#ptabs').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) { ui.statsPeriod = b.dataset.p; pageStats(v); } };
}

/* =====================================================================
   Настройки
   ===================================================================== */
async function pageSettings(v) {
  v.innerHTML = `<header class="top"><a class="back" href="#/today">${ICON.back}Назад</a></header>
    <h1 class="title" style="margin:0 0 16px">Настройки</h1>
    <form class="box" id="me-form"><h2 class="h">Профиль</h2>
      ${fld('Ваше имя', `<input name="full_name" value="${esc(me.full_name)}" maxlength="60">`)}
      <span class="small muted">Роль: ${isOwner() ? 'владелец — видит всё' : 'мастер — видит свои заказы, без денег и контактов'}</span>
      <div class="form-actions"><button class="btn">Сохранить</button><button type="button" class="btn danger" id="logout">Выйти</button></div></form>
    ${isOwner() ? `
    <section class="box"><h2 class="h">Команда</h2>
      ${team.map((t) => `<div class="kv" style="align-items:center"><span style="color:var(--text)">${esc(t.full_name || 'Без имени')}${t.id === me.id ? ' (вы)' : ''}</span>
        ${t.id === me.id ? '<span class="muted">владелец</span>' : `<select data-role="${t.id}" style="min-height:36px;background:var(--bg);color:var(--text);border:1px solid var(--line2);border-radius:4px;padding:0 10px">${opt('master', 'мастер', t.role)}${opt('owner', 'владелец', t.role)}</select>`}</div>`).join('')}
      <span class="small muted">Новый сотрудник: Supabase → Authentication → Users → «Add user» (email и пароль). Он появится здесь как мастер.</span></section>
    <section class="box"><h2 class="h">Telegram-бот</h2>
      <span class="small muted">${cfg.telegramReady ? `Бот @${esc(cfg.botUsername || '')} настроен. Нажмите кнопку один раз после настройки или смены адреса сайта.` : 'Добавьте TELEGRAM_BOT_TOKEN и TELEGRAM_OWNER_CHAT_ID в настройки Netlify (см. README).'}</span>
      <div class="form-actions"><button class="btn goldb" id="tg-setup">Подключить бота к сайту</button></div></section>` : ''}`;
  $('#me-form').onsubmit = async (e) => {
    e.preventDefault();
    const full_name = e.target.full_name.value.trim();
    const { error } = await sb.from('profiles').update({ full_name }).eq('id', me.id);
    if (error) return fail(error);
    me.full_name = full_name;
    const t = team.find((x) => x.id === me.id); if (t) t.full_name = full_name;
    toast('Сохранено');
  };
  $('#logout').onclick = async () => { await sb.auth.signOut(); location.hash = ''; location.reload(); };
  $$('[data-role]').forEach((s) => s.addEventListener('change', async () => {
    const { error } = await sb.from('profiles').update({ role: s.value }).eq('id', s.dataset.role);
    if (error) return fail(error);
    toast('Роль изменена');
    await loadTeam();
  }));
  $('#tg-setup')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try {
      const r = await api('/api/telegram-setup');
      toast(`Готово: бот @${r.bot || ''} подключён${r.ownerChatSet ? '' : '. Не забудьте TELEGRAM_OWNER_CHAT_ID'}`);
    } catch (err) { fail(err); } finally { e.target.disabled = false; }
  });
}

/* =====================================================================
   Вход
   ===================================================================== */
function pageLogin(mode = 'login') {
  $('#tabbar').hidden = true;
  const v = view();
  if (mode === 'recovery') {
    v.innerHTML = `<form class="login" id="pw-form"><img src="/assets/mark.png" alt=""><h1>Новый пароль</h1>
      ${fld('Пароль (не короче 8 символов)', '<input name="pw" type="password" minlength="8" required autocomplete="new-password">')}
      <button class="btn silver block">Сохранить</button></form>`;
    $('#pw-form').onsubmit = async (e) => {
      e.preventDefault();
      const { error } = await sb.auth.updateUser({ password: e.target.pw.value });
      if (error) return fail(error);
      toast('Пароль обновлён');
      location.hash = '#/today';
      start();
    };
    return;
  }
  v.innerHTML = `<form class="login" id="login-form"><img src="/assets/mark.png" alt=""><div><span class="eyebrow">Nemesis</span><h1>Вход в CRM</h1></div>
    ${fld('Email', '<input name="email" type="email" required autocomplete="username">')}
    ${fld('Пароль', '<input name="pw" type="password" required autocomplete="current-password">')}
    <button class="btn silver block">Войти</button>
    <button type="button" class="edit-link" id="forgot" style="align-self:flex-start">Забыли пароль?</button></form>`;
  $('#login-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('button.silver', e.target);
    btn.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: e.target.email.value.trim(), password: e.target.pw.value });
    btn.disabled = false;
    if (error) return toast(/invalid/i.test(error.message) ? 'Неверный email или пароль' : error.message);
    start();
  };
  $('#forgot').onclick = async () => {
    const email = $('#login-form').email.value.trim();
    if (!email) return toast('Сначала введите email');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/crm/` });
    toast(error ? error.message : 'Письмо со ссылкой отправлено');
  };
}

/* =====================================================================
   Запуск
   ===================================================================== */
async function loadTeam() {
  const { data } = await sb.from('profiles').select('id,full_name,role').order('full_name');
  team = data || [];
}

let realtime = null;
async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return pageLogin();
  const { data: profile, error } = await sb.from('profiles').select('id,full_name,role').eq('id', session.user.id).maybeSingle();
  if (error || !profile) {
    view().innerHTML = `<div class="login"><h1>Нет доступа</h1><p class="muted">Ваш аккаунт не добавлен в команду CRM. Обратитесь к владельцу.</p><button class="btn" id="out">Выйти</button></div>`;
    $('#out').onclick = async () => { await sb.auth.signOut(); location.reload(); };
    return;
  }
  me = profile;
  await Promise.all([loadTeam(), loadCatalog()]);
  if (isOwner() && !realtime) {
    realtime = sb.channel('orders-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p) => {
        toast(`Новая заявка №${p.new.number}: ${p.new.title}`);
        const r = location.hash.replace(/^#\/?/, '').split('/')[0] || 'today';
        if (['today', 'orders'].includes(r)) router();
      })
      .subscribe();
  }
  if (!location.hash || location.hash === '#/' || location.hash === '#') location.hash = '#/today';
  else router();
}

async function boot() {
  try {
    cfg = await fetch('/api/config', { cache: 'no-store' }).then((r) => r.json());
  } catch (e) { cfg = {}; }
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    view().innerHTML = `<div class="login"><img src="/assets/mark.png" alt=""><h1>CRM ещё не настроена</h1>
      <p class="muted">Добавьте SUPABASE_URL и SUPABASE_ANON_KEY в настройки сайта на Netlify (Site configuration → Environment variables) и перезапустите деплой. Подробности — в README.</p></div>`;
    return;
  }
  sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') pageLogin('recovery');
    if (event === 'SIGNED_OUT') { me = null; }
  });
  window.addEventListener('hashchange', () => { router(); window.scrollTo(0, 0); });
  if (/type=recovery/.test(location.hash)) return; // onAuthStateChange покажет форму нового пароля
  start();
}

boot();
