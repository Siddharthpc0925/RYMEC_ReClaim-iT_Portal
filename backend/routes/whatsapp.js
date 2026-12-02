const express = require('express');
const router = express.Router();
const { db } = require('../lib/db');
const { authenticate } = require('../middleware/auth');
const { isTwilioConfigured, sendWhatsAppNotification } = require('../services/whatsappService');

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// GET /api/whatsapp/status
router.get('/status', (req, res) => {
  res.json({
    configured: isTwilioConfigured(),
    sandboxNumber: process.env.TWILIO_WHATSAPP_FROM || '+14155238886',
    webhookUrl: 'https://rymec-reclaim-it.vercel.app/api/whatsapp/webhook',
    commands: ['MY REPORTS', 'STATUS <USN>', 'HANDOVER', 'HELP'],
  });
});

// POST /api/whatsapp/test (Authenticated test ping to user's registered phone)
router.post('/test', authenticate, async (req, res) => {
  const targetPhone = req.body.phone || req.user.phone;
  if (!targetPhone) {
    return res.status(400).json({ error: 'Please save a WhatsApp phone number in Dashboard -> Settings first.' });
  }

  const result = await sendWhatsAppNotification({
    toPhone: targetPhone,
    message: `Namaskara ${req.user.name}! Your RYMEC ReClaim-iT WhatsApp Business Bot alerts are active for ${req.user.roll_no || req.user.email}.`,
  });

  res.json({
    message: result.whatsappSent
      ? 'Test WhatsApp notification sent!'
      : 'WhatsApp notification queued in simulated mode (configure TWILIO_ACCOUNT_SID & TWILIO_AUTH_TOKEN in Vercel).',
    result,
  });
});

// POST /api/whatsapp/webhook (Twilio WhatsApp Two-Way Business Bot Webhook)
router.post('/webhook', async (req, res) => {
  const incomingBody = String(req.body.Body || '').trim();
  const fromRaw = String(req.body.From || '').replace(/^whatsapp:/i, '').trim();
  const lower = incomingBody.toLowerCase();

  let reply =
    'Namaskara from *RYMEC ReClaim-iT Bot*!\n\nReply with:\n• *MY REPORTS* — View your Lost/Found/Resolved items & 6-char codes\n• *STATUS <USN>* — Check reports by Roll/USN\n• *HANDOVER* — How QR & 6-char codes work\n\nPortal: https://rymec-reclaim-it.vercel.app';

  try {
    await db.getAllItemsFromDatabase();
    const allUsers = typeof db.getAllDatabaseUsers === 'function' ? await db.getAllDatabaseUsers() : db.profiles;

    // Match user by phone (last 10 digits) or USN in message
    const digits = fromRaw.replace(/\D/g, '').slice(-10);
    let matchedUser = digits
      ? allUsers.find(u => u.phone && u.phone.replace(/\D/g, '').slice(-10) === digits)
      : null;

    if (lower.startsWith('status ')) {
      const usnQuery = incomingBody.slice(7).trim().toLowerCase();
      matchedUser = allUsers.find(
        u => (u.roll_no && u.roll_no.toLowerCase() === usnQuery) || (u.email && u.email.toLowerCase() === usnQuery)
      );
    }

    if (lower.includes('my report') || lower.startsWith('status') || lower.includes('alert') || lower.includes('resolved')) {
      if (!matchedUser) {
        reply =
          'We could not match your WhatsApp number to a registered RYMEC account yet.\n\n1. Save your phone number in *Dashboard -> Settings* on https://rymec-reclaim-it.vercel.app\n2. Or reply *STATUS <Your_USN>* (e.g. STATUS 3BR21CS045).';
      } else {
        const userItems = db.getPublicItems(matchedUser).filter(i => String(i.user_id) === String(matchedUser.id));
        if (userItems.length === 0) {
          reply = `Hi *${matchedUser.name}* (${matchedUser.roll_no}), you have 0 active Lost/Found reports right now.`;
        } else {
          const lines = userItems.slice(0, 5).map(
            i => `• *[${i.type}]* ${i.title}\n  Status: *${i.status}* | Code: \`${i.handover_code || 'N/A'}\``
          );
          reply = `*RYMEC ReClaim-iT Reports for ${matchedUser.name}:*\n\n${lines.join('\n\n')}\n\nVerify handover at: https://rymec-reclaim-it.vercel.app/handover`;
        }
      }
    } else if (lower.includes('handover') || lower.includes('qr')) {
      reply =
        '*RYMEC Handover Desk Protocol:*\nEach Lost/Found report & approved claim has a unique *6-character case-sensitive code* and QR pass on:\nhttps://rymec-reclaim-it.vercel.app/handover\n\nEnter or scan that exact code to mark the case *RETURNED* (Resolved).';
    }
  } catch (err) {
    console.warn('[WhatsApp Webhook Warning]:', err.message);
  }

  res.set('Content-Type', 'text/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(reply)}</Message></Response>`);
});

module.exports = router;
