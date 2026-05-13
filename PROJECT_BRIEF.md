# PROJECT_BRIEF.md — 수치도화 품질검증 지원 시스템

> 본 문서는 본 시스템의 운영 시스템 구축을 위한 마스터 가이드입니다.  
> Claude Code가 본 문서를 단일 진실 원천으로 사용해 마이그레이션·확장 작업을 수행합니다.  
> 충돌 해결 우선순위와 금지 사항을 반드시 먼저 읽고 시작하세요.

---

## 0. 시스템 정의

### 0.1 시스템명·정체성

**시스템명**: 수치도화 품질검증 지원 시스템

**프로젝트 코드명 (폴더·식별자 용도)**: `cartography-review`. 폴더·package.json·개발 식별자에서만 사용. 문서·UI·도메인 용어에서는 사용 금지 (시스템 정식 명칭 사용).

**시스템의 정체성**: 본 시스템은 **품질을 결정하는 시스템이 아니라 검수자의 품질 검증 작업을 지원하는 보조 도구**다. 시스템은 자동 분석 결과를 시각화·제공하고, 검수자가 그 결과를 검토·조정·확정할 수 있도록 돕는다. **도엽의 최종 품질 판단 권한은 항상 검수자에게 있다**.

이 정체성은 본 문서·코드·UI 텍스트 곳곳에 일관 반영된다. "시스템이 판정한다", "시스템이 결정한다" 같은 표현은 사용하지 않는다. 시스템의 자동 분석 결과는 "1차 분류" 또는 "자동 분석 결과"라고 부른다.

### 0.2 무엇을 하는가

수치지도 수행업체가 납품한 DXF 산출물을 시스템이 자동 분석하여 도엽별 오류율 기반의 1차 분류(통과·재검토 대상)를 제공하고, 검수자가 자동 분석 결과를 시각화·검토·조정할 수 있도록 지원한다. 그 결과를 권역·업체·회차 단위로 모니터링한다.

### 0.3 핵심 워크플로우

**납품 접수 → DXF/정사영상 자동 분석 → 도엽 격자 단위 자동 1차 분류 → 권역·업체·회차 모니터링 → 도엽 상세 시각 검토 → 검수자 분류 재지정·확정**

### 0.4 사용자

**품관원 검수자 1명** (단일 사용자 시스템).

- 모든 권한 보유 (회차 등록, 검수 재실행, 도엽 상세 진입, 결과 다운로드, 권역·업체 마스터 관리, 시스템 설정 변경 등 전권)
- 수치도화 수행업체는 **본 시스템을 사용하지 않음**. 검수 결과물은 별도 경로(외부 파일 전달 등)로 전달
- 다중 검수자 협업·권한 분기·수행업체 진입은 **본 단계 범위 외**

### 0.5 현재 상태

본 프로젝트는 와이어프레임 단계의 React 코드(`siqms-deploy`)를 운영 시스템으로 격상하는 마이그레이션이다. 와이어프레임은 사용자 흐름을 검증하기 위한 시각적 프로토타입이며, 본 문서가 정의하는 갭(8절)을 채워 운영 시스템으로 격상한다.

**현 단계는 정적 데이터 + 시뮬레이션 유지**. 백엔드 연동은 Phase 10에서.

### 0.6 범위 경계

- ✅ 본 시스템 단독 (변화탐지 플랫폼·실감정사영상 시스템과 별개)
- ✅ 와이어프레임 → 디자인 시스템 적용 + 상태관리 마이그레이션 + 미구현 인터랙션 추가
- ✅ 백엔드 인터페이스 정의 (실 백엔드 구현은 별도 작업)
- ❌ 자동 분석 알고리즘(DXF→SHP 변환, 격자 교차, 오류율 산출)은 백엔드 책임
- ❌ COG 정사영상 동적 처리 서버(TiTiler 등)는 본 시스템 범위 외. COG 파일은 도엽 단위 사전 분할되어 정적 서빙 가정. 브라우저는 georaster 라이브러리로 직접 렌더

---

## 1. 디자인 원칙 (DESIGN_SYSTEM.md 적용)

> 본 절은 A 시스템(SIQMS 실감정사영상 플랫폼)의 디자인 시스템을 본 시스템에 적용한 것이다.  
> **세부 토큰값(hex, 클래스 예시, 컴포넌트별 공식)은 동봉된 DESIGN_SYSTEM.md를 권위 있는 참고로 사용**한다.

### 1.1 시각 정체성

**"정부·공공 SaaS의 한국형 정통 라이트 테마"** — 압도적 slate 회색조 + 단일 blue-600 액센트, 한글 font-bold 위계, 옅은 카드 깊이감, 데스크톱 워크스테이션 레이아웃. 신뢰감과 업무 효율 우선.

### 1.2 절대 규칙 (위반 금지)

1. **단일 액센트 컬러**: blue-600 (hover blue-700). semantic 3색은 emerald(성공·통과), red(오류·삭제), amber(경고·재검토 대상)만 사용. 보라색·연보라 사용 금지.
2. **font-bold 우위**: font-semibold(600) 거의 사용 안 함. font-bold(700) ↔ font-normal(400) 두 단계 대비.
3. **본문 14px / 보조 12px**: 16px 본문 사용 금지. 거의 모든 텍스트는 `text-sm` 또는 `text-xs`.
4. **카드 단일 공식**: `bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow`. 카드 `rounded-xl`, 입력 `rounded-md`, 버튼 `rounded-lg`.
5. **모달 단일 공식**: `fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm` + 컨테이너 `bg-white rounded-xl shadow-2xl` + 헤더·푸터 `bg-slate-50 border-slate-200`. 푸터 버튼 우측 정렬 (취소 → 확인).
6. **상태 배지 시그니처**: `text-[10px] px-1.5 py-0.5 rounded-full font-medium border` + 의미별 3색 일치 (배경 50 / 텍스트 600 / 보더 100).
7. **고정 골격**: 헤더 `h-14`(56px), 모달 헤더 `h-14`, 모달 푸터 `h-16`. 사이드바 폭은 일관 유지.
8. **다크모드 사용 금지**.
9. **이모지 사용 금지** — 의미 표현은 lucide-react 아이콘만.
10. **인터랙션 절제**: `transition-colors`가 기본. Primary 버튼만 `active:scale-95`.

