// ============================================================================
// RYMEC ReClaim-iT: Twilio WhatsApp Business Sandbox Notification Service
// ============================================================================

function formatWhatsAppNumber(rawPhone) {
  if (!rawPhone) return null;
  let cleaned = String(rawPhone).trim().replace(/[^\d+]/g, '');
  if (!cleaned) return null;
  if (cleaned.startsWith('whatsapp:')) return cleaned;
  // Default to +91 for 10-digit Indian mobile numbers
  if (!cleaned.startsWith('+')) {
    if (cleaned.length === 10) {
      cleaned = `+91${cleaned}`;
    } else {
      cleaned = `+${cleaned}`;
    }
  }
  return `whatsapp:${cleaned}`;
}

function isTwilioConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
}

async function sendWhatsAppNotification({ toPhone, message }) {
  const to = formatWhatsAppNumber(toPhone);
  if (!to || !message) {
    return { success: false, skipped: true, reason: 'Missing recipient phone or message' };
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromRaw = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  const from = fromRaw.startsWith('whatsapp:') ? fromRaw : `whatsapp:${fromRaw}`;

  if (!accountSid || !authToken) {
    console.log(`💬 [WhatsApp Outbox (Twilio keys not set)] To: ${to} | Msg: ${message}`);
    return { success: true, mode: 'simulated', whatsappSent: false, to };
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const body = new URLSearchParams({
      From: from,
      To: to,
      Body: message,
    });

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      console.warn('⚠️ [Twilio WhatsApp Error]:', data.message || resp.statusText);
      return { success: false, mode: 'twilio', whatsappSent: false, error: data.message || resp.statusText };
    }

    console.log(`💬 [Twilio WhatsApp Sent] SID: ${data.sid} -> ${to}`);
    return { success: true, mode: 'twilio', whatsappSent: true, sid: data.sid, to };
  } catch (err) {
    console.warn('⚠️ [Twilio WhatsApp Exception]:', err.message);
    return { success: false, mode: 'twilio', whatsappSent: false, error: err.message };
  }
}

module.exports = {
  formatWhatsAppNumber,
  isTwilioConfigured,
  sendWhatsAppNotification,
};
