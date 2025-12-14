# AI Tech Daily RSS Digest (MVP)

RSS 기반 AI/기술 뉴스를 **전날(00:00~23:59 KST)** 범위로 수집 → 중복 제거 → 중요도 기반 Top 10 선정 → OpenAI로 번역/요약 → **매일 09:00(KST)** 이메일 발송.

## 실행(로컬)

1) 의존성 설치

```bash
npm i
```

2) 환경 변수 준비  
워크스페이스 정책상 `.env.example` 커밋이 막혀 있어 `env.example`을 제공합니다. 이를 참고해 로컬에서는 `.env.local`(또는 PowerShell 환경변수)로 설정하세요.  
주의: `.env`, `.env.*`는 `.gitignore`로 커밋에서 제외됩니다.

필수 env:
- `OPENAI_API_KEY`
- `CRON_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`
- `MAIL_FROM`, `MAIL_TO`

3) 한 번 실행(즉시 발송)

```bash
npm run dev:once
```

## 배포(Vercel)

- Cron: `vercel.json`의 스케줄은 UTC 기준이며 `0 0 * * *` = **매일 09:00 KST** 입니다.
- 엔드포인트: `GET/POST /api/cron`
  - 시크릿 전달: 헤더 `x-cron-secret: <CRON_SECRET>` 또는 쿼리 `?secret=<CRON_SECRET>`