### 1.3 시스템 토큰 요약

전체 토큰값과 컴포넌트별 패턴은 DESIGN_SYSTEM.md 참고. 빠른 참조용 핵심:

- **폰트**: `'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif`
- **색**: slate 50~900, blue 50/600/700, emerald 50/100/600, red 50/200/600, amber 50/200/600
- **클래스 헬퍼**: `clsx` + `tailwind-merge` (aerial 패턴 차용 — `cn()` 유틸)
- **아이콘**: lucide-react, 14·16·18·20px만 사용
- **차트**: recharts. primary `#3b82f6`, success `#10b981`, warning `#f59e0b`, danger `#ef4444`, multi 6색
- **스크롤바**: 6px 폭, slate-300 thumb (`.custom-scrollbar`)

### 1.4 본 시스템 도메인을 위한 디자인 보강

**권역 8색 (확정)** — 식별 보조용. 카드 보더·도트·진행률 바에만 사용. 본문 텍스트·헤더·primary 액션은 모두 blue-600 유지. 시스템 의미 색(blue 액센트, emerald 통과, amber 재검토 대상, red 오류)을 침범하지 않는 8개:

| ID | 권역 | Tailwind | Hex |
|---|---|---|---|
| R1 | 수도권남부 | `sky-600` | `#0284c7` |
| R2 | 수도권북부 | `indigo-600` | `#4f46e5` |
| R3 | 강원 | `cyan-700` | `#0e7490` |
| R4 | 충청 | `teal-600` | `#0d9488` |
| R5 | 전라서부 | `lime-700` | `#4d7c0f` |
| R6 | 전라동부 | `yellow-700` | `#a16207` |
| R7 | 경북 | `rose-600` | `#e11d48` |
| R8 | 경남 | `pink-600` | `#db2777` |

지리적 인접 권역끼리 비슷한 톤으로 자연스러운 그루핑(수도권=blue 계열, 강원·충청=cyan/teal, 전라=lime/yellow, 경상=rose/pink).

**판정 색** — 시스템 의미 색 그대로:
- 통과 = `emerald-600 #16a34a` + 배경 `emerald-50`
- 재검토 대상 = `amber-700 #c2410c` 또는 `orange-700` + 배경 `amber-50`
- 분석 처리 오류 = `red-600 #dc2626` + 배경 `red-50`

**검수 분류 색** (CLASS_MAP):
- 누락(`new`) = `red-600 #dc2626`
- 초과(`demolished`) = `emerald-600 #16a34a`
- 묘사(`updated`) = `blue-600 #2563eb`
- 이상없음(`unchanged`) = `slate-400 #94a3b8`
- 재분류(`rejected`, 신규) = `amber-700 #b45309`

**회차 상태 배지**:
- 진행중 = `bg-amber-50 text-amber-600 border-amber-200`
- 완료 = `bg-emerald-50 text-emerald-600 border-emerald-100`
- 분석 처리 오류 = `bg-red-50 text-red-600 border-red-100`

**검수유형 배지**:
- 최초 납품 = `bg-blue-50 text-blue-600 border-blue-100`
- 재납품 = `bg-slate-100 text-slate-700 border-slate-200`

### 1.5 와이어프레임 → 디자인 시스템 전환 시 주의

현 와이어프레임은 인라인 스타일 + 자체 색 토큰을 사용. 마이그레이션 시 일괄 수행:

- 인라인 스타일 100% 제거 → Tailwind 유틸리티 + `clsx`+`tailwind-merge`
- 자체 색 토큰의 hex 값을 DESIGN_SYSTEM.md 토큰 + 1.4절 권역 색으로 매핑 후 폐기
- **보라톤 일괄 교체** — `#6d28d9 / #c4b5fd / #f5f3ff / #5b21b6 / #7c3aed` → 1.4절 신규 색
- 이모지 모두 → lucide-react 아이콘
- 자체 색 토큰의 `재도화필요` → `재검토 대상` 키 변경

---

## 2. 화면 인벤토리

### 2.1 라우팅

react-router HashRouter 채택. 4개 라우트 + 도엽 상세 진입은 라우트 파라미터:

```
/                                 → 검수 현황 대시보드 (홈)
/sheets/:sheetCode                → 도엽 상세 검수 뷰
/settings                         → 시스템 설정 (권역·업체 마스터, 운영 파라미터)
/login                            → 로그인 (ID/PW)
```

대시보드 상태(권역·업체·회차 선택)는 URL 쿼리 파라미터로 보존: `/?region=R1&company=C1&round=2`. 새로고침/공유 가능.

도엽 상세 진입 시 이전 컨텍스트는 URL 또는 from 파라미터로 보존: `/sheets/36701066?from=R1.C1.2`. 도엽 상세 → "← 목록" 클릭 시 from을 파싱해서 정확히 복귀.

### 2.2 화면별 명세

#### 2.2.1 검수 현황 대시보드 (`/`)

**상태**: 와이어프레임 존재. 핵심 인터랙션 80% 구현됨.

**화면 구조**: 좌 사이드바(권역→업체→회차 드릴다운) + 우 메인(통합 지도 + 상태별 정보 패널 3종).

**유지할 와이어프레임 패턴**:
- 좌 사이드바 360px 고정 폭 + 자체 스크롤
- 권역 8개 카드 2열 그리드
- 업체·회차 카드 토글 선택 (재클릭 해제, 하위 자동 리셋)
- 통합 지도 카드 (높이 500px)
- 우측 정보 패널 3변형 자동 교체 (DefaultInfoPanel / RegionInfoPanel / RoundInfoPanel)

**디자인 시스템 적용 변경**:
- 좌 사이드바 `bg-white border-r border-slate-200`, 카드 `rounded-xl p-3 border border-slate-100`
- 진행률 바 — 트랙 `bg-slate-200 h-1.5 rounded-full`, 채움 권역 색 (1.4절)
- 상단 헤더 `h-14 bg-white border-b border-slate-200`
- 모든 폰트 `text-sm`/`text-xs` 통일

