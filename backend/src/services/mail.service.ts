import nodemailer from "nodemailer";
import { env } from "../config/env.js";

type MailTransporter = ReturnType<typeof nodemailer.createTransport>;

let transporter: MailTransporter | null = null;

// A local test inbox (for example Mailpit) runs on your own computer, without a
// password and without encryption. This is allowed ONLY in development and ONLY
// for your own computer. In production, a login and a secure connection are
// always required.
function isLocalTestInbox(): boolean {
  const host = (env.SMTP_HOST ?? "").toLowerCase();
  return (
    env.NODE_ENV === "development" && (host === "127.0.0.1" || host === "localhost")
  );
}

// True when the settings needed to send an email are present in the .env file.
export function isMailConfigured(): boolean {
  if (!env.SMTP_HOST || !env.MAIL_FROM) {
    return false;
  }
  // A local test inbox needs no login. Any other server needs a username and password.
  return isLocalTestInbox() || Boolean(env.SMTP_USER && env.SMTP_PASSWORD);
}

function getTransporter(): MailTransporter {
  if (!transporter) {
    const port = Number(env.SMTP_PORT) || 465;

    transporter = isLocalTestInbox()
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port,
          secure: false,
          ignoreTLS: true,
          connectionTimeout: 5_000,
          greetingTimeout: 5_000,
          socketTimeout: 10_000,
        })
      : nodemailer.createTransport({
          host: env.SMTP_HOST,
          port,
          // Port 465 is encrypted from the start. Other ports upgrade to encryption.
          secure: port === 465,
          requireTLS: port !== 465,
          auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 20_000,
        });
  }
  return transporter;
}

// Sends a plain-text email. Throws if the email service refuses it.
export async function sendTextMail(to: string, subject: string, text: string): Promise<void> {
  await getTransporter().sendMail({ from: env.MAIL_FROM, to, subject, text });
}