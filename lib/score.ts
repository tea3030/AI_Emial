import type { CandidateArticle, RankedArticle } from "./types.js";
import { normalizeTitle } from "./text.js";

const KEYWORDS: Array<{ re: RegExp; points: number; label: string }> = [
  { re: /\b(llm|large language model|foundation model)\b/i, points: 3, label: "LLM" },
  { re: /\b(agent|agents|agentic)\b/i, points: 3, label: "Agent" },
  { re: /\b(inference|latency|throughput|serving)\b/i, points: 2, label: "Inference" },
  { re: /\b(gpu|cuda|nvidia|h100|b100|blackwell)\b/i, points: 3, label: "GPU/Accel" },
  { re: /\b(regulation|policy|eu ai act|compliance|copyright)\b/i, points: 3, label: "Regulation" },
  { re: /\b(security|prompt injection|jailbreak|red team)\b/i, points: 2, label: "Security" },
  { re: /\b(open source|open-source)\b/i, points: 2, label: "Open Source" }
];

const SIGNALS: Array<{ re: RegExp; points: number; label: string }> = [
  { re: /\b(release|launch|introduce|announce)\b/i, points: 2, label: "Release" },
  { re: /\b(acquire|acquisition|merger)\b/i, points: 2, label: "M&A" },
  { re: /\b(benchmark|sota|state of the art)\b/i, points: 2, label: "Benchmark" },
  { re: /\b(funding|raises|series [a-z])\b/i, points: 1, label: "Funding" }
];

const TOPIC_KEYS: Array<{ re: RegExp; key: string }> = [
  { re: /\bopenai\b/i, key: "OpenAI" },
  { re: /\banthropic\b/i, key: "Anthropic" },
  { re: /\bgoogle\b|\bdeepmind\b/i, key: "Google/DeepMind" },
  { re: /\bmicrosoft\b/i, key: "Microsoft" },
  { re: /\bmeta\b/i, key: "Meta" },
  { re: /\bnvidia\b/i, key: "NVIDIA" },
  { re: /\bamazon\b|\baws\b/i, key: "Amazon/AWS" },
  { re: /\bapple\b/i, key: "Apple" }
];

export function rankCandidates(candidates: CandidateArticle[]): RankedArticle[] {
  return candidates.map((c) => {
    const reasons: string[] = [];
    let score = 0;

    score += c.source.weight;
    reasons.push(`source:${c.source.weight}`);

    const text = `${c.title} ${c.textForScoring}`.slice(0, 20_000);
    for (const k of KEYWORDS) {
      if (k.re.test(text)) {
        score += k.points;
        reasons.push(`kw:${k.label}+${k.points}`);
      }
    }
    for (const s of SIGNALS) {
      if (s.re.test(text)) {
        score += s.points;
        reasons.push(`sig:${s.label}+${s.points}`);
      }
    }

    let topicKey: string | undefined;
    for (const t of TOPIC_KEYS) {
      if (t.re.test(text)) {
        topicKey = t.key;
        break;
      }
    }

    // mild boost if title looks "news-y"
    const nt = normalizeTitle(c.title);
    if (/\b(report|exclusive|what we know)\b/i.test(nt)) {
      score += 1;
      reasons.push("style:report+1");
    }

    return { ...c, score, scoreReasons: reasons, topicKey };
  });
}

export function selectTopWithDiversity(ranked: RankedArticle[], topN = 10) {
  const sorted = [...ranked].sort((a, b) => b.score - a.score);
  const picked: RankedArticle[] = [];
  const topicCounts = new Map<string, number>();

  for (const a of sorted) {
    if (picked.length >= topN) break;
    const key = a.topicKey ?? "OTHER";
    const cnt = topicCounts.get(key) ?? 0;
    if (key !== "OTHER" && cnt >= 2) continue; // minimal diversity guard
    picked.push(a);
    topicCounts.set(key, cnt + 1);
  }

  // if we couldn't fill due to diversity guard, backfill from remaining
  if (picked.length < topN) {
    const pickedLinks = new Set(picked.map((p) => p.link));
    for (const a of sorted) {
      if (picked.length >= topN) break;
      if (pickedLinks.has(a.link)) continue;
      picked.push(a);
      pickedLinks.add(a.link);
    }
  }

  return picked.slice(0, topN);
}