**추가 기능**:
- **검색바** — 좌 사이드바 상단. 도엽·권역·업체·접수번호 통합 검색
- **필터 칩 행** — 회차 상태(진행중/완료/오류) + 검수유형(최초/재납품) + 기간
- **정렬 토글** — 회차 목록 헤더에 "최신순/오래된순" + "오류율순"
- **페이지네이션** — 회차 목록 20개 초과 시 "더 보기" 또는 무한 스크롤
- **알림 벨** — 헤더 우측. 회차 완료/분석 처리 오류 발생 시 카운트 배지 + 알림 패널
- **회차 카드 ⋮ 액션 메뉴** — 재실행 / 메모 / 결과 다운로드 / 취소 4개
- **다중 권역 비교** — 헤더 메뉴에 "권역 비교" 토글. 활성 시 좌 사이드바 권역 카드가 다중 선택 모드. 우 메인에 2~3개 권역 통계 나란히. 별도 라우트 아님 (대시보드 sub-view).

**도엽 진입 단순화**:
- RoundInfoPanel의 도엽 결과 표 행 자체를 클릭 가능하게 → 즉시 도엽 상세 진입
- 헤더에 "도엽 검색" + "최근 본 도엽" 드롭다운 (도엽 상세 뷰와 공통)

#### 2.2.2 납품 접수 등록 위저드 (모달)

**상태**: 와이어프레임 존재. 3단계 흐름 + 시뮬레이션 완성.

**진입**: 대시보드의 "납품 접수 등록" 버튼.

**유지할 패턴**:
- 모달 폭 560px, max-h 92vh
- 헤더의 3단계 진행 표시
- 단계 1: 권역·업체·접수번호·검증의뢰일
- 단계 2: DXF + 정사영상 두 드롭존 → 분석 시작 → 3단계 자동 진행 → 산출 도엽 목록
- 단계 3: 요약 확인

**디자인 시스템 적용 변경**:
- 모달 컨테이너 `rounded-xl shadow-2xl bg-white`, 오버레이 `bg-black/60 backdrop-blur-sm`
- 헤더 `h-14 border-b border-slate-200 bg-slate-50 px-6`
- 푸터 `h-16 border-t border-slate-200 bg-slate-50 px-6 flex items-center justify-end gap-3`
- 입력 `bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm`
- 보라톤 안내 박스 → `bg-slate-100 border border-slate-200 text-slate-700`

**도메인 변경 (회차 = 도엽별 누적)**:
- 단계 1의 "납품 회차" / "검수 유형" 자동 계산 필드 제거
- 안내 박스로 교체: "납품 회차와 검수유형은 단계 2 자료 분석 결과에서 도엽별로 자동 산출됩니다"
- 단계 2 분석 결과: 산출 도엽 목록의 각 도엽에 round/insp_type 컬럼 표시 (예: "36701066 — 2회차 재납품", "36701085 — 1회차 최초 납품")

**추가 기능**:
- 실제 파일 검증 (형식·크기·기본 메타)
- 분석 실패 처리 화면 + 재시도
- 단계 간 상태 보존 (이전 단계 복귀 시 업로드 파일 유지)
- 회차 번호 충돌 방지 (Phase 10)
- 기존 회차 메타 수정 (별도 모달, 등록 후 접수번호·의뢰일·메모 수정)
- **재납품 영역 정합성 자동 검증 안 함** — 검수자 판단에 위임

**등록 직후 자동 선택 안 함** — 위저드 닫힘 후 토스트 알림만. 사용자가 의도적으로 권역→업체→회차 선택 진입.

#### 2.2.3 도엽 상세 검수 뷰 (`/sheets/:sheetCode`) ← **이 화면이 가장 큰 작업**

**상태**: 와이어프레임 존재. 시각화 구조 완성. 검수자 인터랙션 거의 없음.

**유지할 패턴**:
- 상단 툴바 `h-14`
- **좌 패널 240px**, 중앙 지도 flex, **우 패널 300px**
- 줌 반응형 마커 (Canvas ↔ divIcon, 임계 줌 17)
- 도엽 외 1km 패딩 영역의 회색 점 컨텍스트

**상단 툴바 구성** (좌→우):
- "← 목록" 버튼 (from 파라미터로 대시보드 복귀)
- 구분선 + breadcrumb + 도엽 ID + 검수유형 배지 + 판정 배지
- **‹ ›** 회차 내 순차 이동
- **↑↓←→** 격자상 4방향 이동
- **도엽 검색 ▼** — 드롭다운 (도엽 코드 입력 + 자동완성)
- **최근 도엽 ▼** — 드롭다운 (최근 본 도엽 5~10개)
- 좌표계 라벨 "EPSG:4326"
- 다운로드 메뉴 (Excel·PDF·SHP 활성, DXF 비활성 + "Phase 10 후 활성" 툴팁)
- "변경사항 저장 (Ctrl+S)" 버튼 (dirty 시만)
- "검수 확정" 버튼 (emerald)

**좌 패널 구성**:
- 표시 항목 토글 (영상 / 기성 도화 / 신규 도화 / 검수 결과 + 분류 4종)
- 검수 통계 (전체·누락·초과·묘사) — 도엽 내 항목만
- 판정 박스 — **자동 분석 결과 + 검수자 판단** 둘 다 표시 (둘이 다를 경우)
- 재납품 안내 박스 (해당 도엽이 재납품인 경우)
- 단축키 안내 (정보만, 동작은 Phase 7에서)

**중앙 지도**:
- georaster 라이브러리로 COG 정사영상 브라우저 직접 렌더. COG 파일은 정적 서빙 (도엽 단위 사전 분할 가정)
- 기성 도화 / 신규 도화 GeoJSON 오버레이
- 검수 마커 (분류별 색)

**우 패널**:
- 헤더 "검수 목록 (N)" + 필터 칩 (전체/누락/초과/묘사)
- 항목 리스트 — ID, 분류 라벨 배지, 면적, 검토됨 표시
- 푸터: Excel·PDF 버튼

