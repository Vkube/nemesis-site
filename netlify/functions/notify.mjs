// POST /api/notify — CRM просит сообщить клиенту о смене статуса заказа.
// Вызывается из CRM с токеном вошедшего пользователя. Мастер может уведомлять только по своим заказам.
import { json, db, enc, sendMessage, statusMessage, staffFromRequest, handle, HttpError } from '../lib/common.mjs';

export const config = { path: '/api/notify' };

export default handle(async (req) => {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  const staff = await staffFromRequest(req);
  const { order_id, status } = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/i.test(order_id || '')) throw new HttpError(400, 'Нет заказа');

  const [order] = await db(
    `orders?id=eq.${enc(order_id)}&select=id,number,title,status,master_id,delivery_method,tracking_number,customers(lang,telegram_chat_id)`,
  );
  if (!order) throw new HttpError(404, 'Заказ не найден');
  if (staff.role !== 'owner' && order.master_id !== staff.id) throw new HttpError(403, 'Это не ваш заказ');

  const chatId = order.customers?.telegram_chat_id;
  if (!chatId) return json({ ok: true, sent: false, reason: 'Клиент не подключил Telegram-бота' });

  const text = statusMessage(status || order.status, order, order.customers?.lang || 'ru');
  if (!text) return json({ ok: true, sent: false, reason: 'Для этого статуса сообщение не отправляется' });

  const res = await sendMessage(chatId, text);
  if (!res.ok) return json({ ok: true, sent: false, reason: 'Telegram не принял сообщение' });

  await db('order_events', {
    method: 'POST',
    body: { order_id: order.id, kind: 'message', text: 'Клиенту в Telegram: ' + text.replace(/<[^>]+>/g, ''), created_by: staff.id },
  });
  return json({ ok: true, sent: true });
});
