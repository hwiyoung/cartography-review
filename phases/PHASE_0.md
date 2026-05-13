# PHASE_0.md — 기초 인프라

## 0. Phase 0 개요

**목적**: 운영 시스템의 골격 구축. PROJECT_BRIEF 7·8절의 Phase 0 정의를 구현.

**사전 조건**: 5개 문서 (PROJECT_BRIEF, CLAUDE, TECH_STACK_REFERENCE, DEV_PLAN, DEV_LOG) 작성 완료. 와이어프레임 (`reference/siqms-deploy/`) 프로젝트 하위에 배치.

**종료 기준**: JavaScript 환경 동작 + Tailwind 권역 토큰 + ESLint·Prettier + HashRouter 4 라우트 + Context+9개 훅 + 와이어프레임 GeoJSON 복사 + 도엽 인접 인덱스 사전 생성 + 회차 비교용 더미 + verdict 오버라이드 더미.

**작업 단위**:
- 1. Phase 0a: JavaScript + Vite 골격
- 2. Phase 0b: Tailwind + 권역 8색 + cn()
- 3. Phase 0c: ESLint + Prettier
- 4. Phase 0d: HashRouter + 4개 라우트 골조
- 5. Phase 0e: Context + 9개 훅 + 도메인 모델 + 더미 + 인접 인덱스

**Phase 0 종합 검증** (0a~0e 통과 + 결합):
- [ ] `npm run dev` 4개 라우트 전환
- [ ] 각 라우트에서 useProjects/useSheet/useNotifications 데이터 반환
- [ ] 컴포넌트의 정적 import 직접 사용 0건 (grep)
- [ ] sheet-adjacency.json 사전 생성
- [ ] 더미에 회차 혼재 + verdict 오버라이드 + 회차 비교용 케이스 모두 존재
- [ ] TypeScript 파일 0건

---

## 1. Phase 0a — JavaScript + Vite 골격

**핵심**: 빈 골격만. TypeScript 절대 금지. Tailwind/router/Context는 다음 단계.

**프롬프트**:
```
수치도화 품질검증 지원 시스템 Phase 0a 시작합니다.

먼저 5개 문서 (PROJECT_BRIEF, CLAUDE, TECH_STACK_REFERENCE, DEV_LOG, phases/PHASE_0.md)를 읽어주세요.
다 읽으면 시스템 정체성과 Phase 0a 작업을 한 단락으로 요약. 특히:
- 보조 도구이며 검수자 1명 단일 사용자
- JavaScript (.jsx). TypeScript 절대 금지
- Phase 0a는 빈 골격만

# 작업
1. npm create vite@latest cartography-review -- --template react → npm install
2. vite.config.js에 @/ alias = src/ 매핑
3. jsconfig.json: paths "@/*": ["src/*"]
4. package.json: name "cartography-review", scripts dev/build/preview
5. .gitignore (node_modules, dist, .env, .DS_Store)
6. README.md (프로젝트명, 실행 방법, 5개 문서 위치)
7. App.jsx placeholder:
   <div className="p-8"><h1>수치도화 품질검증 지원 시스템 (Phase 0a)</h1></div>
8. npm run dev 실행 확인

# 금지
- TypeScript (.ts/.tsx 절대 금지)
- Tailwind/ESLint/Prettier/router/Context (다음 단계)
- 와이어프레임 코드 옮기기
- src/components/, src/hooks/ 등 디렉토리 생성

# 검증 (완료 후 보고)
- npm run dev placeholder 표시
- npm run build 에러 없음
- vite.config.js의 @/ alias 매핑
- jsconfig.json paths
- package.json name "cartography-review"
- @/ alias 작동 (간단 테스트)
- src/에 main.jsx, App.jsx만
- TypeScript 파일 0건 (find 확인)

vite.config.js, jsconfig.json, package.json 전체 내용도 함께 보여주세요.
```

---

## 2. Phase 0b — Tailwind + 권역 8색 + cn()

**핵심**: PROJECT_BRIEF 1.4절 권역 8색을 `tailwind.config.js` + `src/lib/colors.js`에 단일 진실 원천. cn() 유틸 (TECH_STACK_REFERENCE 2.2절).

**사전 조건**: Phase 0a 완료.

