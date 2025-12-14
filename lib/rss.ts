import Parser from "rss-parser";
import type { CandidateArticle, RawRssItem, RssSource } from "./types.js";
import { normalizeUrl, normalizeWhitespace } from "./text.js";
import { parseToKstDateTime } from "./time.js";

const parser: Parser<unknown, RawRssItem> = new Parser({
  timeout: 20_000,
  headers: {
    "user-agent": "ai-tech-daily-rss-digest/0.1 (+vercel)"
  }
});

function pickBestDateKst(item: RawRssItem) {
  // priority: published > updated
  const published = parseToKstDateTime(item.isoDate ?? item.pubDate ?? (item as any).published ?? (item as any).publishedAt);
  if (published) return published;
  const updated = parseToKstDateTime((item as any).updated ?? (item as any).updatedAt ?? (item as any).lastBuildDate);
  return updated;
}

function pickTextForScoring(item: RawRssItem) {
  const parts = [
    item.title ?? "",
    item.contentSnippet ?? "",
    item.content ?? "",
    (item as any)["content:encoded"] ?? ""
  ];
  return normalizeWhitespace(parts.filter(Boolean).join(" "));
}

export async function fetchSourceCandidates(source: RssSource): Promise<CandidateArticle[]> {
  const feed = await parser.parseURL(source.feedUrl);

  const out: CandidateArticle[] = [];
  for (const item of feed.items ?? []) {
    const title = normalizeWhitespace(String(item.title ?? "")).trim();
    const linkRaw = String(item.link ?? item.guid ?? "").trim();
    if (!title || !linkRaw) continue;

    const link = normalizeUrl(linkRaw);
    const dt = pickBestDateKst(item);
    if (!dt) continue;

    out.push({
      source,
      title,
      link,
      publishedAtKstISO: dt.toISO() ?? dt.toString(),
      textForScoring: pickTextForScoring(item),
      raw: item
    });
  }

  return out;
}