**핵심 검수 인터랙션**:
- **검수 항목 클릭 → 지도 panTo + 마커 강조 + 정보 오버레이**
- **분류 재지정** — 정보 오버레이의 "분류 재지정" → 인플레이스 편집 카드 (분류 라디오 + 의견 textarea)
- **검수자 의견** — 100자 제한, 자동 기록 (검수자명·일시), 초과 시 토스트 경고
- **검수 항목 신규 추가** — 다각형 그리기 도구 (leaflet-draw 폴리곤 모드만, 사각형·원·자유선 금지)
- **검수 항목 삭제** — 소프트 삭제 (`is_deleted: true`)
- **명시적 저장 버튼** — 자동 저장 안 함. dirty 상태에서 페이지 이탈 시 가드 다이얼로그
- **검수 verdict 오버라이드** — 도엽 단위 자동 분류 결과(통과/재검토 대상)와 다른 결정 가능. 좌 패널 판정 박스에 "verdict 조정" 버튼. 다이얼로그 → 판단 선택 + 조정 사유(100자) 입력
- **도엽 검수 확정** — "검수 확정" 버튼. 통과·재검토 대상 무관하게 모든 도엽 명시적 확정 필요. 확정 후에도 변경 가능 (현 단계는 검수자 1명, 권한 분기는 추후)

**자동 재실행 시 처리**: **덮어쓰기**. 재실행 시 해당 도엽의 모든 InspectionItem이 새 자동 분석 결과로 교체. reviewer_class·reviewer_memo·is_user_added·is_deleted 모두 초기화. reviewer_verdict도 초기화.

**자동 재실행 사전 경고**: Phase 6에서 추가. 검수자 변경(reviewer_class·memo·is_user_added·is_deleted·reviewer_verdict)이 존재하는 도엽이 회차에 있을 때만 다이얼로그 표시 + 영향 도엽 수와 변경 건수 명시.

**페이지 이탈 가드**: 다음 셋 모두 트리거:
- React Router의 `useBlocker` (라우트 변경)
- `window.addEventListener('beforeunload')` (탭 닫기·새로고침)
- 본 시스템 내 직접 라우트 변경 (헤더 로고, "← 목록" 등)

**부가 기능**:
- 다운로드 — Excel·PDF·SHP 클라이언트 생성 (Phase 7), DXF는 Phase 10 백엔드
- 회차 비교 — 같은 도엽의 1차 vs 2차 결과 좌우 분할 (leaflet-side-by-side, Phase 7)
- 회차 비교 시 항목 상태 색상 차등: 유지(분류 색) / 추가(강조) / 제거(회색 점선) / 변경(분류 색 + "변경됨" 배지)
- 레이어 투명도 슬라이더
- 인접 도엽 빠른 이동 (4방향 + 회차 내 순차 둘 다)
- 검수 항목 이력 추적 — 항목 정보 오버레이의 "이력" 탭 + 헤더의 도엽 단위 "이력 보기" 버튼
- 단축키 — 1·2·3·4 분류 토글, n·p 항목 이동, Ctrl+Enter 검수 확정, Ctrl+S 저장
- 인쇄·캡처

**자동 재실행 후 안내 배너**:
- 검수자가 도엽 상세 진입 시, 가장 최근 InspectionHistory에 `auto_overwrite` action이 있고 그 시점이 검수자 마지막 본 시점 이후라면 표시
- 헤더 바로 아래 띠 (`bg-amber-50 border-amber-200`)
- "이 도엽은 [날짜]에 자동 재실행되었습니다. 이전 검수자 변경 N건은 덮어쓰기되었습니다. [이력 보기] [닫기]"
- 종료: "이력 보기" 클릭 후 닫기 또는 우상단 X

#### 2.2.4 시스템 설정 (`/settings`)

**상태**: 와이어프레임 부재.

**진입**: 헤더 우측의 설정 아이콘.

**필요 기능** — 검수자 본인이 사용. 별도 admin 화면 분리 없음:

- **권역 마스터** — 8개 권역 메타 조회·수정
- **업체 마스터** — 업체 추가/수정/삭제/비활성화. **N:M 권역 매핑** (다중 권역 체크박스)
- **운영 파라미터**:
  - **PASS_THRESHOLD = 5% (단일값, 확정)**
  - 분석 처리 시간 제한
  - 알림 설정
  - 로그 보관 기간
  - COG 정사영상 처리 옵션 (georaster 메모리 한계 등)
- **변경 이력** — 마스터 데이터 변경 단순 기록

**레이아웃**: 상단 헤더 + 좌 사이드바(메뉴: 권역 / 업체 / 운영 파라미터) + 우 메인.

#### 2.2.5 로그인 (`/login`)

**상태**: 와이어프레임 부재.

**필요 기능**:
- **ID/PW 인증** (확정)
- 로그인 성공 시 → `/` 리디렉션
- **로그인 실패 처리**: 입력 하단에 빨간 에러 메시지 ("아이디 또는 비밀번호가 올바르지 않습니다"). 입력값 유지 (PW는 보안상 클리어)
- 단일 사용자 전제 — 시스템 초기 1개 계정 사전 생성

---

## 3. 도메인 데이터 스키마

> 모든 좌표는 EPSG:4326 (WGS84). 운영 좌표계는 EPSG:5179 또는 EPSG:5186이며 변환은 빌드 단계 또는 정적 GeoJSON 생성 단계(`scripts/convert_geojson.py`)에서 처리.

### 3.1 권역 (Region)

```typescript
interface Region {
  id: string;              // "R1" ~ "R8"
  name: string;            // "수도권남부" 등
  layer: string;
  sheetFile: string;
  color: string;           // 1.4절 권역 8색 hex
  totalSheets: number;
  center: [number, number];
  active: boolean;
}
```

### 3.2 업체 (Company)

```typescript
interface Company {
  id: string;
  name: string;
  contact: string;
  manager: string;
  region_ids: string[];    // N:M
  active: boolean;
  created_at: string;
}
```

### 3.3 납품 회차 (Delivery)

> **회차 번호 할당 규칙 (확정)**: **도엽별 누적**. 1 batch가 여러 도엽을 포함하더라도 각 도엽이 자체 회차 시퀀스를 가진다.

```typescript
interface Delivery {
  id: string;
  company_id: string;
  region_id: string;
  date: string;
  rcv_no: string;
  
  dxf_path: string | null;
  ortho_path: string | null;
  
  sheet_nos: string[];
  
  insp_status: '진행중' | '완료' | '분석 처리 오류';
  is_error: boolean;
  error_msg: string | null;
  
  sheet_results: {
    [sheet_no: string]: {
      round: number;                           // 도엽별 누적 차수
      insp_type: '최초 납품' | '재납품';
      error_rate: number;                      // 0~100
      verdict: '통과' | '재검토 대상';           // 자동 분석 결과 (1차 분류)
      reviewer_verdict: '통과' | '재검토 대상' | null;  // 검수자 판단 (없으면 verdict 따름)
      reviewer_verdict_reason: string | null;  // 오버라이드 사유 (100자)
      reviewer_confirmed: boolean;              // 검수 확정 여부
      reviewed_at: string | null;
      memo: string | null;
    };
  };
  
  created_at: string;
  updated_at: string;
}
```

