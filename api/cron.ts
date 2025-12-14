import type { VercelRequest, VercelResponse } from "@vercel/node";
import { buildDigest } from "../lib/pipeline.js";
import { renderDigestEmail } from "../lib/template.js";
import { sendEmail } from "../lib/email.js";

function isAuthorized(req: VercelRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers["x-cron-secret"];
  const headerSecret = Array.isArray(header) ? header[0] : header;
  const querySecret = typeof req.query?.secret === "string" ? req.query.secret : undefined;
  return headerSecret === secret || querySecret === secret;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method Not Allowed" });
    return;
  }

  if (!isAuthorized(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }

  try {
    const digest = await buildDigest();
    const subject = `[AI·Tech Daily] ${digest.dateLabel} (KST) Top 10`;
    const html = renderDigestEmail({ dateLabel: `${digest.dateLabel}`, items: digest.items });

    await sendEmail({ subject, html });

    res.status(200).json({ ok: true, subject, ...digest });
  } catch (e: any) {
    console.error("Cron failed:", e);
    res.status(500).json({ ok: false, error: e?.message ?? "Internal Server Error" });
  }
}


