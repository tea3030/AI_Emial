import OpenAI from "openai";
import type { RankedArticle } from "./types.js";

function requiredEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export function getOpenAIClient() {
  return new OpenAI({ apiKey: requiredEnv("OPENAI_API_KEY") });
}

export function getOpenAIModel() {
  return process.env.OPENAI_MODEL || "chatgpt-4o";
}

export async function translateAndSummarizeKorean(article: RankedArticle) {
  const client = getOpenAIClient();
  const model = getOpenAIModel();

  const payload = {
    title: article.title,
    source: article.source.name,
    url: article.link,
    publishedAtKstISO: article.publishedAtKstISO,
    // keep input small & cheap
    snippet: (article.textForScoring || "").slice(0, 2500)
  };

  const res = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "너는 기술/AI 뉴스를 한국어로 번역/요약하는 편집자다. " +
          "반드시 JSON만 출력한다. koTitle(문장형 자연스러운 한국어 제목), koSummary(한국어 2~3줄, 줄바꿈 포함 가능)만 포함한다. " +
          "과장/마케팅 문체 금지, 기술 맥락 유지, 고유명사 필요 시 원어 병기."
      },
      {
        role: "user",
        content:
          "아래 기사 정보를 기반으로 제목을 번역하고 2~3줄로 요약해줘.\n\n" +
          JSON.stringify(payload)
      }
    ]
  });

  const content = res.choices?.[0]?.message?.content ?? "";
  try {
    const json = JSON.parse(content) as { koTitle?: string; koSummary?: string };
    const koTitle = String(json.koTitle ?? "").trim();
    const koSummary = String(json.koSummary ?? "").trim();
    if (!koTitle || !koSummary) throw new Error("Invalid JSON fields");
    return { koTitle, koSummary };
  } catch (e) {
    // fallback: minimal, avoid failing whole digest
    const fallbackTitle = article.title;
    const fallbackSummary = "요약 생성에 실패했습니다. 원문 링크를 확인해주세요.";
    console.error("OpenAI parse failed:", e, { content });
    return { koTitle: fallbackTitle, koSummary: fallbackSummary };
  }
}