**verdict와 reviewer_verdict 의미**:
- `verdict`: 시스템의 자동 분석 결과 (1차 분류). 변경 안 됨 (자동 재실행 시만 갱신).
- `reviewer_verdict`: 검수자가 자동 분석과 다른 판단을 한 경우만 채워짐. null이면 자동 분석 결과를 따른다는 의미.
- 화면 표시: `reviewer_verdict`가 있으면 "(자동: 재검토 대상 / 검수자: 통과)" 같이 둘 다 표시.

### 3.4 도엽 (MapSheet)

```typescript
interface MapSheet {
  code: string;
  name: string | null;
  region_id: string;
  geometry: GeoJSON.Polygon;
  bbox: [number, number, number, number];
  resolution: string | null;
}
```

### 3.5 검수 항목 (InspectionItem)

```typescript
interface InspectionItem {
  id: string;              // 자동: server-prefix, 사용자 추가: "client_<uuid>"
  sheet_code: string;
  delivery_id: string;
  round: number;
  
  auto_class: 'new' | 'demolished' | 'updated' | 'unchanged';
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  area_m2: number;
  
  reviewer_class: 'new' | 'demolished' | 'updated' | 'unchanged' | 'rejected' | null;
  reviewer_memo: string | null;
  reviewed_at: string | null;
  
  is_user_added: boolean;
  is_deleted: boolean;
}
```

**자동 재실행 시 처리 (확정)**: 모든 InspectionItem 덮어쓰기. reviewer_class·reviewer_memo·is_user_added·is_deleted 모두 초기화.

### 3.6 분류 코드 메타

```javascript
const CLASS_MAP = {
  new:        { label: '누락',     color: '#dc2626' },
  demolished: { label: '초과',     color: '#16a34a' },
  updated:    { label: '묘사',     color: '#2563eb' },
  unchanged:  { label: '이상없음', color: '#94a3b8' },
  rejected:   { label: '재분류',   color: '#b45309' },
};

const VERDICT = {
  '통과':       { color: '#16a34a' },
  '재검토 대상': { color: '#c2410c' },
};

const ROUND_STATUS = {
  '진행중':       { color: '#a16207' },
  '완료':         { color: '#16a34a' },
  '분석 처리 오류': { color: '#dc2626' },
};

const PASS_THRESHOLD = 5;
```

### 3.7 검수 이력 (InspectionHistory)

```typescript
interface InspectionHistory {
  id: string;
  item_id: string;
  delivery_id: string;
  sheet_code: string;
  round: number;
  
  action: 'auto_classify' | 'reviewer_classify' | 'reviewer_reject' 
        | 'user_add' | 'soft_delete' | 'restore' 
        | 'verdict_override' | 'auto_overwrite';
  before: Partial<InspectionItem> | null;
  after: Partial<InspectionItem> | null;
  
  performed_at: string;
  memo: string | null;
}
```

`auto_overwrite`는 자동 재실행으로 검수자 변경이 덮어쓰기된 사실을 기록. 사후 추적 가능.

### 3.8 알림 (Notification)

```typescript
interface Notification {
  id: string;
  type: 'round_complete' | 'analysis_error' | 'sheet_overwrite' | 'sheet_threshold_exceeded';
  title: string;
  message: string;
  related: {
    region_id?: string;
    company_id?: string;
    delivery_id?: string;
    sheet_code?: string;
  };
  read: boolean;
  created_at: string;
}
```

### 3.9 사용자 (User)

```typescript
interface User {
  id: string;
  username: string;
  display_name: string;
  active: boolean;
  created_at: string;
}
```

단일 사용자 전제. role 필드 없음.

### 3.10 정적 GeoJSON 파일 구성

```
public/
└── data/
    ├── regions.geojson                       # 권역 경계 8개
    ├── sheets/                                # 권역별 도엽 인덱스
    │   ├── 수도권남부 권역.geojson
    │   └── ... (8개)
    ├── sheet-adjacency.json                   # 도엽 인접 관계 (빌드 단계 사전 생성)
    ├── existing/                              # 도엽별 기성 도화
    │   └── {sheetCode}.geojson
    ├── new/                                   # 도엽별 신규 도화
    │   └── {sheetCode}.geojson
    └── inspect/                               # 도엽별 검수 결과
        └── {sheetCode}.geojson
```

**분할 파일 갱신 정책 (확정)**: **회차 등록 시 자동**. 단계 2 분석 완료 시 백엔드가 영향 범위 도엽들의 분할 파일을 자동 재생성. 별도 정기 배치 불필요.

**도엽 인접 인덱스**: 빌드 단계에서 사전 생성. `scripts/build-adjacency.js`가 모든 도엽 bbox를 RBush spatial index에 적재 후 N/S/E/W 인접 도엽을 lookup. 결과를 `sheet-adjacency.json`으로 저장. 런타임은 lookup만.

### 3.11 더미 데이터 예시 (도엽별 회차 혼재)

```json
{
  "id": "del_2026_0220",
  "company_id": "C1",
  "region_id": "R1",
  "date": "2026-02-20",
  "rcv_no": "A-2026-0220",
  "dxf_path": "/uploads/2026/dm_r2.dxf",
  "ortho_path": "/uploads/2026/ortho_r2.tif",
  "sheet_nos": ["36701066", "36701076", "36701085"],
  "insp_status": "완료",
  "is_error": false,
  "error_msg": null,
  "sheet_results": {
    "36701066": { "round": 2, "insp_type": "재납품",   "error_rate": 3.4, "verdict": "통과",        "reviewer_verdict": null,    "reviewer_verdict_reason": null, "reviewer_confirmed": false, "reviewed_at": null, "memo": null },
    "36701076": { "round": 2, "insp_type": "재납품",   "error_rate": 1.8, "verdict": "통과",        "reviewer_verdict": null,    "reviewer_verdict_reason": null, "reviewer_confirmed": true,  "reviewed_at": "2026-02-21T14:30:00Z", "memo": "수정 양호" },
    "36701085": { "round": 1, "insp_type": "최초 납품", "error_rate": 6.2, "verdict": "재검토 대상", "reviewer_verdict": "통과", "reviewer_verdict_reason": "오인식 5건 제외 후 실질 오류율 2.8%", "reviewer_confirmed": true, "reviewed_at": "2026-02-22T10:15:00Z", "memo": null }
  },
  "created_at": "2026-02-20T10:00:00Z",
  "updated_at": "2026-02-22T10:15:00Z"
}
```

