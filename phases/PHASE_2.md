# PHASE_2.md — 대시보드 마이그레이션 (시각만)

## 0. Phase 2 개요

**목적**: 와이어프레임 DashView를 운영 시스템으로 마이그레이션. 시각·기본 인터랙션까지 (검색·필터·알림은 Phase 3).

**사전 조건**: Phase 0 (9개 훅 + 더미) + Phase 1 (13개 컴포넌트) 완료.

**종료 기준**: 권역 → 업체 → 회차 → 도엽 클릭 흐름 동작 + URL 쿼리 보존 + 도엽 결과 표 행 클릭 → 도엽 상세 진입 (placeholder) + 17,000+ 도엽 격자 성능 검증.

**작업 단위**:
- 1. Phase 2a: DashboardPage 골격 + URL 쿼리 동기화 + react-leaflet 도입
- 2. Phase 2b: RegionGrid (8 카드 + 토글)
- 3. Phase 2c: CompanyList + DeliveryList (드릴다운 + 회차 혼재)
- 4. Phase 2d: UnifiedMap (한국 지도 + 도엽 격자)
- 5. Phase 2e: DefaultInfoPanel + RegionInfoPanel
- 6. Phase 2f: RoundInfoPanel + 행 클릭 진입 + 단일 도엽 요약 카드

**Phase 2 회귀 검증**:
- [ ] Phase 0 라우트 + Phase 1 컴포넌트 정상 사용

**시나리오 검증** (Phase 2 종료 시):
1. 대시보드 진입 → 권역 8 카드 + DefaultInfoPanel
2. R1 클릭 → RegionInfoPanel + UnifiedMap fitBounds
3. C1 클릭 → DeliveryList 표시
4. 회차 클릭 → RoundInfoPanel (도엽 표 + verdict 오버라이드 표시)
5. 표 행 클릭 → 도엽 상세 라우트 진입 (placeholder)
6. URL 새로고침 → 모든 선택 상태 복원

---

## 1. Phase 2a — DashboardPage 골격 + URL 쿼리 동기화

**핵심**: 좌 사이드바 360px + 우 메인 flex. URL 쿼리만 사용 (localStorage 금지). 권역 변경 시 하위 자동 리셋.

**프롬프트**:
```
Phase 1 완료, Phase 2a 진행합니다.

먼저 PROJECT_BRIEF.md 2.1절 (라우팅 + URL 쿼리)과 2.2.1절 (대시보드 화면 구조)을 다시 읽어주세요.

# 작업
1. npm install react-leaflet leaflet
2. src/styles.css에 @import 'leaflet/dist/leaflet.css' 추가

3. src/pages/DashboardPage.jsx 골격:
   - 좌 사이드바 360 + 우 메인 flex: flex h-[calc(100vh-3.5rem)]
   - 좌: w-[360px] bg-white border-r border-slate-200 flex-shrink-0 flex flex-col overflow-hidden
   - 우: flex-1 overflow-auto p-6 bg-slate-50

4. src/hooks/useDashboardSelection.js:
   - useSearchParams 활용
   - return: { regionId, companyId, deliveryId, sheetCode, setRegion, setCompany, setDelivery, setSheet, clear }
   - 권역 변경 시 하위 (업체·회차·도엽) 자동 리셋
   - 업체 변경 시 회차·도엽 자동 리셋

5. DashboardPage에 useDashboardSelection() + 임시 표시:
   - 좌: 임시 R1~R5 버튼
   - 우: 디버그 표시 + 임시 react-leaflet 지도 (한국 중심 lat 36.5, lng 127.5)

6. Phase 1 컴포넌트 데모는 별도 라우트 또는 본 페이지 하단 유지 (다음 묶음에서 정리)

# URL 쿼리 정책
/?region=R1
/?region=R1&company=C1
/?region=R1&company=C1&round=2
/?region=R1&company=C1&round=2&sheet=36701066
/sheets/36701066?from=R1.C1.2

# 금지
- 실제 컴포넌트 (RegionGrid 등) — 다음 묶음
- 알림 벨, 검색바 (Phase 3)
- 정보 패널 3변형 (다음 묶음들)
- 도엽 격자 렌더 (Phase 2d)
- localStorage로 선택 상태 저장 (URL 쿼리만)

# 핵심
- 좌 사이드바 360 고정
- localStorage 절대 금지
- 권역 변경 시 하위 자동 리셋

# 검증
- 360 + flex 레이아웃
- AppLayout + 본 페이지 결합
- useDashboardSelection 동작
- 임시 R1~R5 클릭 시 URL 갱신
- URL 직접 입력 시 selection 복원
- 권역 변경 시 하위 자동 리셋
- 지도 표시 (한국 중심)
- leaflet CSS 로드

URL 직접 입력 복원 동작 확인 필수.
```