**프롬프트**:
```
Phase 0a 완료, Phase 0b 진행합니다.

먼저 PROJECT_BRIEF.md 1.4절 (권역 8색)과 TECH_STACK_REFERENCE.md 2절 (cn 패턴)을 다시 읽어주세요.

# 작업
1. npm install -D tailwindcss postcss autoprefixer
2. npm install clsx tailwind-merge
3. npx tailwindcss init -p
4. tailwind.config.js:
   - content: ["./index.html", "./src/**/*.{js,jsx}"]
   - theme.extend.fontFamily.sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif']
   - theme.extend.colors.region.r1 ~ r8: PROJECT_BRIEF 1.4절 hex (8색)
5. src/styles.css:
   @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css');
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
6. main.jsx에서 기존 css 제거 + './styles.css' import
7. src/lib/cn.js (TECH_STACK_REFERENCE 2.2절 그대로):
   import clsx from 'clsx';
   import { twMerge } from 'tailwind-merge';
   export const cn = (...inputs) => twMerge(clsx(inputs));
8. src/lib/colors.js — 6개 export. REGIONS 각 항목 8개 필드 (id, name, color, tw, badgeBg, badgeText, badgeBorder):
   REGIONS:
     R1 수도권남부 #0284c7 sky-600 (badgeBg: bg-sky-50, badgeText: text-sky-600, badgeBorder: border-sky-100)
     R2 수도권북부 #4f46e5 indigo-600
     R3 강원 #0e7490 cyan-700
     R4 충청 #0d9488 teal-600
     R5 전라서부 #4d7c0f lime-700
     R6 전라동부 #a16207 yellow-700
     R7 경북 #e11d48 rose-600
     R8 경남 #db2777 pink-600
   CLASS_MAP: new(누락 #dc2626), demolished(초과 #16a34a), updated(묘사 #2563eb), unchanged(이상없음 #94a3b8), rejected(재분류 #b45309)
   VERDICT: 통과 #16a34a/#ecfdf5/emerald, 재검토 대상 #c2410c/#fff7ed/amber
   ROUND_STATUS: 진행중 #a16207/amber, 완료 #16a34a/emerald, 분석 처리 오류 #dc2626/red
   INSP_TYPE: 최초 납품 #2563eb/#eff6ff/blue, 재납품 #475569/#f1f5f9/slate
   PASS_THRESHOLD = 5
9. App.jsx에 권역 8색 도트 데모 + cn() 사용 예시 1개

# 금지
- ESLint/Prettier (Phase 0c)
- 라우터 (Phase 0d)
- 컴포넌트 추상화 (Phase 1)
- DESIGN_SYSTEM 모든 토큰을 tailwind.config에 정의 (region만 추가)
- localStorage

# 검증
- tailwind.config.js의 region 8색
- clsx, tailwind-merge 설치
- src/lib/cn.js, src/lib/colors.js 작성
- App.jsx Pretendard 폰트 적용 (한글이 시스템 sans-serif 아닌 Pretendard로)
- 8개 권역 도트 식별성 (sky/indigo, cyan/teal, lime/yellow, rose/pink 인접 톤 구분)
- cn() 사용 예시 작동
- Tailwind 기본 클래스 작동

권역 도트 시각 식별성이 가장 중요한 검증 포인트입니다.
```

---

## 3. Phase 0c — ESLint + Prettier

**핵심**: 코드 일관성 + inline style 자동 검증. Husky/git hooks 절대 금지.

**사전 조건**: Phase 0b 완료.

**프롬프트**:
```
Phase 0b 완료, Phase 0c 진행합니다.

# 작업
1. npm install -D eslint prettier eslint-config-prettier eslint-plugin-react eslint-plugin-react-hooks
2. .eslintrc.cjs:
   extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react-hooks/recommended', 'prettier']
   settings: { react: { version: 'detect' } }
   rules:
     react/react-in-jsx-scope: 'off'
     react/prop-types: 'off'
     react/jsx-no-target-blank: 'error'
     no-unused-vars: 'warn'
     react/jsx-no-literals: 'off'
3. .prettierrc.json:
   {"semi":true,"singleQuote":true,"trailingComma":"all","printWidth":100,"tabWidth":2,"arrowParens":"always"}
4. package.json scripts:
   "lint": "eslint src --ext .js,.jsx"
   "format": "prettier --write 'src/**/*.{js,jsx,css}'"
5. ESLint 동작 검증:
   - App.jsx에 일부러 위반 1줄 추가 (예: const unused = 1;)
   - npm run lint → 위반 잡힘
   - 위반 제거
   - npm run lint → 0건
6. npm run format 동작 확인

# 금지
- Husky/lint-staged/git hooks 절대
- 너무 엄격한 룰
- TypeScript 관련 ESLint 플러그인

# 검증
- npm run lint 0건
- npm run format 동작
- .eslintrc.cjs, .prettierrc.json 존재
- 일부러 만든 위반이 lint에 잡힘 + 제거 후 0건 확인 출력 보고

전체 파일 내용 + lint 출력 함께 보고.
```

---

## 4. Phase 0d — HashRouter + 4개 라우트 골조

