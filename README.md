# llm-chat-ui

Anthropic Claude API를 사용하는 간단한 대화형(채팅) 웹 UI입니다. API 키는 브라우저가 아니라 서버(서버리스 함수) 쪽에서만 사용되므로 안전하게 보관됩니다.

## 구조

- `index.html` — 정적 프론트엔드 (순수 HTML/CSS/JS, 빌드 과정 없음)
- `api/chat.js` — 서버리스 함수. 브라우저 요청을 받아 Anthropic API를 호출하고 결과만 돌려줍니다.
- `scripts/dev-server.js` — 로컬 개발용 간단 서버 (Vercel CLI 없이 `npm run dev`로 바로 실행). 루트가 아닌 `scripts/`에 둔 이유는 루트의 `server.js`를 Vercel이 "커스텀 Node 서버"로 오인해 정적 파일(`index.html`) 배포를 건너뛰는 문제가 있었기 때문입니다.

## 로컬에서 실행하기

1. 의존성 없이 바로 실행 가능합니다 (Node.js 18 이상 필요).
2. `.env.example`을 복사해 `.env` 파일을 만들고 API 키를 채웁니다.

   ```
   cp .env.example .env
   ```

3. [console.anthropic.com](https://console.anthropic.com)에서 API 키를 발급받아 `.env`의 `ANTHROPIC_API_KEY`에 넣습니다.
4. 서버 실행:

   ```
   npm run dev
   ```

5. 브라우저에서 `http://localhost:3000` 접속.

## Vercel에 배포하기 (무료)

1. 이 저장소를 GitHub에 올립니다.
2. [vercel.com](https://vercel.com)에서 GitHub 계정으로 로그인 후 이 저장소를 Import 합니다.
3. 별도 빌드 설정 없이 그대로 Deploy (Framework Preset: Other로 자동 인식됨).
4. 배포 후 프로젝트 설정 → **Environment Variables**에서 `ANTHROPIC_API_KEY`를 추가합니다. (필요 시 `ANTHROPIC_MODEL`도 추가 가능, 기본값은 `claude-sonnet-5`)
5. Redeploy 하면 완료. 발급된 URL로 누구나 접속해 대화할 수 있습니다.

## 주의사항

- `.env` 파일은 `.gitignore`에 포함되어 있어 GitHub에 올라가지 않습니다. API 키를 커밋하지 않도록 주의하세요.
- 현재는 대화 기록을 서버에 저장하지 않습니다 (새로고침하면 초기화됨).
- 요청마다 비용이 발생하므로, 배포한 URL을 공개적으로 공유할 경우 호출량에 유의하세요.
