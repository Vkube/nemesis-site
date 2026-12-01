// POST /api/order — приём заказа из корзины или заявки на индивидуальный заказ.
// Проверяет данные и спам, берёт цены из каталога на сервере (а не из браузера),
// сохраняет клиента, заказ, позиции и фото в Supabase и присылает уведомление в Telegram.
import {
  cfg, json, db, enc, uploadFile, sendMessage, escHtml, sha256, handle, HttpError, deliveryLabel,
} from '../lib/common.mjs';
import productsData from '../../data/products.json' with { type: 'json' };

export const config = { path: '/api/order' };

const LIMIT_WINDOW_MIN = 10;   // окно для ограничения частоты
const LIMIT_MAX = 5;           // не больше 5 заявок с одного адреса за окно
const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const DELIVERY = ['pickup', 'post_express', 'd_express', 'aks', 'other'];

const SEP = '\u0000';
const str = (v, max) => String(v ?? '').trim().slice(0, max);

function validate(b) {
  const errors = [];
  const out = {
    type: b.type === 'custom' ? 'custom' : 'catalog',
    lang: b.lang === 'sr' ? 'sr' : 'ru',
    name: str(b.name, 100),
    phone: str(b.phone, 40),
    email: str(b.email, 120).toLowerCase(),
    instagram: str(b.instagram, 60).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, ''),
    telegram: str(b.telegram, 60).replace(/^@/, '').replace(/^https?:\/\/t\.me\//, ''),
    comment: str(b.comment, 2000),
    delivery_method: DELIVERY.includes(b.delivery_method) ? b.delivery_method : 'pickup',
    address: str(b.address, 300),
  };
  if (out.name.length < 2) errors.push('name');
  if (!out.phone && !out.telegram && !out.instagram && !out.email) errors.push('contact');
  if (out.phone && out.phone.replace(/\D/g, '').length < 6) errors.push('phone');
  if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) errors.push('email');
  if (b.consent !== true) errors.push('consent');
  if (out.delivery_method !== 'pickup' && out.address.length < 5) errors.push('address');

  if (out.type === 'catalog') {
    const items = Array.isArray(b.items) ? b.items.slice(0, 20) : [];
    out.items = items
      .map((i) => ({ id: str(i?.id, 80), qty: Math.min(10, Math.max(1, parseInt(i?.qty, 10) || 1)), variant: str(i?.variant, 120) }))
      .filter((i) => /^[a-z0-9-]+$/.test(i.id));
    if (!out.items.length) errors.push('items');
  } else {
    const c = b.custom || {};
    out.custom = {
      description: str(c.description, 3000),
      base_product: str(c.base_product, 80),
      leather: str(c.leather, 120),
      hardware: str(c.hardware, 120),
      engraving: str(c.engraving, 60),
      due: str(c.due, 10),
      budget: str(c.budget, 60),
    };
    if (out.custom.description.length < 5) errors.push('description');
    if (out.custom.due && !/^\d{4}-\d{2}-\d{2}$/.test(out.custom.due)) out.custom.due = '';
  }

  const photos = Array.isArray(b.photos) ? b.photos : [];
  if (photos.length > MAX_PHOTOS) errors.push('photos');
  out.photos = [];
  for (const p of photos.slice(0, MAX_PHOTOS)) {
    const ext = PHOTO_TYPES[p?.type];
    if (!ext || typeof p.data !== 'string') { errors.push('photos'); break; }
    const bytes = Buffer.from(p.data, 'base64');
    if (!bytes.length || bytes.length > MAX_PHOTO_BYTES) { errors.push('photos'); break; }
    out.photos.push({ bytes, type: p.type, ext });
  }
  return { data: out, errors: [...new Set(errors)] };
}

