import { DateTime } from "luxon";
import type { CandidateArticle } from "./types.js";
import { jaccardSimilarity, normalizeTitle, normalizeUrl } from "./text.js";
import { parseToKstDateTime } from "./time.js";

export function filterByKstRange(candidates: CandidateArticle[], start: DateTime, end: DateTime) {
  return candidates.filter((c) => {
    const dt = parseToKstDateTime(c.publishedAtKstISO);
    if (!dt) return false;
    return dt >= start && dt <= end;
  });
}

export function dedupeCandidates(candidates: CandidateArticle[]) {
  const byUrl = new Set<string>();
  const kept: CandidateArticle[] = [];

  for (const c of candidates) {
    const key = normalizeUrl(c.link);
    if (byUrl.has(key)) continue;
    byUrl.add(key);
    kept.push(c);
  }

  // title similarity pass (minimal)
  const final: CandidateArticle[] = [];
  const seenTitles: string[] = [];

  for (const c of kept) {
    const nt = normalizeTitle(c.title);
    if (!nt) continue;

    let dup = false;
    for (const prev of seenTitles) {
      if (prev === nt) {
        dup = true;
        break;
      }
      const sim = jaccardSimilarity(prev, nt);
      if (sim >= 0.92) {
        dup = true;
        break;
      }
    }
    if (dup) continue;
    seenTitles.push(nt);
    final.push(c);
  }

  return final;
}


