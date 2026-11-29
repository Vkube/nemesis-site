// POST /api/telegram — сюда Telegram присылает сообщения боту.
// • Клиент нажал «Start» по ссылке после заказа → запоминаем его чат, чтобы сообщать о статусе.
// • Команда /id → бот отвечает номером чата (нужно один раз, чтобы узнать TELEGRAM_OWNER_CHAT_ID).
import { cfg, json, db, enc, sendMessage, escHtml, handle } from '../lib/common.mjs';

export const config = { path: '/api/telegram' };

const T = {
  ru: {
    linked: (n) => `Спасибо! Ваш заказ №${n} принят. Здесь будем сообщать, как продвигается работа.`,
    hello: 'Здравствуйте! Это бот мастерской Nemesis. Через него приходят новости о ваших заказах.',
    unknown: 'Не нашли такой заказ. Если ссылка старая — просто напишите нам.',
  },
  sr: {
    linked: (n) => `Hvala! Vaša porudžbina br. ${n} je primljena. Ovde ćemo vas obaveštavati o napretku.`,
    hello: 'Zdravo! Ovo je bot radionice Nemesis. Preko njega stižu vesti o vašim porudžbinama.',
    unknown: 'Nismo pronašli tu porudžbinu. Ako je link star — samo nam pišite.',
  },
};

export default handle(async (req) => {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  if (!cfg.webhookSecret || req.headers.get('x-telegram-bot-api-secret-token') !== cfg.webhookSecret) {
    return json({ ok: false }, 401);
  }

  const update = await req.json().catch(() => ({}));
  const msg = update.message;
  if (!msg?.text || !msg.chat) return json({ ok: true });

  const chatId = msg.chat.id;
  const text = msg.text.trim();
  const userLang = /^(sr|hr|bs)/i.test(msg.from?.language_code || '') ? 'sr' : 'ru';

  if (text === '/id') {
    await sendMessage(chatId, `ID этого чата: <code>${chatId}</code>`);
    return json({ ok: true });
  }

  const start = text.match(/^\/start(?:\s+([a-f0-9]{8,64}))?$/i);
  if (start) {
    const token = start[1];
    if (!token) {
      await sendMessage(chatId, T[userLang].hello);
      return json({ ok: true });
    }
    const [order] = await db(`orders?public_token=eq.${enc(token)}&select=id,number,customer_id,customers(lang)`);
    if (!order?.customer_id) {
      await sendMessage(chatId, T[userLang].unknown);
      return json({ ok: true });
    }
    const lang = order.customers?.lang || userLang;
    const handleName = msg.from?.username || null;
    const patch = { telegram_chat_id: chatId };
    if (handleName) patch.telegram = handleName;
    await db(`customers?id=eq.${order.customer_id}`, { method: 'PATCH', body: patch });
    await db('order_events', {
      method: 'POST',
      body: { order_id: order.id, kind: 'message', text: 'Клиент подключил Telegram-уведомления' },
    });
    await sendMessage(chatId, T[lang].linked(order.number));
    return json({ ok: true });
  }

  // Любое другое сообщение клиента пересылаем владельцу, чтобы оно не потерялось
  if (cfg.ownerChatId && String(chatId) !== String(cfg.ownerChatId)) {
    const who = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ');
    const at = msg.from?.username ? ` (@${escHtml(msg.from.username)})` : '';
    await sendMessage(cfg.ownerChatId, `💬 Сообщение боту от ${escHtml(who)}${at}:\n${escHtml(text.slice(0, 1500))}`);
  }
  return json({ ok: true });
});