async function rateLimit(req, context) {
  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'unknown';
  const ipHash = await sha256(`${ip}|${cfg.serviceKey.slice(-16)}`);
  const since = new Date(Date.now() - LIMIT_WINDOW_MIN * 60000).toISOString();
  const hits = await db(`rate_hits?select=id&ip_hash=eq.${ipHash}&created_at=gte.${enc(since)}`);
  if (hits.length >= LIMIT_MAX) throw new HttpError(429, 'Слишком много заявок подряд. Попробуйте через несколько минут.');
  await db('rate_hits', { method: 'POST', body: { ip_hash: ipHash } });
}

// Каталог берём из файла, который лежит в репозитории рядом с сайтом: он попадает в функцию при сборке.
// После каждого изменения каталога в /admin Netlify пересобирает сайт, так что цены всегда актуальны.
// (Запрос каталога по HTTP не подходит: предпросмотры Netlify могут быть закрыты паролем.)
function loadCatalog() {
  return new Map((productsData.items || []).map((p) => [p.id, p]));
}

async function findOrCreateCustomer(d) {
  const tries = [];
  const digits = d.phone.replace(/\D/g, '');
  if (digits) tries.push(`phone_digits=eq.${enc(digits)}`);
  if (d.telegram) tries.push(`telegram=ilike.${enc(d.telegram)}`);
  if (d.instagram) tries.push(`instagram=ilike.${enc(d.instagram)}`);
  if (d.email) tries.push(`email=ilike.${enc(d.email)}`);

  let customer = null;
  for (const q of tries) {
    const [found] = await db(`customers?select=*&${q}&order=created_at.asc&limit=1`);
    if (found) { customer = found; break; }
  }

  const fields = {
    name: d.name, phone: d.phone || null, email: d.email || null,
    instagram: d.instagram || null, telegram: d.telegram || null, lang: d.lang,
    consent_at: new Date().toISOString(),
  };
  if (customer) {
    // Дополняем пустые поля, но не затираем то, что владелец уже поправил в CRM
    const patch = { lang: d.lang, consent_at: fields.consent_at };
    for (const k of ['phone', 'email', 'instagram', 'telegram']) if (!customer[k] && fields[k]) patch[k] = fields[k];
    await db(`customers?id=eq.${customer.id}`, { method: 'PATCH', body: patch });
    return customer;
  }
  const source = d.instagram && !d.telegram ? 'instagram' : 'site';
  const [created] = await db('customers', { method: 'POST', body: { ...fields, source }, prefer: 'return=representation' });
  return created;
}

