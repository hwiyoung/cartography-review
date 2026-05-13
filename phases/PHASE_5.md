# PHASE_5.md — 도엽 상세 시각

## 0. Phase 5 개요

**목적**: 도엽 상세 페이지의 시각·골격 마이그레이션. 툴바 + 좌(240) / 우(300) 패널 + 중앙 지도 + georaster + 4가지 이동 UI 골조 + 단축키 안내.

**사전 조건**: Phase 0 (9개 훅, 인접 인덱스, 검수 항목 더미) + Phase 1 (Tabs, Tooltip 등) 완료. Phase 2~4와 독립.

**종료 기준**: `/sheets/:sheetCode` 진입 시 시각 완성 + 검수 항목 마커 표시 + 4가지 이동 UI (UI만, 동작은 Phase 7).

**작업 단위**:
- 1. Phase 5a: SheetDetailPage 골격 + 상단 툴바
- 2. Phase 5b: 좌 패널 (레이어 토글 + 통계 + 판정 박스 + 단축키 안내)
- 3. Phase 5c: 중앙 지도 + GeoJSON 레이어 + georaster (정사영상)
- 4. Phase 5d: 우 패널 (검수 목록)
- 5. Phase 5e: 4가지 이동 UI 골조 (동작은 Phase 7)
- 6. Phase 5f: 자동 재실행 후 안내 배너 + verdict 두 표시

**시점 분리 명시**:
- 단축키: Phase 5b (안내 UI) → Phase 7 (동작)
- 4가지 이동: Phase 5e (UI) → Phase 7 (동작)
- 다운로드 메뉴: Phase 5a (메뉴 UI) → Phase 7 (생성)
- 회차 비교: 이번 Phase 없음 (Phase 7에서)

**Phase 5 회귀 검증**:
- [ ] Phase 0~4 동작 유지

---

## 1. Phase 5a — SheetDetailPage 골격 + 상단 툴바

**핵심**: 좌 240 + 우 300 + 중앙 flex. 상단 툴바 h-14에 "← 목록" + breadcrumb + 4 이동 도구(UI만) + 다운로드 메뉴(비활성) + 저장 + 검수 확정.

**프롬프트**:
```
Phase 4 완료, Phase 5a 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (도엽 상세 뷰 + 상단 툴바)을 다시 읽어주세요.

# 작업
1. src/pages/SheetDetailPage.jsx 골격:
   - useParams로 sheetCode 추출
   - useSearchParams로 from 쿼리 (이전 컨텍스트)
   - 레이아웃: 상단 툴바 h-14 + 본문 flex (좌 240 + 중앙 flex + 우 300)
   - 본문: h-[calc(100vh-3.5rem-3.5rem)] (헤더 + 툴바 빼고)

2. src/components/SheetDetail/Toolbar.jsx — 상단 툴바 h-14:
   - 좌측: "← 목록" 버튼 (Button ghost, lucide ArrowLeft):
     - 클릭 시 from 쿼리 파싱해서 대시보드 복귀 (예: from=R1.C1.2 → /?region=R1&company=C1&round=2)
   - 구분선 + breadcrumb: 권역 > 업체 > 회차 > 도엽 ID
   - 도엽 ID 옆 검수유형 배지 + 판정 배지 (verdict + reviewer_verdict)
   - 4 이동 도구 (UI만, Phase 7에서 동작):
     - ‹ › 회차 내 순차 이동 버튼 2개 (lucide ChevronLeft/Right)
     - ↑↓←→ 격자 4방향 이동 버튼 4개 (lucide ArrowUp/Down/Left/Right)
     - "도엽 검색 ▼" 드롭다운 트리거 (lucide Search)
     - "최근 도엽 ▼" 드롭다운 트리거 (lucide Clock)
   - 좌표계 라벨 "EPSG:4326" (작은 회색 텍스트)
   - 다운로드 메뉴 (lucide Download + DropdownMenu):
     - Excel 비활성 + "Phase 7에서 활성" 툴팁
     - PDF 비활성
     - SHP 비활성
     - DXF 비활성 + "Phase 10 후 활성" 툴팁
   - "변경사항 저장 (Ctrl+S)" 버튼 (Button primary, dirty=true 시만 표시)
   - "검수 확정" 버튼 (Button primary 또는 emerald 변형)

3. 임시 데이터 표시:
   - useSheet(sheetCode) + useInspectionItems(sheetCode) 호출
   - loading 시 Spinner
   - 본문 좌·중·우는 placeholder ("좌 패널", "지도", "우 패널")

# 금지
- 4 이동 도구 동작 (Phase 7)
- 다운로드 생성 동작 (Phase 7)
- 단축키 동작 (Phase 7)
- 인터랙션 (Phase 6)

# 핵심
- 툴바 h-14 (PROJECT_BRIEF 1.2절)
- "← 목록" 클릭 시 from 쿼리 정확히 파싱
- 4 이동 도구 UI만 (동작 없음)
- 다운로드 비활성 + 툴팁 명확

# 검증
- /sheets/{code}?from=R1.C1.2 진입 시 페이지 표시
- 좌 240 + 중앙 flex + 우 300 레이아웃
- 툴바 h-14
- "← 목록" 클릭 시 정확한 쿼리로 대시보드 복귀
- breadcrumb 표시 (권역 > 업체 > 회차 > 도엽)
- 4 이동 도구 시각 표시 (클릭 시 무동작 OK)
- 다운로드 메뉴 4개 비활성 + 툴팁
- verdict + reviewer_verdict 둘 다 배지 표시 (오버라이드 케이스)

각 파일 + 도엽 상세 진입 화면 보고.
```

