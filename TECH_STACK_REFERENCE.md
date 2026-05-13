# TECH_STACK_REFERENCE.md — aerial-survey-manager 패턴 매핑 가이드

> 옵션 B 결정에 따라 차용한 aerial-survey-manager의 코드 패턴을 본 시스템에 어떻게 적용할지의 매핑 가이드.  
> 본 문서는 **패턴의 골격과 결정**만 다룬다. 완성형 코드 예시는 의도적으로 제공하지 않으며, Phase 진행 시 본 시스템 도메인에 맞춰 직접 작성한다.  
> 자세한 구현이 필요하면 인용된 aerial 파일을 직접 참조한다.

---

## 0. 사용법

**언제 참조하는가**: 새 컴포넌트·훅·서비스의 골격을 잡을 때, 패턴 결정에 막힐 때.

**충돌 우선순위**: PROJECT_BRIEF > DESIGN_SYSTEM > CLAUDE > **본 문서** > DEV_PLAN.

**다루는 7개 영역**:

| # | 영역 | aerial 파일 | 본 시스템 위치 |
|---|---|---|---|
| 1 | 언어 & 빌드 | `package.json`, `vite.config.js` | 동일 |
| 2 | 클래스 헬퍼 | (의존성만) | `src/lib/cn.js` |
| 3 | 데이터 접근 훅 | `src/hooks/useApi.js` | `src/hooks/use*.js` (도메인별 분리) |
| 4 | 인증 | `src/contexts/AuthContext.jsx` | `src/contexts/AuthContext.jsx` (단순화) |
| 5 | API 클라이언트 | `src/api/client.js` | `src/api/client.js` (Phase 10) |
| 6 | COG 정사영상 | `src/components/Dashboard/FootprintMap.jsx` | `src/components/SheetDetail/OrthoCogLayer.jsx` |
| 7 | UI 컴포넌트 | (인라인 패턴) | `src/components/Common/` (재사용 컴포넌트화) |

각 영역마다 **(a) aerial 패턴 핵심**, **(b) 본 시스템 적용 시 결정**, **(c) 차이점**으로 정리.

---

## 1. 언어 & 빌드 도구

### 1.1 aerial 패턴 핵심

- Vite 5.x + React 18.2 + **JavaScript** (.jsx)
- TypeScript 사용 안 함
- `@/` alias = `src/`
- `optimizeDeps.include`로 ESM 호환 안 되는 패키지(`proj4`, `georaster`, `georaster-layer-for-leaflet`) 사전 처리

### 1.2 본 시스템 적용

- 동일 적용
- `package.json` name: `cartography-review`
- `jsconfig.json`에 `@/*` → `src/*` paths 설정 (VS Code IntelliSense)

### 1.3 차이점

- aerial의 `proj4-fully-loaded` alias 불필요 (본 시스템은 `proj4` 직접 사용)

---

## 2. 클래스 헬퍼 — `cn()` 패턴

### 2.1 aerial 패턴 핵심

`clsx` + `tailwind-merge`를 의존성으로 가지지만 별도 유틸 파일이 없음. 컴포넌트마다 직접 사용.

### 2.2 본 시스템 적용

**`src/lib/cn.js` 단일 유틸 파일**을 만들어 모든 컴포넌트가 공통 사용. 인라인 사용 금지:

```javascript
// 골격
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...inputs) => twMerge(clsx(inputs));
```

**컴포넌트에서 사용 규칙**:
- 모든 className 조합은 `cn()` 통과
- 조건부 클래스는 `&&`만 (`?:` 삼항 연산자 가독성 떨어짐)
- 사용자 `className` prop은 항상 **마지막**에 (덮어쓰기 가능)

### 2.3 차이점

- aerial은 인라인. 본 시스템은 유틸 파일로 추상화 (PROJECT_BRIEF 6.4절 inline style 금지 정책 일관)

---

## 3. 데이터 접근 훅 — `useApi` 패턴

### 3.1 aerial 패턴 핵심

`src/hooks/useApi.js`의 `useProjects` 훅이 표준. 다른 모든 데이터 훅이 같은 패턴 따름:

- **3개 상태 일관**: `data` / `loading` / `error`
- fetch 로직을 `useCallback`으로 래핑
- mutation 함수 (create/update/delete)는 즉시 local state 갱신 (낙관적 업데이트)
- 마운트 시 자동 fetch (`useEffect(() => fetch, [])`)
- return 객체: 데이터 + 상태 + 액션 함수들