**핵심**: PROJECT_BRIEF 2.1절 4개 라우트 빈 페이지. **HashRouter** (BrowserRouter 금지). 인증 가드는 Phase 9.

**사전 조건**: Phase 0c 완료.

**프롬프트**:
```
Phase 0c 완료, Phase 0d 진행합니다.

먼저 PROJECT_BRIEF.md 2.1절 (라우팅 + URL 쿼리 정책)을 다시 읽어주세요. 4개 라우트 + URL 쿼리 정책이 정의되어 있습니다.

# 작업
1. npm install react-router-dom

2. src/router.jsx — Routes/Route:
   - /login → LoginPage (단독)
   - AppLayout 안에 중첩: / → DashboardPage, /sheets/:sheetCode → SheetDetailPage, /settings → SettingsPage

3. src/pages/ 4개 빈 페이지:
   - DashboardPage.jsx: <h1>대시보드</h1>
   - SheetDetailPage.jsx: useParams() sheetCode → <h1>도엽 상세: {sheetCode}</h1>
   - SettingsPage.jsx: <h1>시스템 설정</h1>
   - LoginPage.jsx: <h1>로그인</h1>

4. src/layouts/AppLayout.jsx:
   - <Outlet /> + Header
   - bg-slate-50 min-h-screen

5. src/layouts/Header.jsx:
   - h-14 (PROJECT_BRIEF 1.2절)
   - 좌 로고 "품질검증" (font-bold text-sm text-slate-900)
   - 우 메뉴: 대시보드 / 설정 / 로그아웃 링크 (text-sm text-slate-600 hover:text-slate-900)
   - bg-white border-b border-slate-200 px-6 flex items-center justify-between

6. App.jsx:
   import { HashRouter } from 'react-router-dom';
   import { AppRouter } from './router';
   export default function App() {
     return <HashRouter><AppRouter /></HashRouter>;
   }

# URL 쿼리 정책 (구현은 Phase 2)
/?region=R1
/?region=R1&company=C1&round=2
/?region=R1&company=C1&round=2&sheet=36701066
/sheets/36701066?from=R1.C1.2

# 금지
- 페이지 안에 실제 컴포넌트 (Phase 2~)
- Context (Phase 0e)
- 인증 가드 (Phase 9)
- BrowserRouter — HashRouter만
- 사이드바·정보 패널·지도 (Phase 2)

# 주의
HashRouter URL이 #/sheets/abc 형태가 정상. /sheets/abc 형태면 BrowserRouter 잘못 쓴 것.

# 검증
- 4개 라우트 모두 전환 (URL #/... 형태)
- AppLayout이 /login 외 3개 페이지 감쌈
- Header h-14 + 색
- Header 메뉴로 라우트 전환
- SheetDetailPage useParams로 sheetCode 표시
- LoginPage 헤더 없음

각 파일 전체 내용 + 4개 URL 접속 결과 보고.
```

---

## 5. Phase 0e — Context + 9개 훅 + 도메인 모델 + 더미 + 인접 인덱스

**핵심** (Phase 0의 가장 무거운 작업, Phase 1~7의 기반):
- PROJECT_BRIEF 3절 도메인 스키마 구현
- TECH_STACK_REFERENCE 3.2절 시그니처로 9개 훅
- 정적 데이터 + setTimeout 시뮬레이션
- 더미 시나리오 3개 모두 표현
- 도엽 인접 인덱스는 빌드 단계 사전 생성 (런타임 계산 금지)
- **컴포넌트의 src/data/ 직접 import 절대 금지** (반드시 훅 통과)

**사전 조건**: Phase 0d 완료. 와이어프레임 폴더 (`reference/siqms-deploy/`) 프로젝트 하위에 배치 확인.