---

## 2. Phase 2b — RegionGrid

**핵심**: 권역 8개 카드 2열 그리드. 토글 선택. regionStats가 verdict 오버라이드 정확 처리.

**사전 조건**: Phase 2a 완료.

**프롬프트**:
```
Phase 2a 완료, Phase 2b 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.1절 (좌 사이드바 권역 카드)을 다시 읽어주세요.

# 작업
1. src/components/Dashboard/RegionGrid.jsx:
   - props: regions (REGIONS 배열), selectedRegionId, onSelect, regionStats
   - 2열 그리드 (grid grid-cols-2 gap-2)
   - 각 카드 (Card padding=3, hoverable):
     - 좌상단 권역 색 도트 8px + 권역 이름 (font-bold text-sm)
     - 통계: 납품 N/M, 통과율 NN.N%
     - 미니 진행률 바 (Progress, 권역 색)
   - 선택 카드: ring-2 ring-{권역색}-500 border-{권역색}-300 (colors.js 정적 클래스)
   - 클릭 시 onSelect(regionId). 같은 권역 재클릭 → onSelect(null) (토글 해제)

2. src/components/Dashboard/SidebarSection.jsx:
   - props: title, count (선택), actions (선택), children
   - 헤더: px-4 py-3 border-b border-slate-100 flex items-center justify-between

3. DashboardPage 통합:
   - 좌 사이드바 본문 (스크롤 가능)
   - SidebarSection "권역 (8)" 안에 RegionGrid

4. regionStats 계산 (useMemo로 캐싱):
   - useProjects()의 projects를 권역별로 가공
   - reviewer_verdict가 있으면 우선 사용, 없으면 verdict
   - return { totalSheets, deliveredSheets, passCount, passRate }

5. 임시 R1~R5 버튼 제거. RegionGrid가 단일 진입점

# 금지
- 권역 ⋮ 메뉴
- 권역 검색·필터 (Phase 3)
- 다중 권역 선택 (Phase 3)
- 권역별 더 상세 통계 (Phase 3)

# 핵심
- 권역 색은 colors.js 정적 클래스 활용
- regionStats 계산 시 reviewer_verdict 우선 (PROJECT_BRIEF 3.3절)
- 카드 토글 (재클릭 해제)

# 검증
- 8개 카드 2열
- 권역 색 도트 + 이름 + 통계 + 진행률
- 호버 시 shadow-md
- 클릭 시 ring + URL 갱신
- 재클릭 토글 해제
- regionStats가 verdict 오버라이드 정확 처리
- 인접 권역 색 식별 (sky/indigo, cyan/teal, lime/yellow, rose/pink)

verdict 오버라이드 케이스 화면 확인 필수.
```

---

## 3. Phase 2c — CompanyList + DeliveryList (회차 혼재)

**핵심**: 권역 → 업체 → 회차 드릴다운. **회차 혼재 정확 표시** (PROJECT_BRIEF 3.3절 도엽별 회차 누적).

**사전 조건**: Phase 2b 완료.