aerial은 단일 `useApi.js` 파일에 모든 훅 (`useProjects`, `useProject`, `useProcessingStatus`).

### 3.2 본 시스템 적용

aerial 패턴 골격은 그대로. 단, 본 시스템은 도메인 모델이 더 다양해서 **도메인별 파일 분리**:

| 훅 | 책임 | Phase |
|---|---|---|
| `useProjects` | 권역·업체·회차 + 액션(addDelivery, rerunDelivery, updateSheetVerdict, confirmSheet) | 0e |
| `useSheet(sheetCode)` | 단일 도엽 메타 | 0e |
| `useInspectionItems(sheetCode)` | 검수 항목 CRUD + dirty 추적 | 0e |
| `useSheetHistory(sheetCode)` | 같은 도엽의 모든 회차 결과 (회차 비교용) | 0e |
| `useNotifications` | 알림 + unreadCount + markAsRead | 0e |
| `useRecentSheets` | 최근 본 도엽 (in-memory, 도엽 상세 진입 시 자동 추가) | 0e |
| `useSheetSearch` | 도엽 코드 검색 + 자동완성 | 0e |
| `useAuth` | 인증 (Phase 9) | 9 |
| `useKeyboardShortcuts` | 단축키 매핑 | 7 |

### 3.3 시뮬레이션 처리 (현 단계)

Phase 0~9는 정적 데이터 + 시뮬레이션. 훅 내부에서 처리:

```javascript
// 패턴 — 훅 내부에서만
const fetch = async () => {
  setLoading(true);
  await new Promise(r => setTimeout(r, 200));
  setData(staticData);
  setLoading(false);
};
```

Phase 10에서 훅 인터페이스 그대로 두고 내부만 fetch로 교체.

### 3.4 절대 규칙

```jsx
// ❌ 금지 — 컴포넌트가 정적 데이터 직접 import
import { initialProjects } from '@/data/projects';

// ✅ 권장 — 훅을 통해서만
import { useProjects } from '@/hooks/useProjects';
const { projects, loading, error } = useProjects();
```

### 3.5 차이점

- aerial: 단일 `useApi.js`. 본 시스템: 도메인별 파일 분리
- aerial: 단순 mutation. 본 시스템: 도엽별 회차 누적·검수 항목 CRUD 등 복잡 → helper 함수 분리
- aerial: WebSocket으로 실시간 처리 상태. 본 시스템 현 단계: setTimeout 시뮬레이션. Phase 10에서 도입 검토

---

## 4. 인증 — `AuthContext` 패턴

### 4.1 aerial 패턴 핵심

`src/contexts/AuthContext.jsx`:

- `createContext` + `Provider` + `useAuth()` 훅
- 마운트 시 `localStorage.access_token` 확인 → 자동 로그인 시도
- `login` / `logout` 함수 노출
- `isAuthenticated` boolean
- aerial은 viewer/editor/admin 권한 분기 + `hasRole()` 함수 보유

### 4.2 본 시스템 적용

**Phase 9에서 도입**. 단일 사용자라 권한 분기 제거.

남길 것:
- `user`, `loading`, `error`, `isAuthenticated`
- `login(username, password)`, `logout()`
- `localStorage.access_token` 자동 로그인 로직

제거할 것:
- 권한 등급(viewer/editor/admin)·`hasRole`
- `register` 함수 (시스템 초기 1개 계정만)

### 4.3 라우트 가드

```jsx
// 패턴 — Phase 9에서 작성
function RouteGuard({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}
```

App.jsx의 `<Routes>`에서 보호된 라우트들을 `<RouteGuard>` 안에.

### 4.4 차이점

- aerial: email + password. 본 시스템: **username + password** (도메인 익숙)
- aerial: refresh_token 자동 갱신. 본 시스템: access_token만 (단일 사용자라 401 시 그냥 /login으로)
- aerial: 에러 메시지 영문 폴백. 본 시스템: 한국어 ("아이디 또는 비밀번호가 올바르지 않습니다")

---

## 5. API 클라이언트 — `api/client.js` 패턴

### 5.1 aerial 패턴 핵심

