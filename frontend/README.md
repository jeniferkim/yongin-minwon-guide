# frontend

Vite + React + TypeScript · ESLint · Node 22 (`.nvmrc`)
- 화면 1개: 민원사무와 접수일 입력 → 처리 안내 (보통 끝나는 날짜 · 대부분 끝나는 날짜 · 진행 상태 · 표본 수 · 데이터 기준일)

## 폴더
```
src/
  api/          API 호출 (정상 / 없는 민원 / 오류로 나눔)
  types/        API 응답 타입
  utils/        날짜 형식, 진행 상태 판정
  components/   안내 카드, 날짜 막대
```

## 실행
1. 백엔드를 먼저 켠다 ([backend/README.md](../backend/README.md)). API는 `http://localhost:8080`에서 돈다.
2. 이 폴더에서:
   ```bash
   nvm use        # .nvmrc에 적힌 Node 22로 전환
   npm install
   npm run dev    # http://localhost:5173
   ```

개발 중에는 Vite가 `/api`로 시작하는 요청을 Spring(8080)으로 넘겨준다(`vite.config.ts`의 `server.proxy`).
