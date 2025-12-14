import nodemailer from "nodemailer";

function requiredEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export function getMailer() {
  const host = requiredEnv("SMTP_HOST");
  const port = Number(requiredEnv("SMTP_PORT"));
  const secure = String(process.env.SMTP_SECURE ?? "false").toLowerCase() === "true";
  const user = requiredEnv("SMTP_USER");
  const pass = requiredEnv("SMTP_PASS");

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

export async function sendEmail(params: { subject: string; html: string }) {
  const transport = getMailer();
  const from = requiredEnv("MAIL_FROM");
  const to = requiredEnv("MAIL_TO");
  const info = await transport.sendMail({
    from,
    to,
    subject: params.subject,
    html: params.html
  });
  return info;
}


