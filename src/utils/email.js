import nodemailer from 'nodemailer';
import config from '../config/index.js';
import logger from './logger.js';

let transporter = null;

/**
 * Nodemailer transport setup:
 * 1. Production → Gmail/custom SMTP (SMTP_USER + SMTP_PASS set)
 * 2. Development → Ethereal test inbox (auto-created, no config needed)
 */
const createTransporter = async () => {
  if (transporter) return transporter;

  const { host, port, user, pass, secure } = config.email;

  // Real SMTP (Gmail, Outlook, custom mail server)
  if (user && pass && user !== 'your-email@gmail.com') {
    transporter = nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port: port || 587,
      secure: secure || false,
      auth: { user, pass },
    });
    logger.info(`Nodemailer: SMTP transport ready (${host})`);
    return transporter;
  }

  // Development: Ethereal fake SMTP — emails actually send, preview in console
  if (config.env === 'development') {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
    logger.info('Nodemailer: Ethereal test transport ready (dev mode)');
    logger.info(`Ethereal user: ${testAccount.user}`);
    return transporter;
  }

  logger.warn('Nodemailer: No email credentials configured');
  return null;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const transport = await createTransporter();

  const mailOptions = {
    from: config.email.from,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
  };

  if (!transport) {
    logger.info(`[EMAIL SKIPPED] To: ${to} | Subject: ${subject}`);
    return { messageId: null, previewUrl: null };
  }

  const info = await transport.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info);

  if (previewUrl) {
    logger.info(`📧 Email sent → Preview: ${previewUrl}`);
  } else {
    logger.info(`📧 Email sent to ${to} | MessageId: ${info.messageId}`);
  }

  return { messageId: info.messageId, previewUrl };
};

export const sendVerificationEmail = async ({ to, name, token }) => {
  const verifyLink = `${config.clientUrl}/verify-email?token=${token}`;
  return sendEmail({
    to,
    subject: 'Verify your POS System account',
    html: verificationEmailTemplate(name, verifyLink),
  });
};

export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const resetLink = `${config.clientUrl}/reset-password?token=${token}`;
  return sendEmail({
    to,
    subject: 'Reset your password — POS System',
    html: resetPasswordEmailTemplate(name, resetLink),
  });
};

export const verificationEmailTemplate = (name, link) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F9FAFB;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
    <tr>
      <td style="background:#E67E22;padding:32px 40px">
        <h1 style="margin:0;color:#fff;font-size:22px">POS System Uganda</h1>
        <p style="margin:8px 0 0;color:#FDE8CF;font-size:14px">Enterprise POS & ERP</p>
      </td>
    </tr>
    <tr>
      <td style="padding:40px">
        <h2 style="margin:0 0 16px;color:#111827;font-size:20px">Verify your email</h2>
        <p style="margin:0 0 8px;color:#374151;font-size:15px">Hello <strong>${name}</strong>,</p>
        <p style="margin:0 0 24px;color:#6B7280;font-size:15px;line-height:1.6">
          Thank you for registering. Please click the button below to verify your email address and activate your account.
        </p>
        <a href="${link}" style="display:inline-block;background:#E67E22;color:#fff;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
          Verify Email Address
        </a>
        <p style="margin:24px 0 0;color:#9CA3AF;font-size:13px">
          This link expires in <strong>24 hours</strong>. If you didn't create an account, ignore this email.
        </p>
        <hr style="margin:32px 0;border:none;border-top:1px solid #E5E7EB">
        <p style="margin:0;color:#9CA3AF;font-size:12px;word-break:break-all">
          Or copy this link: ${link}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const resetPasswordEmailTemplate = (name, link) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F9FAFB;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
    <tr>
      <td style="background:#E67E22;padding:32px 40px">
        <h1 style="margin:0;color:#fff;font-size:22px">POS System Uganda</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:40px">
        <h2 style="margin:0 0 16px;color:#111827;font-size:20px">Reset your password</h2>
        <p style="margin:0 0 8px;color:#374151;font-size:15px">Hello <strong>${name}</strong>,</p>
        <p style="margin:0 0 24px;color:#6B7280;font-size:15px;line-height:1.6">
          We received a request to reset your password. Click below to set a new one.
        </p>
        <a href="${link}" style="display:inline-block;background:#E67E22;color:#fff;padding:14px 32px;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px">
          Reset Password
        </a>
        <p style="margin:24px 0 0;color:#9CA3AF;font-size:13px">
          This link expires in <strong>30 minutes</strong>.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
