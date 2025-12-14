import type { DigestItem } from "./types.js";

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderDigestEmail(params: { dateLabel: string; items: DigestItem[] }) {
  const { dateLabel, items } = params;
  const rows = items
    .map((it, idx) => {
      const n = idx + 1;
      const summary = escapeHtml(it.koSummary).replace(/\n/g, "<br/>");
      return `
        <div style="padding:16px 0;border-bottom:1px solid #eee;">
          <div style="font-size:12px;color:#666;margin-bottom:6px;">${n}. ${escapeHtml(it.source.name)}</div>
          <div style="font-size:16px;font-weight:700;line-height:1.4;margin:0 0 8px 0;">${escapeHtml(it.koTitle)}</div>
          <div style="font-size:14px;line-height:1.6;color:#222;margin:0 0 10px 0;">${summary}</div>
          <a href="${escapeHtml(it.link)}" style="font-size:13px;color:#2563eb;text-decoration:none;">원문 보기</a>
        </div>
      `.trim();
    })
    .join("\n");

  return `
  <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Apple SD Gothic Neo,Noto Sans KR,sans-serif;max-width:720px;margin:0 auto;padding:24px;">
    <div style="margin-bottom:16px;">
      <div style="font-size:22px;font-weight:800;">AI·Tech Daily Top 10</div>
      <div style="font-size:13px;color:#666;margin-top:4px;">${escapeHtml(dateLabel)} (KST) — 중요도 기준 큐레이션</div>
    </div>
    <div>${rows || `<div style="padding:12px;color:#666;">선정된 기사가 없습니다.</div>`}</div>
    <div style="margin-top:18px;font-size:12px;color:#888;">
      자동 생성 메일입니다. 오류/누락이 있을 수 있습니다.
    </div>
  </div>
  `.trim();
}


