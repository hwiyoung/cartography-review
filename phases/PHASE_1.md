# PHASE_1.md — 디자인 시스템 적용

## 0. Phase 1 개요

**목적**: DESIGN_SYSTEM.md 토큰을 React 컴포넌트로 구현. Phase 2~8의 기반.

**사전 조건**: Phase 0 완료 (Tailwind·colors.js·cn()·라우터 동작).

**종료 기준**: 13개 공통 컴포넌트 + ToastProvider 작동. DashboardPage 데모에서 모든 variant 시각 확인.

**작업 단위**:
- 1. Phase 1a: lucide-react + Spinner + Button + ToastContext
- 2. Phase 1b: Card + Badge + EmptyState
- 3. Phase 1c: Modal + AlertDialog + Input/TextArea/Select
- 4. Phase 1d: Tooltip + Tabs + Progress + Table

**Phase 1 회귀 검증** (종료 시):
- [ ] Phase 0 4개 라우트 동작 유지
- [ ] ESLint 0건

---

## 1. Phase 1a — lucide-react + Spinner + Button + ToastContext

**핵심**: 가장 자주 쓰는 4개. DESIGN_SYSTEM 4.1절 버튼 단일 공식. TECH_STACK_REFERENCE 7.2절 Toast 패턴.

**프롬프트**:
```
Phase 0 완료, Phase 1a 진행합니다.

먼저 DESIGN_SYSTEM.md 4.1절 (버튼 단일 공식)과 TECH_STACK_REFERENCE.md 7.2절 (Toast 패턴)을 다시 읽어주세요.

# 작업
1. npm install lucide-react@^0.344

2. src/components/Common/Spinner.jsx:
   - props: size (기본 16), className
   - lucide Loader2 + animate-spin

3. src/components/Common/Button.jsx (DESIGN_SYSTEM 4.1절 단일 공식):
   - props: variant (primary | secondary | ghost | danger), size (sm | md | lg), disabled, loading, icon, className, children
   - 공통: inline-flex items-center justify-center rounded-lg font-bold transition-colors
   - primary: bg-blue-600 text-white hover:bg-blue-700 active:scale-95
   - secondary: bg-white text-slate-700 border border-slate-200 hover:bg-slate-50
   - ghost: text-slate-600 hover:bg-slate-100
   - danger: bg-red-600 text-white hover:bg-red-700
   - sizes: sm h-7 px-3 text-xs / md h-9 px-4 text-sm / lg h-10 px-5 text-sm
   - loading=true → 자동 disabled + Spinner
   - icon prop은 lucide 컴포넌트 자체 (16px)

4. src/contexts/ToastContext.jsx (TECH_STACK_REFERENCE 7.2절 패턴 그대로):
   - ToastProvider + useToast() 훅
   - show(message, type, duration) — type: info|success|error, duration 기본 3000
   - 우하단 fixed bottom-4 right-4 z-[1100]
   - 자동 해제 + 수동 X 버튼

5. App.jsx에 ToastProvider 통합:
   <HashRouter><ToastProvider><AppRouter /></ToastProvider></HashRouter>

6. DashboardPage 데모:
   - Button 4 variant × 3 size = 12개
   - Spinner 3 size
   - "토스트 표시" 버튼 → useToast().show('테스트', 'success')
   - Phase 0 권역 도트는 제거 권장

# 금지
- 다른 묶음 컴포넌트 (Card, Modal 등)
- Button link variant
- ToastContext 외 Context (Phase 9 AuthContext)
- localStorage

# 핵심 규칙
- 모든 className은 cn() 통과
- DESIGN_SYSTEM 4.1절 버튼 단일 공식 정확히

# 검증
- import { Loader2 } from 'lucide-react' 동작
- Button 12개 시각 확인
- loading=true 시 자동 disabled + Spinner
- ToastProvider App 최상위
- show() 호출 시 우하단 토스트 + 3초 자동 해제
- X 버튼 즉시 해제
- 다중 토스트 누적
- 단일 공식 일치

각 파일 전체 내용 + 데모 화면 보고.
```

---

## 2. Phase 1b — Card + Badge + EmptyState

**핵심**: 정보 표시 부품 3개. DESIGN_SYSTEM 4.1절(카드)·1.2.6절(배지). 권역 색은 colors.js 정적 클래스 활용.

**사전 조건**: Phase 1a 완료.

