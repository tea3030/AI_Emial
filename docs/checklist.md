# AI Tech Daily RSS Digest 개발 체크리스트

## 프로젝트 설정

- [ ] 프로젝트 초기화 (package.json, tsconfig.json 등)
- [ ] 필수 의존성 설치 (RSS 파서, OpenAI SDK, 이메일 발송, 날짜/시간 처리)
- [ ] 환경 변수 설정 (.env.example: OpenAI API Key, 이메일 설정, Cron 시크릿 키)

## 핵심 기능 구현

- [ ] RSS 피드 수집 함수 (4개 피드: VentureBeat, MIT Tech Review, Towards AI, AI News)
- [ ] 시간 필터링 (전날 00:00~23:59 KST, published > updated 우선순위)
- [ ] 중복 제거 (URL 기반, 제목 유사도 기반)
- [ ] 중요도 스코어링 및 Top 10 선정 (출처 신뢰도, 기술 임팩트, 파급력 등 고려)
- [ ] 번역 및 요약 (OpenAI chatgpt-4o, 한국어 2~3줄 요약)
- [ ] 이메일 발송 (제목: [AI·Tech Daily] YYYY.MM.DD (KST) Top 10, 본문: 번호/제목/요약/링크/출처)

## Vercel 배포 및 자동화

- [ ] Vercel Cron Job 설정 (매일 09:00 KST 실행, 시크릿 키 검증)
- [ ] Vercel 배포 및 환경 변수 설정
- [ ] 실제 발송 테스트

## 기본 예외 처리

- [ ] RSS 파싱 실패 시 해당 소스만 제외하고 계속 진행
- [ ] 번역 API 실패 시 성공한 기사만 발송
- [ ] 기사 수 부족 시 가능한 범위 내에서 발송
- [ ] 기본 에러 로깅

## 테스트

- [ ] 전체 파이프라인 통합 테스트 (RSS 수집 → 필터링 → 중복 제거 → 스코어링 → 번역 → 발송)