같은 batch의 도엽이 다른 회차를 가지고, 36701085는 자동 분석은 "재검토 대상"이지만 검수자가 "통과"로 오버라이드한 케이스.

---

## 4. 사용자 시나리오

본 시스템은 **품관원 검수자 1명**이 사용. 권한 분기·역할 차등 없음.

### 4.1 검수자 워크플로우

1. **로그인** (`/login`) — ID/PW
2. **검수 현황 대시보드** (`/`) 진입 — 전국 통계 확인
3. **모니터링**:
   - 권역 → 업체 → 회차 드릴다운
   - 알림 벨에서 새 회차 완료/분석 처리 오류 확인
4. **신규 납품 접수**:
   - "납품 접수 등록" → 위저드 3단계 → DXF + 정사영상 업로드 → 자동 분석 → 등록
   - 등록 후 시뮬레이션으로 결과 반영 (Phase 10에서 실 백엔드)
5. **회차 결과 확인**:
   - 회차 카드 선택 → RoundInfoPanel
   - 도엽별 round/insp_type 컬럼 + verdict 컬럼 + 검수자 verdict 조정 표시
6. **재검토 대상 도엽 상세 검수**:
   - **도엽 결과 표 행 클릭** 또는 **지도 도엽 클릭 → "상세 보기"** → 도엽 상세 진입
   - 좌 패널 레이어 토글로 시각 검토
   - 우 패널 항목 클릭 → 지도 이동 + 마커 강조
   - 분류 재지정 / 의견 입력 / 신규 항목 다각형 추가 / 잘못된 항목 삭제
   - 필요 시 verdict 오버라이드 (조정 사유 입력)
   - **변경사항 저장 버튼** (명시적)
   - 모든 항목 검토 후 **검수 확정**
   - 결과 다운로드 (Excel·PDF·SHP)
7. **다른 도엽으로 직접 이동** (대시보드 거치지 않음):
   - 인접 도엽 4방향 또는 회차 내 순차 ‹ ›
   - "도엽 검색" 드롭다운에서 도엽 코드 검색
   - "최근 도엽" 드롭다운에서 이전 본 도엽 선택
   - 페이지 이탈 가드 발동 시 저장 후 이동 또는 변경 버리기
8. **재실행이 필요한 경우**:
   - 회차 카드 ⋮ 메뉴 또는 RoundInfoPanel에서 "검수 재실행"
   - 검수자 변경이 있으면 사전 경고 다이얼로그 (영향 도엽 수와 변경 건수)
   - 진행 → 도엽별 모든 InspectionItem 새 자동 분석 결과로 덮어쓰기
9. **시스템 설정** (`/settings`) — 권역·업체 마스터 또는 운영 파라미터 변경

### 4.2 검수 확정 정책

- **모든 도엽 명시적 확정 필요** — 통과/재검토 대상 무관. 자동 확정 없음.
- **확정 후에도 변경 가능** — 현 단계는 검수자 1명. 권한 분기는 추후.
- **확정 진행률 표시**:
  - 회차 카드: "확정 5/9"
  - RoundInfoPanel: "검수 확정" 통계 카드
  - 도엽 상세 헤더: "이 회차 5/9 확정"

### 4.3 인증·세션

- ID/PW 단일 인증
- 단일 사용자 — 시스템 초기 1개 계정 사전 생성. 사용자 추가·관리 화면 없음
- 로그아웃: 헤더 우측 사용자 메뉴

---

## 5. 충돌 해결 우선순위

### 5.1 시각 표현
→ **DESIGN_SYSTEM.md(A 시스템 기반)가 절대 우선**

현 와이어프레임 시각 패턴 중 즉시 변경:
- 인라인 스타일 → Tailwind + clsx + tailwind-merge
- 보라(violet) 액센트 → blue / slate / 1.4절 권역 색
- 자체 hex 색 → 토큰화 후 폐기
- 이모지 → lucide-react 아이콘
- font-weight 600 → 700 또는 400

### 5.2 화면 구조·인터랙션·상태 전이
→ **현 와이어프레임 패턴을 1차 기준, 본 문서 갭 채우기는 추가 작업**

검증된 패턴:
- 권역→업체→회차 드릴다운
- 우측 정보 패널 3변형 자동 교체
- 통합 지도의 권역/도엽 양방향 동기화
- 위저드 3단계
- 줌 반응형 마커

### 5.3 도메인 의미·용어·데이터 스키마
→ **CLAUDE.md + 본 문서 3절이 권위**

도메인 용어는 한국어 정통(권역·도엽·납품 회차·통과·재검토 대상 등). 본 문서가 도입한 신규 개념(`reviewer_verdict`, `reviewer_class`, `auto_overwrite`, **도엽별 회차 누적**, **재검토 대상**)은 그것을 우선.

### 5.4 결정 트리

```
와이어프레임에 있고 본 문서에 없으면 → 와이어프레임
본 문서에 있고 와이어프레임에 없으면 → 본 문서 (갭 채우기)
시각이 부딪히면 → DESIGN_SYSTEM.md
용어가 부딪히면 → CLAUDE.md + 본 문서 3절
어떤 것에도 답이 없으면 → 9절 후속 결정 등록 후 작성자에게 질문
```

---

## 6. 금지 사항

### 6.1 도메인 용어 금지

- **본 시스템 용어 임의 변경 금지**. CLAUDE.md + 본 문서 3절의 한국어 용어 그대로
- **변화탐지 플랫폼 용어 차용 금지** ("오류분류 부여", "도엽 검수 완료 처리"). 본 시스템의 대응은 "분류 재지정", "검수 확정"
- **B 시스템(CityVision) 용어 차용 금지**
- **"재도화필요" 사용 금지** — 본 시스템은 "재검토 대상" 사용
- **"검수 실패" 사용 금지** — 본 시스템은 "분석 처리 오류" 사용
- **"변화탐지 항목" 사용 금지** — 본 시스템은 "검수 항목" 사용

