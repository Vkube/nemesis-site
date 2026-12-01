// Общие помощники для Netlify Functions: доступ к Supabase (REST и Storage), Telegram, ответы.
// Никаких npm-зависимостей — только встроенный fetch, чтобы сайт по-прежнему деплоился без сборки.

const env = (k) => (globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? '').trim();

export const cfg = {
  get supabaseUrl() { return env('SUPABASE_URL').replace(/\/$/, ''); },
  get serviceKey() { return env('SUPABASE_SERVICE_ROLE_KEY'); },
  get anonKey() { return env('SUPABASE_ANON_KEY'); },
  get botToken() { return env('TELEGRAM_BOT_TOKEN'); },
  get botUsername() { return env('TELEGRAM_BOT_USERNAME').replace(/^@/, ''); },
  get ownerChatId() { return env('TELEGRAM_OWNER_CHAT_ID'); },
  get webhookSecret() { return env('TELEGRAM_WEBHOOK_SECRET'); },
};

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- Supabase REST (PostgREST) с сервисным ключом ----------
export async function db(path, { method = 'GET', body, prefer, token } = {}) {
  if (!cfg.supabaseUrl || !cfg.serviceKey) throw new HttpError(500, 'Сервер не настроен: нет SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  const headers = { apikey: cfg.serviceKey, 'content-type': 'application/json', ...bearer(token) };
  if (prefer) headers.prefer = prefer;
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error('Supabase error', method, path, res.status, text);
    throw new HttpError(502, 'Ошибка базы данных');
  }
  return text ? JSON.parse(text) : null;
}

export const enc = encodeURIComponent;

// Старые ключи Supabase (anon / service_role) — это JWT, их передают и в Authorization.
// Новые ключи (sb_publishable_… / sb_secret_…) передаются только в заголовке apikey.
function bearer(token) {
  if (token) return { authorization: `Bearer ${token}` };
  return cfg.serviceKey.split('.').length === 3 ? { authorization: `Bearer ${cfg.serviceKey}` } : {};
}

// ---------- Supabase Storage ----------
export async function uploadFile(bucket, path, bytes, contentType) {
  const res = await fetch(`${cfg.supabaseUrl}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: cfg.serviceKey, ...bearer(), 'content-type': contentType, 'x-upsert': 'false' },
    body: bytes,
  });
  if (!res.ok) {
    console.error('Storage error', res.status, await res.text());
    throw new HttpError(502, 'Не удалось сохранить фото');
  }
}

// ---------- Пользователь CRM по его токену ----------
export async function staffFromRequest(req) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Нужен вход');
  const res = await fetch(`${cfg.supabaseUrl}/auth/v1/user`, {
    headers: { apikey: cfg.anonKey || cfg.serviceKey, authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new HttpError(401, 'Сессия истекла — войдите заново');
  const user = await res.json();
  const [profile] = await db(`profiles?id=eq.${enc(user.id)}&select=id,role,full_name`);
  if (!profile) throw new HttpError(403, 'Нет доступа к CRM');
  return profile;
}

// ---------- Telegram ----------
export async function tg(method, payload) {
  if (!cfg.botToken) return { ok: false, description: 'TELEGRAM_BOT_TOKEN не задан' };
  try {
    const res = await fetch(`https://api.telegram.org/bot${cfg.botToken}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.ok) console.error('Telegram error', method, data);
    return data;
  } catch (e) {
    console.error('Telegram request failed', e);
    return { ok: false, description: String(e) };
  }
}

export const sendMessage = (chatId, text) =>
  tg('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });

export const escHtml = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function handle(fn) {
  return async (req, context) => {
    try {
      return await fn(req, context);
    } catch (e) {
      if (e instanceof HttpError) return json({ ok: false, error: e.message }, e.status);
      console.error(e);
      return json({ ok: false, error: 'Внутренняя ошибка сервера' }, 500);
    }
  };
}

// ---------- Тексты уведомлений клиенту ----------
const DELIVERY = {
  ru: { pickup: 'самовывоз в Белграде', post_express: 'Post Express', d_express: 'D Express', aks: 'AKS', other: 'доставка' },
  sr: { pickup: 'preuzimanje u Beogradu', post_express: 'Post Express', d_express: 'D Express', aks: 'AKS', other: 'dostava' },
};
export const deliveryLabel = (m, lang = 'ru') => (DELIVERY[lang] || DELIVERY.ru)[m] || '';

export function statusMessage(status, order, lang = 'ru') {
  const n = order.number;
  const t = escHtml(order.title);
  const track = order.tracking_number ? escHtml(order.tracking_number) : '';
  const M = {
    ru: {
      discussion: `Заказ №${n} «${t}»: мастер изучает детали и скоро свяжется с вами.`,
      prepaid: `Заказ №${n} «${t}»: предоплату получили, спасибо! Ставим в работу.`,
      production: `Заказ №${n} «${t}» в работе — мастер начал изготовление.`,
      ready: order.delivery_method === 'pickup'
        ? `Заказ №${n} «${t}» готов! Можно забрать в Белграде — напишите, когда удобно.`
        : `Заказ №${n} «${t}» готов! Скоро отправим.`,
      shipped: `Заказ №${n} «${t}» отправлен${track ? `. Трек-номер: <b>${track}</b>` : ''}.`,
      received: `Спасибо, что выбрали Nemesis! Будем рады отзыву о заказе №${n}.`,
      cancelled: `Заказ №${n} «${t}» отменён. Если это ошибка — просто ответьте на это сообщение.`,
    },
    sr: {
      discussion: `Porudžbina br. ${n} „${t}”: majstor proučava detalje i uskoro će vam se javiti.`,
      prepaid: `Porudžbina br. ${n} „${t}”: avans je primljen, hvala! Počinjemo izradu.`,
      production: `Porudžbina br. ${n} „${t}” je u izradi.`,
      ready: order.delivery_method === 'pickup'
        ? `Porudžbina br. ${n} „${t}” je gotova! Možete je preuzeti u Beogradu — javite kada vam odgovara.`
        : `Porudžbina br. ${n} „${t}” je gotova! Uskoro je šaljemo.`,
      shipped: `Porudžbina br. ${n} „${t}” je poslata${track ? `. Broj za praćenje: <b>${track}</b>` : ''}.`,
      received: `Hvala što ste izabrali Nemesis! Biće nam drago da čujemo utiske o porudžbini br. ${n}.`,
      cancelled: `Porudžbina br. ${n} „${t}” je otkazana. Ako je u pitanju greška — samo odgovorite na ovu poruku.`,
    },
  };
  return (M[lang] || M.ru)[status] || null;
}
