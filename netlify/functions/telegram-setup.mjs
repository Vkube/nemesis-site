// POST /api/telegram-setup — владелец нажимает кнопку в CRM (Настройки), и мы регистрируем
// адрес /api/telegram как webhook бота. Так не нужно ничего вводить в адресной строке вручную.
import { cfg, json, tg, staffFromRequest, handle, HttpError } from '../lib/common.mjs';

export const config = { path: '/api/telegram-setup' };

export default handle(async (req) => {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  const staff = await staffFromRequest(req);
  if (staff.role !== 'owner') throw new HttpError(403, 'Только для владельца');
  if (!cfg.botToken) throw new HttpError(400, 'Не задан TELEGRAM_BOT_TOKEN в настройках Netlify');
  if (!cfg.webhookSecret) throw new HttpError(400, 'Не задан TELEGRAM_WEBHOOK_SECRET в настройках Netlify');

  const url = new URL('/api/telegram', req.url).toString();
  const res = await tg('setWebhook', { url, secret_token: cfg.webhookSecret, allowed_updates: ['message'] });
  if (!res.ok) throw new HttpError(502, 'Telegram: ' + (res.description || 'ошибка'));
  const me = await tg('getMe', {});
  return json({ ok: true, url, bot: me.result?.username || null, ownerChatSet: Boolean(cfg.ownerChatId) });
});