### 6.2 시스템 정체성 침해 표현 금지

- 시스템이 품질을 "판정한다", "결정한다" 류 표현 금지
- 시스템이 "재도화필요"를 명령하는 듯한 표현 금지
- 본 시스템의 자동 분석 결과는 "1차 분류" 또는 "자동 분석 결과"로 표현
- 검수자의 판단이 최종임을 침해하는 표현 금지

### 6.3 시각 표현 금지

- 보라/연보라 액센트 (1.4절·1.5절 위반)
- 다크 모드
- 이모지
- 그라데이션 배경 (단순 단색 변화 외)
- font-semibold(600) 남용

### 6.4 기능·기술 금지

- **react-leaflet → OpenLayers 교체 금지**
- **MUI / Material UI / shadcn 무분별 도입 금지**. Tailwind만으로
- **localStorage / sessionStorage**: 사이드바 토글 같은 단순 UI 환경 설정 외 사용 금지
- **window.confirm / alert / prompt 금지**. 자체 모달 컴포넌트
- **inline style 신규 작성 금지**
- **자동 저장 금지** — 검수 인터랙션은 명시적 저장 버튼만
- **컴포넌트의 데이터 정적 import 직접 금지** — 모든 데이터 접근은 커스텀 훅 통해서만
- **TypeScript 도입 금지** — 옵션 B 결정에 따라 JavaScript (.jsx) 사용
- **Zustand 도입 금지** — Context + 커스텀 훅 패턴 (aerial-survey-manager 따름)
- **AG Grid / Radix UI / react-hot-toast 도입 금지** — HTML table + 자체 모달 + 자체 토스트

### 6.5 데이터 처리 금지

- **좌표계 혼동 금지**: 데이터 파일은 EPSG:5179/5186, 프론트는 EPSG:4326. 변환은 빌드 단계만
- **메인 스레드 차단 금지**: 권역당 1,500~2,500개 도엽 격자 또는 17,000+ 전국 처리 시 청크 분할 또는 인덱싱 필수
- **O(n²) 공간 연산 금지**: RBush 등 spatial index
- **자동 재실행이 검수자 변경을 보존하는 동작 금지**. 재실행 = 무조건 덮어쓰기

### 6.6 기능 범위 금지

- **수행업체용 화면 / 권한 분기 금지**. 검수자 1명 단일 사용자
- **재납품 영역 정합성 자동 검증 금지**. 검수자 판단에 위임
- **검수 항목 신규 추가 시 사각형·원·자유선 금지**. 다각형(폴리곤)만
- **별도 admin 라우트 신설 금지**. 본 문서 2.1의 4개 라우트 외 추가 금지

### 6.7 응답·문서 작성 시

- **추측으로 결정 사항 채우기 금지**. 9절(후속 결정)에 답이 없으면 9절에 추가 또는 작성자에게 질문
- **불필요한 화면 추가 금지**
- **와이어프레임 코드 그대로 복붙 금지**. 디자인 시스템 + 1.5절 변경 사항 반영 후 재작성

---

## 7. 기술 스택 결정 (옵션 B — aerial-survey-manager 통일)

| 영역 | 채택 | 비고 |
|---|---|---|
| 빌드 / 번들 | Vite 5.x | aerial 동일 |
| 프레임워크 | React 18 (**JavaScript .jsx**) | aerial 동일. TypeScript 사용 안 함 |
| 스타일 | Tailwind CSS 3.4+ | aerial 동일 |
| 클래스 헬퍼 | `clsx` + `tailwind-merge` | aerial 동일 |
| 라우팅 | **react-router (HashRouter)** | aerial과 다름. 본 시스템 도엽 컨텍스트 보존을 위해 유지 |
| 상태관리 | **React Context + 커스텀 훅** | aerial 동일. Zustand 사용 안 함 |
| 지도 | React-Leaflet 4.x + Leaflet | aerial 동일 |
| **COG 정사영상** | **georaster + georaster-layer-for-leaflet** | aerial 동일. COG 파일은 정적 서빙 가정 (도엽 단위 사전 분할). TiTiler 같은 동적 처리 서버 불필요 |
| 좌표계 | proj4js + EPSG:4326 (런타임) | aerial 패턴 차용 |
| 표 | **HTML table** | aerial 동일. AG Grid 사용 안 함 |
| 차트 | recharts | aerial 동일 |
| 토스트 | **자체 구현** | aerial 패턴. react-hot-toast 사용 안 함 |
| 다이얼로그 | **자체 모달 컴포넌트** | aerial 패턴. Radix UI 사용 안 함 |
| 아이콘 | lucide-react | aerial 동일 |
| 파일 업로드 | tus-js-client + S3MultipartUploader | aerial 패턴 (Phase 10) |
| 인증 | **AuthContext + JWT** | aerial 동일 (Phase 9) |
| 백엔드 통신 | `src/api/client.js` 패턴 | aerial 동일 (Phase 10) |
| 실시간 | setTimeout 시뮬레이션 (현 단계) | Phase 10에서 WebSocket/SSE 검토 |
| Linter | ESLint | 점진 도입 |
| 테스트 | Vitest + RTL | 핵심 컴포넌트부터 |

**aerial과 다른 한 가지**: react-router 유지. 본 시스템은 도엽 단위 작업이 핵심이라 URL 보존·북마크·새로고침 보존이 중요.

**현 단계는 정적 데이터 + 시뮬레이션 유지**가 명시 결정. 백엔드 도입은 Phase 10.

---

## 8. 마이그레이션 계획 (Phase 0~11)

각 Phase는 독립 검증 가능. 각 Phase의 정밀 명세·작업 분할·프롬프트는 **DEV_PLAN.md**에 통합되어 있다.

### Phase 0 — 기초 인프라
1. **Phase 0a**: Vite + React 18 + JavaScript 골격 + `@/` alias
2. **Phase 0b**: Tailwind 도입 + 권역 8색 토큰 + clsx/tailwind-merge
3. **Phase 0c**: ESLint + Prettier (점진 도입에 적합한 규칙)
4. **Phase 0d**: react-router HashRouter + 4개 라우트 골조
5. **Phase 0e**: Context + 커스텀 훅 도입 + 도메인 모델 + 더미 데이터 + 도엽 인접 인덱스 사전 생성

