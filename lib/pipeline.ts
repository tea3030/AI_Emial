import type { DigestItem } from "./types.js";
import { SOURCES } from "./sources.js";
import { fetchSourceCandidates } from "./rss.js";
import { dedupeCandidates, filterByKstRange } from "./filter.js";
import { rankCandidates, selectTopWithDiversity } from "./score.js";
import { translateAndSummarizeKorean } from "./openai.js";
import { getKstYesterdayRange } from "./time.js";

export async function buildDigest() {
  const { start, end, dateLabel } = getKstYesterdayRange();

  const all = [];
  for (const source of SOURCES) {
    try {
      const items = await fetchSourceCandidates(source);
      all.push(...items);
    } catch (e) {
      console.error("RSS fetch failed:", source.id, e);
    }
  }

  const filtered = filterByKstRange(all, start, end);
  const deduped = dedupeCandidates(filtered);

  const ranked = rankCandidates(deduped);
  const top = selectTopWithDiversity(ranked, 10);

  const digestItems: DigestItem[] = [];
  for (const a of top) {
    try {
      const { koTitle, koSummary } = await translateAndSummarizeKorean(a);
      digestItems.push({ ...a, koTitle, koSummary });
    } catch (e) {
      console.error("OpenAI failed for article:", a.link, e);
      digestItems.push({
        ...a,
        koTitle: a.title,
        koSummary: "요약 생성에 실패했습니다. 원문 링크를 확인해주세요."
      });
    }
  }

  return {
    dateLabel,
    window: { startKstISO: start.toISO(), endKstISO: end.toISO() },
    counts: {
      fetched: all.length,
      filtered: filtered.length,
      deduped: deduped.length,
      selected: top.length,
      summarized: digestItems.length
    },
    items: digestItems
  };
}