---

## 2. Phase 5b — 좌 패널

**핵심**: 240px. 표시 항목 토글 + 검수 통계 + 판정 박스 + 재납품 안내 + 단축키 안내(정보만).

**사전 조건**: Phase 5a 완료.

**프롬프트**:
```
Phase 5a 완료, Phase 5b 진행합니다.

# 작업
1. src/components/SheetDetail/LeftPanel.jsx — 좌 패널 240:
   - bg-white border-r border-slate-200 flex flex-col overflow-y-auto
   - 섹션들 (각 섹션은 카드 또는 단순 div):

2. 섹션 1 — 표시 항목 토글:
   - 체크박스 형태 (자체 토글 또는 Input checkbox)
   - 항목:
     - 정사영상 (영상)
     - 기성 도화
     - 신규 도화
     - 검수 결과
       - 누락 (빨강 도트)
       - 초과 (초록 도트)
       - 묘사 (파랑 도트)
       - 이상없음 (회색 도트)
   - useState로 visibleLayers 관리
   - 변경 시 중앙 지도에 반영 (Phase 5c)

3. 섹션 2 — 검수 통계:
   - 도엽 내 항목 통계
   - 카드 4개: 전체 N / 누락 N / 초과 N / 묘사 N
   - useInspectionItems의 items.length 활용

4. 섹션 3 — 판정 박스:
   - 자동 분석 결과 (verdict) 배지
   - reviewer_verdict 있으면: "검수자 판단: 통과 (조정 사유: ...)" 별도 표시
   - 둘이 다를 경우 "(자동: 재검토 대상 / 검수자: 통과)" 명시
   - 우측 "verdict 조정" 버튼 (Phase 6에서 다이얼로그 동작 추가, 본 단계 비활성 또는 placeholder)

5. 섹션 4 — 재납품 안내 박스 (해당 도엽이 재납품인 경우):
   - bg-blue-50 border border-blue-100 rounded-md p-3 text-xs text-blue-700
   - "이 도엽은 N차 재납품입니다. 1차 결과는 회차 비교에서 확인 가능."
   - sheet_results의 round > 1 + insp_type === '재납품' 시 표시

6. 섹션 5 — 단축키 안내 (정보만, Phase 7에서 동작):
   - kbd 스타일 표시:
     - 1·2·3·4: 분류 토글
     - n·p: 항목 이동
     - Ctrl+Enter: 검수 확정
     - Ctrl+S: 저장
   - "Phase 7 후 동작" 안내 (선택)

# 금지
- verdict 조정 다이얼로그 동작 (Phase 6)
- 단축키 실제 동작 (Phase 7)
- 표시 항목 토글의 지도 반영 (Phase 5c에서 통합)

# 핵심
- 판정 박스에 verdict + reviewer_verdict 둘 다 명시
- 재납품 도엽은 안내 박스 표시
- 단축키는 안내 UI만

# 검증
- 좌 패널 240 폭
- 표시 항목 토글 5종 (영상/기성/신규/검수 결과/세부 분류)
- 검수 통계 4 카드
- 판정 박스 (verdict 오버라이드 케이스 둘 다 표시)
- 재납품 도엽 진입 시 안내 박스 표시
- 단축키 안내 (정보만)

verdict 오버라이드 케이스 진입 화면 + 재납품 도엽 진입 화면 보고.
```