export default handle(async (req, context) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Только POST' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Неверный формат' }, 400); }

  // Ловушка для ботов: настоящий посетитель это поле не видит и не заполняет
  if (body.website) return json({ ok: true, number: null });

  const { data: d, errors } = validate(body);
  if (errors.length) return json({ ok: false, error: 'Проверьте поля формы', fields: errors }, 422);

  await rateLimit(req, context);

  // ---- Позиции и суммы (цены — только из каталога на сервере) ----
  let items = [];
  let title = '';
  let totalEur = 0, totalRsd = 0, priceOnRequest = false;
  if (d.type === 'catalog') {
    const catalog = loadCatalog();
    for (const i of d.items) {
      const p = catalog.get(i.id);
      if (!p || p.hidden) continue;
      if (p.availability === 'sold_out') throw new HttpError(422, `«${p.name_ru}» уже продано`);
      const eur = Number(p.price) || null;
      const rsd = Number(p.price_rsd) || null;
      if (!eur) priceOnRequest = true;
      totalEur += (eur || 0) * i.qty;
      totalRsd += (rsd || 0) * i.qty;
      items.push({
        product_id: p.id, name: p.name_ru,
        variant: i.variant || null, qty: i.qty, price_eur: eur, price_rsd: rsd,
        availability: p.availability,
      });
    }
    if (!items.length) throw new HttpError(422, 'Корзина пуста или товары больше не продаются');
    title = items[0].name + (items.length > 1 ? ` + ещё ${items.length - 1}` : '');
  } else {
    title = 'Индивидуальный: ' + (d.custom.base_product || d.custom.description.split(/[.,\n]/)[0]).slice(0, 60);
  }

  const customer = await findOrCreateCustomer(d);
  const isCustom = d.type === 'custom';
  const madeToOrder = items.some((i) => i.availability === 'made_to_order');

  const details = isCustom
    ? { ...d.custom, contact_lang: d.lang }
    : { price_on_request: priceOnRequest || undefined, made_to_order: madeToOrder || undefined };

  const [order] = await db('orders', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      kind: d.type,
      customer_id: customer.id,
      title,
      details,
      client_comment: d.comment || null,
      due_date: isCustom && d.custom.due ? d.custom.due : null,
      source: 'site',
      delivery_method: d.delivery_method,
      delivery_address: d.delivery_method === 'pickup' ? null : d.address,
      total_eur: isCustom || !totalEur ? null : totalEur,
      total_rsd: isCustom || !totalRsd ? null : totalRsd,
      prepayment_required: isCustom,
    },
  });

  if (items.length) {
    await db('order_items', {
      method: 'POST',
      body: items.map(({ availability, ...i }) => ({ ...i, order_id: order.id })),
    });
  }

  // ---- Фото-референсы ----
  let savedPhotos = 0;
  for (const [n, p] of d.photos.entries()) {
    const path = `${order.id}/ref-${n + 1}-${crypto.randomUUID().slice(0, 8)}.${p.ext}`;
    try {
      await uploadFile('order-photos', path, p.bytes, p.type);
      await db('order_photos', { method: 'POST', body: { order_id: order.id, path, kind: 'reference' } });
      savedPhotos++;
    } catch (e) {
      console.error('photo upload failed', e);
    }
  }

  // ---- Уведомление владельцу в Telegram ----
  if (cfg.ownerChatId) {
    const origin = new URL(req.url).origin;
    const lines = [
      `🆕 <b>Заявка №${order.number}</b> — ${isCustom ? 'индивидуальный заказ' : 'из каталога'}`,
      `<b>${escHtml(title)}</b>`,
      ...items.map((i) => `• ${escHtml(i.name)}${i.variant ? ` (${escHtml(i.variant)})` : ''} × ${i.qty}${i.price_eur ? ` — ${i.price_eur * i.qty} €` : ' — цена по запросу'}`),
      isCustom ? escHtml(d.custom.description.slice(0, 400)) : '',
      isCustom && d.custom.budget ? `Бюджет: ${escHtml(d.custom.budget)}` : '',
      totalEur ? `Итого: <b>${totalEur} €</b>${totalRsd ? ` / ${totalRsd} дин.` : ''}` : '',
      SEP,
      `👤 ${escHtml(d.name)} (${d.lang.toUpperCase()})`,
      d.phone ? `📞 ${escHtml(d.phone)}` : '',
      d.telegram ? `✈️ @${escHtml(d.telegram)}` : '',
      d.instagram ? `📷 instagram.com/${escHtml(d.instagram)}` : '',
      d.email ? `✉️ ${escHtml(d.email)}` : '',
      `🚚 ${deliveryLabel(d.delivery_method)}${d.address ? `: ${escHtml(d.address)}` : ''}`,
      d.comment ? `💬 ${escHtml(d.comment)}` : '',
      savedPhotos ? `🖼 Фото: ${savedPhotos}` : '',
      SEP,
      `Открыть в CRM: ${origin}/crm/#/order/${order.id}`,
    ].filter(Boolean).map((l) => (l === SEP ? '' : l));
    await sendMessage(cfg.ownerChatId, lines.join('\n'));
  }

  return json({
    ok: true,
    number: order.number,
    telegram_link: cfg.botUsername ? `https://t.me/${cfg.botUsername}?start=${order.public_token}` : null,
  });
});
