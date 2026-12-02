// ============================================================================
// RYMEC ReClaim-iT: Real Email Notification Dispatcher (Gmail SMTP + Fallback)
// ============================================================================

const { sendEmailNotification } = require('../services/emailService');

async function sendEmail({ to, subject, body, itemTitle, metadata = {} }) {
  if (!to) return { success: false, error: 'No recipient email address provided' };

  const cleanSubject = (subject || 'Portal Notification').replace(/^\[RYMEC ReClaim-iT\]\s*/i, '');
  const metaRows = Object.entries(metadata)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>${k}</strong></td><td style="padding:6px 10px;color:#F8FAFC;font-size:12px;border-bottom:1px solid #1E293B;">${String(v)}</td></tr>`
    )
    .join('');

  const html = `
    <div style="margin:0;padding:24px 12px;background-color:#030712;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#0B132B;border:1px solid #1E293B;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(180deg,#15213D 0%,#0B132B 100%);padding:24px;text-align:center;border-bottom:2px solid #2563EB;">
            <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#F59E0B;">RYMEC Ballari · Campus Lost &amp; Found</p>
            <h1 style="margin:0;color:#FFFFFF;font-size:18px;font-weight:800;">RYMEC ReClaim-iT Notification</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;background-color:#0F172A;color:#E2E8F0;font-size:14px;line-height:1.65;">
            <h2 style="margin:0 0 12px;font-size:16px;color:#38BDF8;">${cleanSubject}</h2>
            ${itemTitle ? `<p style="margin:0 0 12px;color:#F8FAFC;"><strong>Item:</strong> ${itemTitle}</p>` : ''}
            <p style="margin:0 0 18px;color:#CBD5E1;white-space:pre-line;">${body}</p>
            ${metaRows ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:#0B132B;border:1px solid #1E293B;border-radius:10px;margin-bottom:16px;">${metaRows}</table>` : ''}
            <p style="margin:18px 0 0;font-size:12px;color:#64748B;">This is an automated alert from the RYMEC ReClaim-iT Institutional Portal.</p>
          </td>
        </tr>
      </table>
    </div>
  `;

  return await sendEmailNotification({
    to,
    subject: cleanSubject,
    plainText: body,
    html,
    eventType: metadata.eventType || 'notification',
  });
}

module.exports = { sendEmail };
