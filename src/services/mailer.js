import { env } from '../config/env.js';

/**
 * Password-reset delivery. No email provider is wired in by default.
 * Replace the body with nodemailer / Resend / SES to send real email.
 * In development the link is printed to the server console.
 */
export async function sendPasswordReset(email, link) {
  if (!env.isProd) {
    console.log(`[mailer] password reset for ${email}: ${link}`);
    return;
  }
  console.warn('[mailer] No email transport configured; reset email for a user was NOT sent.');
}