---

## 3. Phase 5c — 중앙 지도 + GeoJSON 레이어 + georaster

**핵심**: react-leaflet + 도엽 외 1km 패딩 컨텍스트 + 검수 항목 마커 (Canvas ↔ divIcon 줌 임계 17) + georaster 정사영상.

**사전 조건**: Phase 5b 완료. 와이어프레임 GeoJSON이 public/data/에 있음 (Phase 0e).

**프롬프트**:
```
Phase 5b 완료, Phase 5c 진행합니다.

먼저 다음을 다시 읽어주세요:
- PROJECT_BRIEF.md 2.2.3절 (중앙 지도)
- TECH_STACK_REFERENCE.md 6절 (georaster 패턴)

# 작업
1. src/components/SheetDetail/CenterMap.jsx — react-leaflet:
   - props: sheet, items, visibleLayers
   - sheet.bbox로 fitBounds + 1km 패딩
   - canvas 렌더러

2. 기성 도화 GeoJSON 레이어 (visibleLayers.existing):
   - public/data/existing/{sheetCode}.geojson fetch
   - 회색 라인 (slate-400)

3. 신규 도화 GeoJSON 레이어 (visibleLayers.new):
   - public/data/new/{sheetCode}.geojson fetch
   - 검은 라인 (slate-700)

4. 검수 마커 (visibleLayers.results):
   - useInspectionItems의 items에서 geometry 표시
   - 분류별 색 (CLASS_MAP의 color)
   - 줌 < 17: Canvas 렌더 (성능, 작은 점)
   - 줌 ≥ 17: divIcon (큰 마커, 클릭 가능)
   - is_deleted 항목은 숨김 (다음 Phase에서 표시 옵션 검토)

5. src/components/SheetDetail/OrthoCogLayer.jsx — georaster:
   - props: sheetCode, visible, opacity
   - TECH_STACK_REFERENCE 6절 패턴:
     - 동적 import (georaster, georaster-layer-for-leaflet)
     - parseGeoraster(url, { useWebWorker: true })
     - GeoRasterLayer({ georaster, opacity, resolution: 256 })
   - 본 단계 cogUrl: 정적 경로 `/data/ortho/{sheetCode}.tif` 직접 (실제 파일 없으면 mock 색 배경)
   - mock 색 배경: 정사영상 파일 없으면 div로 배경색 (linear-gradient slate)
   - 컴포넌트 unmount 시 layer 정리

6. proj4 설정 (TECH_STACK_REFERENCE 6.4절):
   - src/lib/proj4-setup.js 작성
   - EPSG:5179, EPSG:5186 정의
   - window.proj4 = proj4
   - main.jsx에서 1회 import

7. 도엽 외 1km 패딩 영역 컨텍스트 (PROJECT_BRIEF 2.2.3절):
   - 회색 점 (slate-300, opacity 0.3)
   - 인접 도엽들의 일부 검수 항목 표시 (선택)

# 핵심 (TECH_STACK_REFERENCE 6.3절)
- COG 파일은 정적 서빙 가정 (TiTiler 의존 없음)
- 본 단계는 mock으로 충분 (실제 COG 파일 없으면 색 배경)
- georaster 동적 import + Range Request

# 금지
- 검수 항목 클릭 인터랙션 (Phase 6)
- 다각형 그리기 도구 (Phase 6)
- 회차 비교 분할 뷰 (Phase 7)
- proj4 런타임 변환 (빌드 단계만)

# 검증
- /sheets/{code} 진입 시 지도 표시 + bbox 줌
- 좌 패널 표시 항목 토글 → 지도 레이어 반영
- 기성/신규 GeoJSON 레이어 시각
- 검수 마커 분류별 색
- 줌 17 임계로 Canvas ↔ divIcon 전환
- 정사영상 mock 배경 또는 실제 georaster 렌더
- 도엽 외 1km 패딩 컨텍스트 (회색 점)

각 파일 + 지도 화면 보고.
```