**프롬프트**:
```
Phase 2b 완료, Phase 2c 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.1절 (CompanyList, DeliveryList)과 3.3절 (Delivery + 도엽별 회차 누적)을 다시 읽어주세요.

# 작업
1. src/components/Dashboard/CompanyList.jsx:
   - props: companies, selectedCompanyId, onSelect, companyStats
   - 권역 선택 시에만 표시
   - SidebarSection "업체 (N)" 안에
   - 각 업체 카드 (Card padding=3, hoverable): 업체명 + 회차 수 + 통과율
   - 토글 선택 (RegionGrid 패턴)

2. src/components/Dashboard/DeliveryList.jsx:
   - props: deliveries, selectedDeliveryId, onSelect, expandedDeliveryId, onExpand
   - 업체 선택 시에만 표시
   - SidebarSection "회차 (N)" 안에
   - 각 회차 카드:
     - 헤더: 날짜 + 검수유형 배지 + 처리 상태 배지
     - 회차 혼재 처리: sheet_results의 round 다양 시 검수유형 배지 "혼재"
     - 헤더 클릭 시 토글 선택
     - 우 펼침 화살표 (ChevronDown/Up) — 펼치면 도엽별 round 빠른 미리보기

3. 검수유형 배지 결정:
   - 모든 도엽 같은 insp_type → 그 타입 배지 (최초 납품 / 재납품)
   - 다양 → "혼재" 배지 (slate)

4. 처리 상태 배지: ROUND_STATUS 클래스 (진행중 amber / 완료 emerald / 분석 처리 오류 red)

5. DashboardPage 통합 (URL 쿼리에 따라 자동):
   - regionId only → RegionGrid만
   - regionId + companyId → RegionGrid + CompanyList
   - regionId + companyId + round → + DeliveryList

# 회차 카드 펼침 시 도엽 표 (간단)
도엽       회차  유형        오류율  판정
36701066  2차   재납품      3.4%    통과
36701076  2차   재납품      1.8%    통과
36701085  1차   최초 납품   6.2%    재검토 대상 (검수자 조정: 통과)

# 금지
- 회차 카드 ⋮ 메뉴 (Phase 3)
- 회차 검색·정렬 (Phase 3)
- 페이지네이션 (Phase 3)
- 도엽 표 행 클릭 (Phase 2f의 RoundInfoPanel에서)

# 핵심
- 도엽별 회차 누적: 1 batch에 도엽마다 다른 round/insp_type 가능
- 검수유형 배지 자동 결정 (단일 vs 혼재)
- verdict 오버라이드 케이스 도엽 표에 명확히

# 검증
- 권역 선택 후 CompanyList
- 업체 클릭 시 토글 + URL
- 업체 선택 후 DeliveryList
- 검수유형 배지 (단일 vs 혼재)
- 펼침 시 도엽별 round 표
- 헤더 클릭 시 토글 + URL
- verdict 오버라이드 도엽 표 정확

회차 혼재 케이스 화면 + verdict 오버라이드 케이스 화면 보고.
```

---

## 4. Phase 2d — UnifiedMap

**핵심**: 한국 지도 + 권역 boundary + 도엽 격자. **17,000개 동시 렌더 절대 금지** (PROJECT_BRIEF 6.5절). 권역 선택 시에만 ~2,500개. canvas 렌더러 필수.

**사전 조건**: Phase 2c 완료.

