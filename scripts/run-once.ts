import { buildDigest } from "../lib/pipeline.js";
import { renderDigestEmail } from "../lib/template.js";
import { sendEmail } from "../lib/email.js";

// This script expects env vars to be present in your shell.
// (Workspace policy may block committing dot-env files.)

async function main() {
  const digest = await buildDigest();
  const subject = `[AI·Tech Daily] ${digest.dateLabel} (KST) Top 10`;
  const html = renderDigestEmail({ dateLabel: `${digest.dateLabel}`, items: digest.items });
  await sendEmail({ subject, html });
  console.log("Sent:", subject, digest.counts);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