---

## 4. Phase 5d — 우 패널 (검수 목록)

**핵심**: 300px. 헤더 "검수 목록 (N)" + 필터 칩 + 항목 리스트.

**사전 조건**: Phase 5c 완료.

**프롬프트**:
```
Phase 5c 완료, Phase 5d 진행합니다.

# 작업
1. src/components/SheetDetail/RightPanel.jsx — 우 패널 300:
   - bg-white border-l border-slate-200 flex flex-col overflow-hidden
   - 헤더 + 필터 + 리스트 + 푸터

2. 헤더:
   - "검수 목록 (N)" — N은 visibleLayers 적용 후 항목 수
   - 우측 정렬 토글 (선택, 기본 ID 순) — Phase 7에서 본격

3. 필터 칩 (Phase 3a의 FilterChips 변형 또는 자체):
   - 전체 / 누락 / 초과 / 묘사 / 이상없음
   - 활성 칩만 우측 리스트에 표시

4. 항목 리스트:
   - 각 항목 카드 (border-b border-slate-100 p-3):
     - ID + 분류 라벨 배지 (CLASS_MAP 색)
     - 면적 (m²)
     - 검토됨 표시 (reviewer_class !== null 시 체크 아이콘)
     - reviewer_memo 미리보기 (있으면 1줄)
   - is_deleted 항목 숨김 (또는 회색)
   - 검수 항목 클릭 인터랙션은 Phase 6

5. 푸터:
   - Excel 버튼 (비활성 + Phase 7 툴팁)
   - PDF 버튼 (비활성 + Phase 7 툴팁)

# 금지
- 항목 클릭 → 지도 panTo (Phase 6)
- 인플레이스 편집 (Phase 6)
- Excel/PDF 생성 (Phase 7)

# 핵심
- 우 패널 300 폭
- 필터 칩으로 분류별 표시
- 항목 카드 시각만 (인터랙션 없음)

# 검증
- 우 패널 300 폭
- 헤더 "검수 목록 (N)" 정확
- 필터 칩 5종
- 항목 카드 시각 (분류 색, 면적, 검토됨, 메모 미리보기)
- 푸터 Excel/PDF 비활성

각 파일 + 우 패널 화면 보고.
```

---

## 5. Phase 5e — 4가지 이동 UI 골조

**핵심**: ‹ ›, ↑↓←→, 도엽 검색 드롭다운, 최근 도엽 드롭다운 — UI만. 동작은 Phase 7.

**사전 조건**: Phase 5d 완료.

**프롬프트**:
```
Phase 5d 완료, Phase 5e 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (4 이동 도구)을 다시 읽어주세요.

# 작업
1. ‹ › 순차 이동 버튼:
   - useSheetHistory 또는 회차 내 도엽 목록에서 현재 도엽 인덱스 계산
   - 이전 도엽 / 다음 도엽 표시 (툴팁)
   - **동작은 Phase 7** — 본 단계는 클릭 시 토스트 "Phase 7에서 활성"

2. ↑↓←→ 격자 4방향:
   - useAdjacentSheets(sheetCode) 호출 (Phase 0e)
   - 인접 도엽 코드 표시 (툴팁: "북쪽: 36701056")
   - 인접 도엽 없으면 비활성
   - **동작은 Phase 7**

3. "도엽 검색 ▼" 드롭다운:
   - 클릭 시 드롭다운 표시
   - Input + 자동완성 결과 (useSheetSearch)
   - **결과 클릭 동작은 Phase 7** — 본 단계는 결과 표시만

4. "최근 도엽 ▼" 드롭다운:
   - useRecentSheets()로 최근 본 도엽 5~10개
   - **결과 클릭 동작은 Phase 7**
   - 본 단계 효과: 도엽 진입 시 useRecentSheets().add(sheetCode) 호출 (이력 자동 누적)

# 금지
- 실제 이동 동작 (Phase 7)
- localStorage로 최근 도엽 저장 (in-memory만)

# 핵심
- 4 이동 도구 UI 완성 (드롭다운, 툴팁, 시각)
- 동작은 Phase 7. 본 단계 클릭 시 토스트 "Phase 7에서 활성"
- useRecentSheets.add는 본 단계에서 동작 (도엽 진입 시 자동 누적)

# 검증
- ‹ › 버튼 시각 + 툴팁 (이전/다음 도엽 코드)
- ↑↓←→ 4방향 + 인접 도엽 코드 툴팁 + 인접 없으면 비활성
- "도엽 검색" 드롭다운 + 자동완성 결과 표시
- "최근 도엽" 드롭다운 + 최근 5~10개 표시
- 도엽 진입 시 최근 도엽에 자동 추가 (다른 도엽 진입 후 확인)

각 파일 + 4 이동 UI 화면 보고.
```

