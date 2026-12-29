# Multi AI Agent Orchestra

질문을 입력하면 네 실제 AI 역할이 병렬로 답하고, Maestro AI가 결과를 합성합니다.

1. `.env.example`을 `.env`로 복사한 뒤 `OPENAI_API_KEY`를 설정합니다.
2. `node server.mjs`
3. `http://localhost:3000`을 엽니다.

별도 패키지 설치는 필요 없습니다. API 키는 브라우저가 아니라 서버에서만 읽습니다. `OPENAI_MODEL` 환경변수로 모델을 바꿀 수 있습니다.
