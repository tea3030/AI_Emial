import { DateTime } from "luxon";

export const KST_ZONE = "Asia/Seoul";

export function getKstYesterdayRange(now = DateTime.utc()) {
  const kstNow = now.setZone(KST_ZONE);
  const y = kstNow.minus({ days: 1 });
  const start = y.startOf("day");
  const end = y.endOf("day");
  return { start, end, dateLabel: start.toFormat("yyyy.MM.dd") };
}

export function parseToKstDateTime(input: string | undefined | null): DateTime | null {
  if (!input) return null;
  const s = String(input).trim();
  if (!s) return null;

  // Prefer ISO if it looks like ISO
  let dt =
    s.includes("T") ? DateTime.fromISO(s, { setZone: true }) : DateTime.fromRFC2822(s, { setZone: true });

  if (!dt.isValid) {
    // last resort: JS Date parsing
    const d = new Date(s);
    if (!Number.isFinite(d.getTime())) return null;
    dt = DateTime.fromJSDate(d, { zone: "utc" });
  }

  return dt.setZone(KST_ZONE);
}