**프롬프트**:
```
Phase 2c 완료, Phase 2d 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.1절 (통합 지도)과 6.5절 (메인 스레드 차단 금지)을 다시 읽어주세요.

# 작업
1. src/components/Dashboard/UnifiedMap.jsx:
   - props: selectedRegionId, selectedCompanyId, selectedDeliveryId, onRegionClick, onSheetClick
   - react-leaflet MapContainer + 한국 중심 (lat 36.5, lng 127.5)
   - Card 컨테이너 (hoverable=false, padding=0): 높이 500px

2. 권역 GeoJSON 레이어:
   - public/data/regions.geojson fetch
   - <GeoJSON> 렌더
   - style: 권역 색 보더 + 채움 opacity 0.1
   - 클릭 시 onRegionClick(regionId)
   - 선택 권역만 채움 강조 (opacity 0.3)

3. 도엽 격자 레이어 (선택 권역 있을 때만):
   - public/data/sheets/{권역명} 권역.geojson fetch
   - 도엽별 polygon. 색은 sheet_results의 reviewer_verdict || verdict:
     - 통과 → emerald
     - 재검토 대상 → amber
     - 미납품 → 회색 점선
   - 클릭 시 onSheetClick(sheetCode) (URL 갱신)
   - canvas 렌더러 필수 (renderer={L.canvas()})

4. 자동 fitBounds:
   - 선택 권역 변경 시 권역 bbox로 줌
   - 선택 도엽 변경 시 도엽 bbox로 줌 (선택)

5. DashboardPage 통합:
   - 우 메인 상단에 UnifiedMap (높이 500)

# 성능 핵심 (PROJECT_BRIEF 6.5절)
- 권역 미선택: 8 boundary만 (가벼움)
- 권역 선택: 그 권역 ~2,500 도엽. canvas 렌더러
- 17,000개 동시 렌더 절대 금지

# 금지
- 정사영상 표시 (Phase 5)
- 도엽 호버 미리보기 (Phase 3 검토)
- 다중 권역 비교 (Phase 3)
- 17,000개 전국 도엽 동시 렌더

# 핵심 (위반 시 작업 무효)
- 권역 선택 시에만 그 권역 도엽 렌더
- canvas 렌더러 필수
- 도엽 색은 reviewer_verdict 우선

# 검증
- 미선택 시 8 boundary
- 권역 클릭 시 RegionGrid 동기화 + fitBounds
- 권역 선택 시 그 권역 도엽만
- 도엽 색 정확 (verdict 기준)
- verdict 오버라이드 도엽이 reviewer_verdict 색
- 도엽 클릭 시 URL 갱신
- canvas 렌더러
- UI 응답성 유지

권역 미선택/선택 두 상태 화면 + 성능 측정 결과 보고.
```

---

## 5. Phase 2e — DefaultInfoPanel + RegionInfoPanel

**핵심**: 권역 미선택 시 전국 통계 + 권역 선택 시 권역 통계. 자동 교체.

**사전 조건**: Phase 2d 완료.

**프롬프트**:
```
Phase 2d 완료, Phase 2e 진행합니다.

# 작업
1. src/components/Dashboard/DefaultInfoPanel.jsx:
   - 권역 미선택 시 우 메인 하단
   - 4 통계 카드: 총 도엽 / 납품 도엽 / 통과 도엽 / 평균 오류율
   - 권역별 진행률 막대 차트 (recharts):
     - 가로 바, 8개 권역
     - 각 막대 권역 색 (REGIONS hex)

2. src/components/Dashboard/RegionInfoPanel.jsx:
   - 권역 선택 + 업체 미선택 시
   - 4 통계 카드 (권역 한정)
   - 업체별 회차 타임라인:
     - 권역의 모든 업체 좌측 나열
     - 각 업체별 회차 시간순 가로 배치 (작은 카드)
     - 회차 카드 클릭 시 자동으로 CompanyList + DeliveryList 선택 (URL 갱신)

3. recharts 설치: npm install recharts

4. DashboardPage 우 메인 자동 교체:
   - region null + company null → DefaultInfoPanel
   - region 있음 + company null → RegionInfoPanel
   - region + company → (Phase 2f의 RoundInfoPanel)

# 통계 캐싱
useMemo로. projects 변경 안 되면 재계산 안 함.

# 금지
- 권역 비교 차트 (Phase 3)
- 인터랙티브 차트 변경 (필터링) — 본 단계 정적
- 회차 타임라인 ⋮ 메뉴 (Phase 3)

# 핵심
- recharts 기본 색 blue-600
- 권역별 막대 색은 REGIONS hex
- 통계 useMemo 캐싱
- verdict 오버라이드 정확 반영

# 검증
- 미선택 시 DefaultInfoPanel + 4 통계 + 막대 차트
- 권역 선택 후 자동 RegionInfoPanel 교체
- 4 통계 (권역 한정)
- 업체별 회차 타임라인
- 회차 클릭 시 좌 사이드바 자동 동기화

두 상태 화면 보고.
```