- 단일 `ApiClient` 클래스 + 싱글턴 export
- `request(endpoint, options)` 헬퍼가 모든 fetch의 공통 처리 (헤더, 인증, 에러)
- 401 시 자동 토큰 갱신 + 재시도
- 도메인별 메서드 (`getProjects`, `createProject`, `cancelProcessing` 등)

### 5.2 본 시스템 적용

**Phase 10에서 도입**. 동일 골격 + 본 시스템 도메인 메서드:

엔드포인트 그룹:
- **Auth**: `login`, `logout`, `getCurrentUser`
- **Projects**: `getProjects`, `addDelivery`, `rerunDelivery`
- **Sheets**: `getSheet`, `getSheetHistory`, `updateSheetVerdict`, `confirmSheet`
- **Items**: `getInspectionItems`, `saveInspectionItems`
- **Notifications**: `getNotifications`, `markNotificationRead`
- **COG**: `getCogUrl(sheetCode)` — Phase 10에서 백엔드 도입 시. 현 단계는 정적 경로 직접

### 5.3 차이점

- aerial: refresh_token 별도 + 자동 갱신. 본 시스템: access_token만 (단순화)
- aerial: email. 본 시스템: username
- 메서드명이 본 시스템 도메인 (deliveries, sheets, items)

### 5.4 현 단계 (Phase 0~9)

`api/client.js` 파일 자체가 없음. 훅 내부의 정적 데이터 + setTimeout이 그 자리를 대신. **Phase 10에서 신규 작성 + 훅 내부 교체**.

---

## 6. COG 정사영상 — `georaster` 패턴

### 6.1 aerial 패턴 핵심

`src/components/Dashboard/FootprintMap.jsx`의 `CogLayer`:

- **동적 import** (`await import('georaster')`) — 번들 크기 절약
- **URL-based parsing**: `parseGeoraster(url, { useWebWorker: true })` — Range Request로 필요 부분만 스트리밍
- `GeoRasterLayer({ georaster, opacity, resolution: 256 })` 생성 후 leaflet에 추가
- 컴포넌트 unmount 시 layer 정리

### 6.2 본 시스템 적용

**Phase 5에서 도입**. `src/components/SheetDetail/OrthoCogLayer.jsx`:

- aerial의 CogLayer 패턴 그대로
- COG URL 결정 방식만 차이:
  - **현 단계 (Phase 5~9)**: 정적 경로 `/data/ortho/{sheetCode}.tif` 직접 (또는 mock 색 배경)
  - **Phase 10**: `api.getCogUrl(sheetCode)`로 교체 가능

### 6.3 인프라 의존성 (중요)

aerial은 `georaster`를 **TiTiler와 함께** 사용 (코드 주석 "pass directly to TiTiler"). 그러나 본 시스템은 다음 가정:

- COG 파일은 **도엽 단위로 사전 분할**되어 있음 (수치도화 도메인 표준)
- 정적 서빙(Nginx, CDN, S3 등)으로 충분
- TiTiler 같은 동적 처리 서비스 **불필요**

→ georaster 라이브러리만 도입. TiTiler 인프라 의존 없음.

### 6.4 proj4 설정

georaster는 좌표계 처리에 proj4 사용. `src/lib/proj4-setup.js`에서 1회 설정 + `main.jsx`에서 import:

- EPSG:5179 (Korea 2000 Unified TM)
- EPSG:5186 (Korea 2000 Central Belt)
- `window.proj4 = proj4` (georaster-layer-for-leaflet이 전역 참조)

상세 hex 정의는 작업 시 검색.

### 6.5 차이점

- aerial: `api.getCogUrl()` → 백엔드 동적 URL (TiTiler)
- 본 시스템: 정적 경로 또는 단순 백엔드 응답

### 6.6 메모리·성능

- 도엽 단위 1:5000 정사영상은 보통 수~수십 MB → georaster Range Request로 충분
- 권역 전체 통합 정사영상(수 GB)은 georaster로 어려움. 본 시스템은 **도엽 단위만 다루므로 문제 없음**

### 6.7 Phase 5의 mock 처리

Phase 5 시각 골격 단계에서는 실제 COG 파일 없이 단순 색 배경 mock으로 충분. Phase 6~7에서 실 파일 도입.

---

## 7. UI 컴포넌트 — 자체 모달·다이얼로그·토스트·표

### 7.1 aerial 패턴 핵심

aerial은 Radix UI나 react-hot-toast를 쓰지 않고 모두 자체 구현:

- **모달**: 인라인 div + Tailwind (`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm` ...)
- **표**: HTML `<table>` + Tailwind 직접 스타일링
- **토스트**: aerial은 명시적 시스템 없음. 인라인 알림으로 대체

### 7.2 본 시스템 적용

aerial보다 한 단계 추상화. 자체 컴포넌트로 재사용성 확보:

#### Modal (Phase 1)

`src/components/Common/Modal.jsx`. props: `open`, `onClose`, `title`, `width`, `children`, `footer`.

DESIGN_SYSTEM 1.2.5 모달 단일 공식 따름:
- `fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm`
- 컨테이너 `bg-white rounded-xl shadow-2xl`
- 헤더 `h-14`, 푸터 `h-16`, 푸터 `bg-slate-50`

#### AlertDialog (Phase 1)

`src/components/Common/AlertDialog.jsx`. 확인용 다이얼로그. `Modal` 위에 표준 푸터(취소/확인) 추가.

페이지 이탈 가드, 재실행 경고 등에 사용. variant: `default | danger`.

#### Toast (Phase 1)

`src/contexts/ToastContext.jsx` + `useToast()` 훅:

- `show(message, type, duration)` — type: `info | success | error`
- 우하단 고정 위치 (`fixed bottom-4 right-4 z-[1100]`)
- 자동 해제 (기본 3초)

react-hot-toast 대체.

#### Table (Phase 2)

`src/components/Common/Table.jsx`. props: `columns`, `rows`, `onRowClick`, `sticky`.

columns 배열 시그니처:
```
{ key, label, align?, width?, render? }
```

정렬·필터·페이지네이션은 상위 컴포넌트가 처리 후 정렬된 rows 전달. (AG Grid 같은 자체 정렬 기능 없음)

대시보드 RoundInfoPanel의 도엽 결과 표 + 도엽 상세 우 패널 검수 항목 리스트 등에서 재사용.

### 7.3 차이점

- aerial: 모달 인라인 div (각 컴포넌트마다 중복). 본 시스템: `Modal` 컴포넌트로 추상화
- aerial: 토스트 부재. 본 시스템: `ToastContext` + `useToast()`
- 본 시스템은 페이지 이탈 가드, 재실행 경고 등 다이얼로그 빈도 높음 → AlertDialog 분리

### 7.4 Radix UI 도입 안 하는 이유

- aerial과의 통일성 (옵션 B)
- 단일 사용자라 a11y 복잡도 낮음
- 모달·다이얼로그 종류 적어 자체 구현 부담 낮음

---

## 8. App.jsx 통합

최상위에서 모든 Provider 결합:

```
HashRouter
  → ToastProvider (Phase 1)
    → AuthProvider (Phase 9)
      → AppRouter
```

각 Phase 도입 시점:
- Phase 0d: HashRouter + AppRouter
- Phase 1: ToastProvider
- Phase 5: `import '@/lib/proj4-setup'` (main.jsx)
- Phase 9: AuthProvider

---

## 9. aerial 코드 직접 참조 시점

본 문서가 다루지 않은 패턴이 필요할 때 aerial 원본 직접 참조:

| aerial 파일 | 본 시스템에서 참조하는 케이스 |
|---|---|
| `src/hooks/useApi.js` | 새 데이터 훅 추가 시 |
| `src/hooks/useGroupState.js` | 그룹 상태 관리 패턴 (Phase 3 권역 비교) |
| `src/hooks/useProcessingProgress.js` | 진행률 표시 (Phase 4 위저드) |
| `src/services/s3Upload.js` | Phase 10 파일 업로드 |
| `src/components/Dashboard/FootprintMap.jsx` | Phase 5 georaster CogLayer 골격 |

aerial 직접 참조 시 **본 시스템 도메인에 맞춰 변형 필수**. 그대로 복붙 금지.

---

## 10. 갱신 정책

본 문서를 갱신하는 시점:

1. 새 영역 추가 (aerial과 통일하기로 한 새 영역 발견)
2. 패턴 변형 (aerial 패턴을 본 시스템에 변형 적용한 케이스 — 차이점 기록)
3. 충돌 발견 (aerial 패턴이 본 시스템에 부적합 → 대안 제시)

갱신 시 PROJECT_BRIEF 7절(기술 스택)과 정합성 확인. 본 문서가 PROJECT_BRIEF를 위반하는 패턴을 도입하지 않도록 주의.