**프롬프트**:
```
Phase 0d 완료, Phase 0e 진행합니다. Phase 0의 가장 무거운 작업입니다.

먼저 다음을 다시 읽어주세요:
- PROJECT_BRIEF.md 3절 (도메인 스키마 전체)
- TECH_STACK_REFERENCE.md 3절 (데이터 접근 훅 패턴)
- CLAUDE.md 3.3절 (절대 규칙)

# 작업 — 6개 그룹, 11개 항목

## A. 데이터 정의 (1~6)
1. src/data/regions.js — REGIONS 메타. 색은 src/lib/colors.js에서 import (중복 금지)
2. src/data/companies.js — Company 더미. 권역별 2~3개. region_ids N:M
3. src/data/projects.js — 시나리오 3개 모두 표현 필수:
   - 시나리오 1 (정상): 1차 최초 납품 1개 (9 도엽, 통과 7 + 재검토 대상 2)
   - 시나리오 2 (회차 혼재): 같은 권역+업체 2차 batch (도엽 2개 2차 재납품 + 도엽 2개 1차 최초 납품)
   - 시나리오 3 (verdict 오버라이드): 자동 "재검토 대상" → reviewer_verdict "통과", reason 채워짐
   - 다른 권역에도 1~2개 회차 (다양성)
4. src/data/inspection-items.js:
   - 최소 3개 도엽에 검수 항목 5~10개씩
   - 회차 비교용 필수: 같은 도엽 코드의 1차+2차 검수 항목 모두 (1차 8, 2차 5)
   - 일부 reviewer_class 채움
   - 1개 is_user_added: true
   - 1개 is_deleted: true
5. src/data/inspection-history.js — 빈 배열 + 예시 1~2건
6. src/data/notifications.js — 시드 알림 2~3건 (round_complete, analysis_error)

## B. 시뮬레이션 유틸 (7)
7. src/lib/simulation.js:
   - simulateAnalysis(sheetNos, regionId) — deterministic
   - simulateRerun(deliveryId, prevResults)

## C. 커스텀 훅 (8)
8. src/hooks/에 9개 훅 (TECH_STACK_REFERENCE 3.2절 시그니처):

| 파일 | 책임 |
|---|---|
| useProjects.js | projects + addDelivery + rerunDelivery + updateSheetVerdict + confirmSheet |
| useSheet.js | 단일 도엽 메타 |
| useInspectionItems.js | items + dirty + update + add + remove + save |
| useSheetHistory.js | 같은 도엽 모든 회차 |
| useNotifications.js | notifications + unreadCount + markAsRead |
| useRecentSheets.js | recent + add (in-memory) |
| useSheetSearch.js | search + results |
| useAuth.js | placeholder. 항상 isAuthenticated: true (Phase 9에서 본격) |
| useAdjacentSheets.js | sheet-adjacency.json lookup |

모든 훅: 정적 데이터 + setTimeout 시뮬레이션. 인터페이스 비동기 (Promise).

useProjects 시그니처:
return { projects, loading, error, refresh, addDelivery, rerunDelivery, updateSheetVerdict, confirmSheet }

## D. 도엽 인접 인덱스 (9)
9. scripts/build-adjacency.js + package.json "build:adjacency":
   - npm install -D rbush
   - 모든 도엽 GeoJSON bbox → RBush
   - N/S/E/W 인접 lookup
   - public/data/sheet-adjacency.json 생성. 형식:
     { "36701066": { "N": "36701056", "S": "36701076", "E": "36701067", "W": "36701065" } }

## E. 와이어프레임 데이터 복사 (10)
10. ./reference/siqms-deploy/public/data/ → public/data/:
    regions.geojson, sheets/*.geojson (8개), existing/, new/, inspect/
    좌표계 EPSG:4326 그대로

## F. 검증 (11)
11. App.jsx 임시 검증:
    - useProjects() console.log
    - useNotifications() unreadCount 화면 표시
    - 8개 권역 도트 유지

# 금지
- 컴포넌트 (Phase 1~)
- API 호출 (Phase 10)
- 페이지에서 GeoJSON 직접 fetch (Phase 2)
- localStorage/sessionStorage
- TypeScript
- 자동 저장
- 컴포넌트가 src/data/ 직접 import (반드시 훅 통과)

# 핵심 결정 (위반 시 작업 무효)
- 도엽별 회차 누적: 같은 batch에 도엽마다 다른 round 가능
- verdict 오버라이드: reviewer_verdict 필드
- 회차 비교용 더미: 같은 도엽 코드의 1차+2차 검수 항목 모두
- 모든 데이터 접근은 훅 통과
- 도엽 인접 인덱스 빌드 단계 사전 생성

# 와이어프레임 위치
./reference/siqms-deploy/public/data/ (프로젝트 하위). 다른 위치면 알려주세요.

# 검증
- src/data/ 6개 파일
- src/hooks/ 9개 파일 + 시그니처 일치
- 더미 시나리오 3개 모두 표현
- public/data/ 와이어프레임 복사
- sheet-adjacency.json 생성 + npm run build:adjacency 동작
- App.jsx에서 useProjects/useNotifications 호출 결과
- grep 검증: App.jsx 외에서 import .* from '@/data/' 0건
- TypeScript 파일 0건

각 파일 트리 + 시나리오 케이스 + sheet-adjacency.json 샘플 + grep 결과 보고.
```

---

## 6. Phase 0 종료 신호

Phase 0a~0e 통과 + 종합 검증 (0절 6개 항목) 통과:

1. DEV_LOG.md 항목 추가 (날짜, 산출, 다음)
2. git tag (선택)
3. Phase 1 시작