---

## 6. Phase 2f — RoundInfoPanel + 행 클릭 진입

**핵심**: 회차 통계 5 카드 (검수 확정 N/M 포함) + 도엽 결과 표 + **행 클릭 진입** + 단일 도엽 요약 카드.

**사전 조건**: Phase 2e 완료.

**프롬프트**:
```
Phase 2e 완료, Phase 2f 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.1절 (RoundInfoPanel + 도엽 진입), 3.3절 (sheet_results), 4.2절 (검수 확정 정책)을 다시 읽어주세요.

# 작업
1. src/components/Dashboard/RoundInfoPanel.jsx:
   - 권역 + 업체 + 회차 선택 시
   - 회차 통계 5 카드: 납품 / 통과 / 재검토 대상 / 평균 오류율 / 검수 확정 N/M
   - 도엽 결과 표 (Phase 1d Table 활용):
     - 컬럼: 도엽 / 회차 / 검수유형 / 오류율 / 판정 / 검수자 판단 / 확정
     - 검수유형 배지 (도엽별 round/insp_type — 회차 혼재 시 다양)
     - 판정: verdict 그대로 (자동 분석)
     - 검수자 판단: reviewer_verdict 있으면 표시 + "(조정)", 없으면 "—"
     - 확정: reviewer_confirmed=true면 체크 아이콘
     - 행 클릭 → 도엽 상세 진입 (navigate(`/sheets/${sheetCode}?from=R1.C1.2`))
     - 행 호버 시 cursor-pointer + bg-slate-50

2. src/lib/round-stats.js:
   - calcRoundStats(delivery) — 5 통계 + 검수 확정 진행률

3. DashboardPage 통합:
   - region + company + round → RoundInfoPanel

4. 단일 도엽 요약 카드:
   - URL &sheet=36701066 있을 때 우 메인 상단
   - 도엽 ID + 검수유형 배지 + 판정 배지 (verdict + reviewer_verdict 둘 다)
   - 오류율 + 검수 항목 수
   - "상세 보기 →" 버튼 → 도엽 상세 라우트
   - X 버튼으로 닫기 (URL에서 sheet 제거)

# 도엽 진입 두 경로 (PROJECT_BRIEF 2.2.1절)
- 행 클릭 → 즉시 도엽 상세 (가장 빠른 경로)
- 지도 도엽 클릭 → 단일 카드 → "상세 보기" → 도엽 상세

# 금지
- 도엽 표 정렬·필터 (Phase 3)
- 다운로드 버튼 (Phase 7)

# 핵심
- 행 클릭 진입은 PROJECT_BRIEF 2.2.1절 결정
- from 쿼리 파라미터로 이전 컨텍스트 보존
- verdict와 reviewer_verdict 둘 다 표시
- 검수 확정 진행률 5번째 통계 카드
- 도엽 상세 페이지는 Phase 5에서. 본 단계는 라우트 이동만

# 검증
- 권역+업체+회차 선택 시 RoundInfoPanel
- 5 통계 카드
- 도엽 표 컬럼 정확
- 회차 혼재 도엽이 각자 round/insp_type 정확
- verdict 오버라이드 도엽이 두 verdict 정확
- 행 클릭 → 도엽 상세 (/sheets/{code}?from=R1.C1.2)
- 지도 도엽 클릭 → 단일 카드
- 단일 카드 "상세 보기" 동작
- 단일 카드 X 닫기

Phase 2 전체 완료 신호로:
- 시나리오 검증 6단계 모두 통과
- 회귀 검증 (Phase 0·1 동작 유지)

verdict 오버라이드 케이스 화면 + 두 진입 경로 동작 보고.
```

---

## 7. Phase 2 종료 신호

Phase 2a~2f 통과 + 시나리오 6단계 통과:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. Phase 3 시작