### Phase 1 — 디자인 시스템 적용
공통 컴포넌트 (Button, Card, Modal, Input, Badge, Tooltip, Tabs, Progress, EmptyState, Spinner) + lucide-react + 자체 토스트 + 자체 모달 다이얼로그.

### Phase 2 — 대시보드 마이그레이션 (시각만)
좌 사이드바 + 우 메인 + 정보 패널 3변형 + 통합 지도. 핵심 인터랙션 (드릴다운 + 양방향 동기화).

### Phase 3 — 대시보드 갭 채우기
검색·필터·정렬·페이지네이션·알림 벨·회차 카드 ⋮ 메뉴·다중 권역 비교 sub-view. 회차 재실행 단순 동작 (경고 없음).

### Phase 4 — 납품 접수 위저드 마이그레이션
모달 디자인 시스템 적용 + 단계별 흐름 + 도엽별 회차 자동 산출 + 파일 검증/실패 처리.

### Phase 5 — 도엽 상세 시각 마이그레이션
상단 툴바 + 좌(240) / 우(300) 패널 + 중앙 지도 골격. georaster 도입. 단축키 안내 UI. 4가지 도엽 이동 수단 UI 골조.

### Phase 6 — 도엽 상세 핵심 인터랙션 ★ 가장 큰 작업
- 검수 항목 클릭 → 지도 이동 + 마커 강조
- 분류 재지정
- 검수자 의견 입력
- 다각형 신규 추가 (leaflet-draw)
- 항목 삭제
- 명시적 저장 버튼 + 페이지 이탈 가드
- 검수 확정
- **검수자 verdict 오버라이드**
- 자동 재실행 시 덮어쓰기 경고 다이얼로그
- 항목 변경 이력 추적 + 도엽 단위 이력 패널
- 자동 재실행 후 안내 배너

### Phase 7 — 도엽 상세 부가 기능
다운로드 (Excel·PDF·SHP) + 회차 비교 (leaflet-side-by-side, 항목 상태 색상 차등) + 레이어 투명도 + 인접 도엽 이동 동작 + 도엽 검색·최근 도엽 동작 + 단축키 동작.

### Phase 8 — 시스템 설정 화면
`/settings` + 권역 마스터 + 업체 마스터 (N:M) + 운영 파라미터.

### Phase 9 — 인증 도입
로그인 화면 + AuthContext + JWT + 미인증 가드.

### Phase 9~10 사이 — 백엔드 인터페이스 정의 (별도 작업)
백엔드 팀과 API_CONTRACT.md 작성. Phase로 격상하지 않음.

### Phase 10 — 백엔드 연동
정적 → API 교체 + 분할 파일 자동 갱신 + 파일 업로드 실 처리 + WebSocket/SSE 검토 + DXF 다운로드 활성.

### Phase 11 — 운영 안정화
에러 추적 (Sentry) + 성능 모니터링 + 로깅·감사 + 백업·복구 + a11y.

각 Phase 약 1~2주 추정. **현 단계 우선순위는 Phase 0~7**.

---

## 9. 후속 결정 항목

본 문서 작성 시 모든 결정이 본문에 통합됨. 다음 항목은 향후 단계에서 결정 필요:

### 9.1 다중 사용자 도입 시
1. **검수 확정 변경 권한** — 다중 사용자 도입 시 "확정 변경"을 별도 권한으로 분리
2. **다중 검수자 협업** — 같은 도엽 동시 검수 시 락 / 충돌 / 병합 정책
3. **수행업체 시스템 진입 여부** — 자기 회차 결과 조회 화면 추가 여부
4. **사용자 등록·관리 화면** — 다중 사용자 확장 시 신설
5. **인증 강화** — ID/PW에서 SSO·정부 통합 인증으로 격상 시점

### 9.2 운영 진입 시
6. **회차 카드 ⋮ 메뉴 항목** — 현재 4개. 검수자 운영 후 피드백으로 추가/조정
7. **알림 카테고리·룰** — 회차 완료, 분석 처리 오류 외 어떤 이벤트를 알릴지
8. **PASS_THRESHOLD 변경 정책** — 운영 중 5% → 다른 값 변경 시 기존 회차 결과 재계산 여부
9. **재검토 대상 도엽의 후속 처리** — 검수 확정 후 어떻게 수행업체에 전달되는가 (별도 외부 워크플로우)

### 9.3 Phase 11 운영 안정화 시
10. **DXF 클라이언트 생성 라이브러리 가능성 재검토** — 현재는 Phase 10 백엔드 처리. 운영 중 검토.
11. **`sheet_threshold_exceeded` 알림 룰 정의** — 어떤 임계 시 발동하는지

작업 진행 중 새 결정 항목이 나올 때마다 본 절을 갱신.

---

## 10. 부록 — 참고 자료

- **DESIGN_SYSTEM.md** (동봉): 색·폰트·간격·컴포넌트 패턴 권위
- **CLAUDE.md** (동봉): Claude Code 작업 원칙 + 도메인 용어 사전
- **TECH_STACK_REFERENCE.md** (동봉): aerial-survey-manager 패턴 → 본 시스템 매핑 가이드
- **DEV_PLAN.md** (동봉): Phase별 정밀 명세 + Claude Code 프롬프트
- **DEV_LOG.md** (동봉): 진행 기록 (작업 시 갱신)
- **reference/demo.jsx** (프로젝트 하위): 시각 검증 데모 (참고용 — 코드 베이스로 사용 금지)
- **reference/siqms-deploy/** (프로젝트 하위): 와이어프레임 React 코드 (참고용)

문서 충돌 시 우선순위:
```
PROJECT_BRIEF.md  >  DESIGN_SYSTEM.md  >  CLAUDE.md  >  TECH_STACK_REFERENCE.md  >  DEV_PLAN.md
```

DESIGN_SYSTEM.md와 CLAUDE.md는 본 문서가 명시적으로 위임한 영역(시각 토큰 / 도메인 용어)에서만 우선. TECH_STACK_REFERENCE.md는 본 문서 7절을 보강하는 역할. DEV_PLAN.md는 본 문서 8절을 보강하는 역할.
