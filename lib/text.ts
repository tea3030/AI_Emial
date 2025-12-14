export function normalizeWhitespace(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

export function normalizeTitle(s: string) {
  return normalizeWhitespace(s)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[^a-z0-9가-힣\s\-:.,!?()]/gi, "");
}

export function tokenize(s: string) {
  const t = normalizeTitle(s);
  return t
    .split(/[\s/|]+/g)
    .map((x) => x.trim())
    .filter((x) => x.length >= 2);
}

export function jaccardSimilarity(a: string, b: string) {
  const A = new Set(tokenize(a));
  const B = new Set(tokenize(b));
  if (A.size === 0 && B.size === 0) return 1;
  if (A.size === 0 || B.size === 0) return 0;

  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function normalizeUrl(url: string) {
  try {
    const u = new URL(url);
    u.hash = "";
    // strip common tracking params
    const drop = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "ref", "fbclid"];
    for (const k of drop) u.searchParams.delete(k);
    return u.toString();
  } catch {
    return url.trim();
  }
}