---

## 6. Phase 5f — 자동 재실행 후 안내 배너 + verdict 두 표시

**핵심**: 자동 재실행 발생 후 검수자가 도엽 상세 진입 시 안내 배너 표시 (PROJECT_BRIEF 2.2.3절). verdict와 reviewer_verdict가 다를 때 둘 다 명확히 표시.

**사전 조건**: Phase 5e 완료. Phase 0e 더미에 InspectionHistory의 auto_overwrite 케이스 있음.

**프롬프트**:
```
Phase 5e 완료, Phase 5f 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (자동 재실행 후 안내 배너)과 3.7절 (InspectionHistory의 auto_overwrite)을 다시 읽어주세요.

# 작업
1. src/components/SheetDetail/AutoOverwriteBanner.jsx:
   - 도엽 상세 진입 시 InspectionHistory 조회 (useSheetHistory 또는 별도 훅)
   - 가장 최근 항목이 auto_overwrite 액션이고 그 시점 이후 검수자가 보지 않은 경우 표시
   - 띠 (헤더 바로 아래): bg-amber-50 border-amber-200 text-amber-700 px-4 py-2 text-sm
   - 메시지: "이 도엽은 [날짜]에 자동 재실행되었습니다. 이전 검수자 변경 N건은 덮어쓰기되었습니다."
   - 우측 액션:
     - "이력 보기" 버튼 → 이력 패널 열기 (Phase 6에서 본격, 본 단계는 placeholder 또는 토스트)
     - X 닫기 버튼

2. 닫기 정책:
   - X 클릭 시 in-memory 닫기 (localStorage 안 씀)
   - "이력 보기" 클릭 후 닫기

3. SheetDetailPage에 AutoOverwriteBanner 통합:
   - 툴바 아래, 본문 위
   - 더미 데이터에서 auto_overwrite 케이스 도엽 진입 시 표시 확인

4. 좌 패널 판정 박스 정밀화 (Phase 5b 보강):
   - verdict와 reviewer_verdict 다를 때 명확한 시각:
     - "자동 분석: 재검토 대상" (작은 회색 텍스트)
     - "검수자 판단: 통과" (큰 강조)
     - "(조정 사유: 오인식 5건 제외 후 실질 오류율 2.8%)" — reviewer_verdict_reason
   - 같으면 단일 verdict만 표시

# 금지
- localStorage로 배너 닫힘 상태 저장 (in-memory)
- 이력 보기 패널 본격 구현 (Phase 6)
- verdict 조정 동작 (Phase 6)

# 핵심
- 더미 데이터 auto_overwrite 케이스가 본 Phase에서 시각 검증됨
- verdict와 reviewer_verdict 둘 다 표시할 때 명확한 시각

# 검증
- auto_overwrite 케이스 도엽 진입 시 배너 표시
- 배너 메시지 정확 (날짜, 변경 건수)
- "이력 보기" 클릭 시 placeholder 동작
- X 닫기 시 배너 사라짐
- 다른 도엽 진입 후 다시 돌아오면 배너 다시 표시 (in-memory만)
- verdict 오버라이드 케이스 좌 패널 판정 박스 정확

Phase 5 전체 완료 신호로:
- 6 sub-phase 모두 동작
- 회귀 검증 (Phase 0~4)

각 파일 + 배너 표시 화면 + verdict 정밀화 화면 보고.
```

---

## 7. Phase 5 종료 신호

6 sub-phase 통과 + 회귀 검증:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. Phase 6 시작 (가장 큰 Phase)
