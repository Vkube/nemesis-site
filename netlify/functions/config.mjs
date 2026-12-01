// GET /api/config — публичные настройки для CRM (адрес Supabase и публичный ключ).
// Публичный (anon) ключ не секретный: доступ к данным всё равно ограничен правилами базы.
import { cfg, json } from '../lib/common.mjs';

export const config = { path: '/api/config' };

export default async () =>
  json({
    supabaseUrl: cfg.supabaseUrl,
    supabaseAnonKey: cfg.anonKey,
    botUsername: cfg.botUsername || null,
    telegramReady: Boolean(cfg.botToken && cfg.ownerChatId),
  });