**프롬프트**:
```
Phase 1a 완료, Phase 1b 진행합니다.

먼저 DESIGN_SYSTEM.md 4.1절 (카드)과 1.2.6절 (배지 시그니처)을 다시 읽어주세요.

# 작업
1. src/components/Common/Card.jsx:
   - props: padding (기본 5), hoverable (기본 false), className, children
   - 기본: bg-white rounded-xl border border-slate-100 shadow-sm
   - hoverable: + hover:shadow-md transition-shadow cursor-pointer
   - padding: p-3 / p-4 / p-5 매핑

2. src/components/Common/Badge.jsx (DESIGN_SYSTEM 1.2.6 시그니처):
   - props: variant (default|success|warning|danger|info|region), regionId (region용), className, children
   - 시그니처: text-[10px] px-1.5 py-0.5 rounded-full font-medium border
   - success: bg-emerald-50 text-emerald-600 border-emerald-100
   - warning: bg-amber-50 text-amber-600 border-amber-100
   - danger:  bg-red-50 text-red-600 border-red-100
   - info:    bg-blue-50 text-blue-600 border-blue-100
   - default: bg-slate-100 text-slate-700 border-slate-200
   - region: REGIONS[id]의 badgeBg/badgeText/badgeBorder 정적 클래스 활용

3. src/components/Common/EmptyState.jsx:
   - props: icon (lucide 컴포넌트 자체), title, description, action (선택)
   - 중앙 정렬 + 아이콘 32px slate-400 + 제목 (font-bold text-slate-700) + 설명 (text-xs text-slate-500) + 선택 액션

4. DashboardPage 데모:
   - Card 3종 (기본, hoverable, padding 변형)
   - Badge 7종 (5 의미 + 2 권역)
   - EmptyState 1종

# 금지
- 다른 묶음 컴포넌트
- Card sub-component (CardHeader, CardBody) — 단일 공식
- Badge size variant — 단일 시그니처

# 핵심
- 권역 Badge는 colors.js의 정적 클래스 (Phase 0b에서 정의됨)

# 검증
- Card 3종 시각
- Badge 7종 시각 (권역 색이 hex와 일치)
- EmptyState 시각
- 단일 공식 일치 (rounded-xl/shadow-sm/text-[10px]/rounded-full 등)

각 파일 + 데모 화면 보고.
```

---

## 3. Phase 1c — Modal + AlertDialog + Input/TextArea/Select

**핵심**: 폼·다이얼로그 부품 5개. DESIGN_SYSTEM 1.2.5절 모달 단일 공식. TextArea 글자수 카운터 (검수자 의견 100자 정책 대비).

**사전 조건**: Phase 1b 완료.

**프롬프트**:
```
Phase 1b 완료, Phase 1c 진행합니다.

먼저 DESIGN_SYSTEM.md 1.2.5절 (모달)과 4.2절 (입력 폼)을 다시 읽어주세요.

# 작업
1. src/components/Common/Modal.jsx (DESIGN_SYSTEM 1.2.5 단일 공식):
   - props: open, onClose, title, width (기본 560), children, footer, closeOnOverlay (기본 true)
   - 오버레이: fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4
   - 컨테이너: bg-white rounded-xl shadow-2xl flex flex-col max-h-[92vh]
   - 헤더 h-14: px-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between (우측 X 버튼)
   - 본문: flex-1 overflow-auto px-6 py-5
   - 푸터 h-16: px-6 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3
   - ESC 키로 닫기 (필수)
   - body scroll lock (필수)

2. src/components/Common/AlertDialog.jsx:
   - props: open, onClose, title, message, confirmLabel ("확인"), cancelLabel ("취소"), onConfirm, variant (default | danger)
   - Modal 위에 표준 푸터 (취소 secondary + 확인 primary 또는 danger)
   - width 420 고정

3. src/components/Common/Input.jsx:
   - props: type (text|password|number|date|email), value, onChange, placeholder, error, disabled, className, ...rest
   - 기본: bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm w-full focus:outline-none focus:border-blue-600 transition-colors
   - error: border-red-300 focus:border-red-600 + 하단 <p className="text-xs text-red-600 mt-1">메시지</p>
   - disabled: bg-slate-100 cursor-not-allowed text-slate-400

4. src/components/Common/TextArea.jsx:
   - Input 변형 + rows
   - 글자수 카운터: maxLength, showCounter (기본 false). showCounter && maxLength 시 우하단 ${value.length}/${maxLength}
   - maxLength 초과 토스트는 사용 측이 useToast 호출 (PROJECT_BRIEF 2.2.3 검수자 의견 100자 정책)

5. src/components/Common/Select.jsx:
   - props: value, onChange, options ([{value, label}]), placeholder, disabled
   - 네이티브 <select> (커스텀 드롭다운 안 만듦)

6. DashboardPage 데모:
   - "모달 열기" 버튼 → Modal
   - "삭제 확인" 버튼 → AlertDialog (danger)
   - Input/TextArea/Select 각 1개

# 금지
- 다른 묶음 컴포넌트
- Modal size prop (width로 충분)
- Input size variant
- Custom dropdown (네이티브 select)
- React-Hook-Form

# 핵심
- ESC 키 + body scroll lock 필수
- AlertDialog danger variant 확인 버튼은 Button danger 재사용
- TextArea maxLength 초과 처리는 사용 측 책임

# 검증
- Modal 4영역 시각
- ESC 닫기 + body scroll lock
- AlertDialog default + danger
- Input 4 type
- Input error 메시지
- TextArea 글자수 카운터
- Select 동작
- DESIGN_SYSTEM 1.2.5 일치

각 파일 + 데모 화면 보고.
```

