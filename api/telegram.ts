/**
 * Pulsereach — Vercel Serverless Webhook Endpoint: Telegram Bot Updates & Callback Query Dispatcher
 * Receives incoming Telegram inline button interactions and routes them to bot-service.ts.
 */

import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleTelegramCallback, handleTelegramMessage } from '../src/telegram/bot-service.js';
import { getProfile } from '../src/profile/profile-loader.js';

function isValidSecretToken(providedHeader: string | string[] | undefined, expectedSecret: string): boolean {
  const provided = Array.isArray(providedHeader) ? providedHeader[0] : providedHeader;
  if (!provided || !expectedSecret) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expectedSecret, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('[TelegramWebhook] TELEGRAM_WEBHOOK_SECRET is not configured.');
    return res.status(401).json({ error: 'Unauthorized: Webhook secret not configured.' });
  }

  if (!isValidSecretToken(req.headers['x-telegram-bot-api-secret-token'], webhookSecret)) {
    return res.status(401).json({ error: 'Unauthorized: Invalid webhook secret token.' });
  }

  await getProfile();

  let update = req.body;
  if (typeof update === 'string') {
    try {
      update = JSON.parse(update);
    } catch {}
  }

  if (!update || typeof update !== 'object') {
    return res.status(400).json({ error: 'Bad request: Expected JSON update payload.' });
  }

  const allowedChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  const incomingId = update.callback_query?.from?.id ?? update.message?.chat?.id;
  if (!allowedChatId || String(incomingId ?? '') !== allowedChatId) {
    return res.status(403).json({ error: 'Forbidden: Unauthorized Telegram chat or user.' });
  }

  try {
    // 1. Handle Inline Button Callback Queries
    if (update.callback_query) {
      console.log(`[TelegramWebhook] Received callback query "${update.callback_query.data}" from user ${update.callback_query.from?.id}`);
      await handleTelegramCallback(update.callback_query);
      return res.status(200).json({ ok: true, handled: 'callback_query' });
    }

    // 2. Handle Direct Messages or Slash Commands (/status, /help, /start)
    if (update.message) {
      const text = update.message.text || '';
      console.log(`[TelegramWebhook] Received direct message: "${text}" from chat ${update.message.chat?.id}`);
      await handleTelegramMessage(update.message);
      return res.status(200).json({ ok: true, handled: 'message' });
    }

    return res.status(200).json({ ok: true, handled: 'noop' });
  } catch (err: any) {
    console.error('[TelegramWebhook] Error processing update:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