---

## 4. Phase 1d — Tooltip + Tabs + Progress + Table

**핵심**: 보조 부품 + 표. Table은 정렬·페이지네이션 자체 없음 (부모가 처리).

**사전 조건**: Phase 1c 완료.

**프롬프트**:
```
Phase 1c 완료, Phase 1d 진행합니다.

# 작업
1. src/components/Common/Tooltip.jsx:
   - props: content, placement (top | bottom), children
   - 자체 구현 (Radix 금지)
   - 스타일: bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap
   - 200ms delay (hover 즉시 안 뜸)

2. src/components/Common/Tabs.jsx:
   - props: tabs ([{key, label, badge?}]), value, onChange
   - 활성: text-slate-900 border-b-2 border-blue-600
   - 비활성: text-slate-500 hover:text-slate-700
   - badge 있으면 라벨 옆 작은 카운트

3. src/components/Common/Progress.jsx:
   - props: value (0~100), color (기본 'blue-600'), height (기본 1.5 = h-1.5), className
   - 트랙: bg-slate-200 rounded-full overflow-hidden
   - 채움: h-full rounded-full transition-all duration-300
   - color는 권역 사용 가능 ('sky-600' 등) — colors.js와 호환

4. src/components/Common/Table.jsx:
   - props: columns ([{key, label, align?, width?, render?}]), rows, onRowClick, sticky (기본 true), emptyState
   - render: (row) => ReactNode (커스텀 셀)
   - emptyState: rows.length === 0 시 EmptyState 표시
   - 컨테이너: border border-slate-200 rounded-lg overflow-hidden
   - 스크롤: max-h-[60vh] overflow-auto
   - 테이블: w-full text-xs
   - thead: bg-slate-50 (sticky=true 시 sticky top-0)
   - th: px-3 py-2 text-slate-500 font-bold border-b border-slate-200
   - tbody tr: border-b border-slate-100 last:border-b-0
   - onRowClick 있으면: cursor-pointer hover:bg-slate-50

5. DashboardPage 데모:
   - Tooltip 2개 (top, bottom)
   - Tabs 1개 (3탭, 1탭에 badge)
   - Progress 3개 (다른 색·value)
   - Table 1개 (5행 더미, onRowClick)

# 금지
- Tooltip click variant (hover/focus만)
- Tabs vertical
- Progress indeterminate
- Table 정렬·필터·페이지네이션

# 핵심
- Tooltip 200ms delay 필수
- Table 정렬·페이지네이션 자체 없음 (부모가 정렬된 rows 전달)
- Table emptyState는 EmptyState 활용
- Progress color는 Tailwind 클래스 문자열 (colors.js와 호환)

# 검증
- Tooltip 200ms delay
- placement top/bottom
- Tabs 활성 강조 + badge
- Progress 0~100 + 색 변경
- Table sticky header
- onRowClick 시 cursor-pointer + hover
- Table emptyState 자동 (rows = [])

Phase 1 전체 완료 신호로:
- 13개 컴포넌트 + ToastProvider 모두 동작
- Phase 0 회귀 검증 (4 라우트 동작)

각 파일 + Phase 1 전체 데모 화면 보고.
```

---

## 5. Phase 1 종료 신호

13개 컴포넌트 + ToastProvider 모두 시각 확인 + Phase 0 회귀 검증:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. Phase 2 시작
