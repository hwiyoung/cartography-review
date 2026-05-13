# PHASE_3.md — 대시보드 갭 채우기

## 0. Phase 3 개요

**목적**: Phase 2 시각·기본 인터랙션 위에 검색·필터·정렬·페이지네이션·알림·⋮메뉴·다중 권역 비교·재실행 단순 동작 추가. 17,000개 도엽 + 수십 회차 환경에서 효율적 모니터링.

**사전 조건**: Phase 2 완료.

**종료 기준**: 검수자가 도엽 코드 검색·필터링·알림으로 새 완료 인지·재실행·권역 2~3개 비교 가능.

**작업 단위**:
- 1. Phase 3a: SearchBar + FilterChips + SortToggle
- 2. Phase 3b: 페이지네이션 ("더 보기")
- 3. Phase 3c: NotificationBell + NotificationPanel
- 4. Phase 3d: 회차 카드 ⋮ 메뉴 + 재실행 단순 동작
- 5. Phase 3e: 다중 권역 비교 sub-view (별도 라우트 아님)

**시점 분리 명시**:
- 회차 재실행: Phase 3d (단순 동작) → **Phase 6 (사전 경고 다이얼로그 보강)**

**Phase 3 회귀 검증**:
- [ ] Phase 2 시나리오 6단계 동작 유지

---

## 1. Phase 3a — SearchBar + FilterChips + SortToggle

**핵심**: 검색 디바운스 300ms. 필터 칩에 "혼재" 옵션 (도엽별 회차 누적 핵심 케이스). 결과 0건 시 EmptyState.

**프롬프트**:
```
Phase 2 완료, Phase 3a 진행합니다.

# 작업
1. src/components/Dashboard/SearchBar.jsx:
   - 좌 사이드바 최상단
   - 통합 검색 (도엽 코드·권역명·업체명·접수번호)
   - 디바운스 300ms 후 useState 갱신
   - lucide Search 아이콘 + Input

2. src/components/Dashboard/FilterChips.jsx:
   - SearchBar 아래
   - 필터 칩 행:
     - 회차 상태: 전체 / 진행중 / 완료 / 분석 처리 오류
     - 검수유형: 전체 / 최초 납품 / 재납품 / 혼재
     - 기간: 전체 / 최근 7일 / 최근 30일
   - 칩 (Badge variant 활용 + 클릭 가능):
     - 활성: bg-blue-600 text-white
     - 비활성: bg-slate-100 text-slate-600 hover:bg-slate-200

3. src/components/Dashboard/SortToggle.jsx:
   - DeliveryList 헤더에 위치
   - 옵션: 최신순 / 오래된순 / 오류율 높은순
   - 드롭다운 또는 토글 버튼

4. src/hooks/useFilteredDeliveries.js:
   - 검색·필터·정렬 결과 메모이즈
   - 매개변수: searchQuery, filters, sortBy

5. DashboardPage·DeliveryList 통합:
   - 검색·필터는 모든 권역·업체에 적용 (좌 사이드바 전체)
   - 정렬은 DeliveryList 내부

# 핵심
- 디바운스 300ms 필수
- 필터 "혼재" 옵션 (도엽별 회차 누적 핵심 케이스)
- 결과 0건 시 EmptyState

# 검증
- 검색 입력 시 300ms 후 결과 갱신
- "36701066" 입력 시 해당 도엽 포함 회차만 표시
- "최초 납품" 필터 시 재납품 회차 숨김
- "혼재" 필터 시 회차 혼재 batch만 표시
- 정렬 변경 시 DeliveryList 순서 갱신
- 결과 0건 시 EmptyState

검색·필터·정렬 동작 확인 보고.
```

---

## 2. Phase 3b — 페이지네이션 ("더 보기")

**핵심**: 회차 20개 초과 시 "더 보기" 버튼 (무한 스크롤 안 함, 단순화).

**프롬프트**:
```
Phase 3a 완료, Phase 3b 진행합니다.

# 작업
1. DeliveryList에 페이지네이션:
   - 회차 20개 초과 시 "더 보기" 버튼
   - 클릭 시 다음 20개 추가 표시
   - 자동 스크롤 무한 로딩은 안 함
2. CompanyList 페이지네이션 없음 (보통 권역당 5~10개)

# 검증
- 20개 초과 시 "더 보기" 표시
- 클릭 시 추가 로드
- 모든 로드 완료 시 버튼 사라짐

단순한 작업입니다. 완료 후 결과 보고.
```

---

## 3. Phase 3c — NotificationBell + NotificationPanel

**핵심**: 알림 타입별 클릭 진입 처리 (PROJECT_BRIEF 3.8절).

**프롬프트**:
```
Phase 3b 완료, Phase 3c 진행합니다.

먼저 PROJECT_BRIEF.md 3.8절 (Notification 타입)을 다시 읽어주세요.

# 작업
1. src/components/Common/NotificationBell.jsx:
   - lucide Bell + 빨간 점 배지 (unreadCount > 0)
   - Header 우측에 위치
   - 클릭 시 우측 슬라이드 패널

2. src/components/Common/NotificationPanel.jsx:
   - 알림 목록 (최신순)
   - 각 알림: 아이콘 + 제목 + 메시지 + 시간 + 읽음 표시
   - 알림 클릭 시:
     - markAsRead 호출
     - related 정보로 자동 드릴다운 (URL 갱신)

3. useNotifications 훅 활용 (Phase 0e에서 정의됨)

4. AppLayout Header에 NotificationBell 통합

# 알림 타입별 진입 처리
- round_complete → /?region={id}&company={id}&round={n}
- analysis_error → /?region={id}&company={id}&round={n}
- sheet_overwrite → /sheets/{code}?from=...
- sheet_threshold_exceeded → /?region={id}&company={id}&round={n}&sheet={code}

# 검증
- 알림 벨에 unreadCount 빨간 점
- 클릭 시 패널
- 알림 클릭 시 자동 드릴다운
- 클릭 후 읽음 표시

알림 4 타입별 진입 동작 확인 보고.
```

---

## 4. Phase 3d — 회차 카드 ⋮ 메뉴 + 재실행 단순 동작

**핵심**: 재실행은 본 단계에서 **사전 경고 없음** (검수자 변경 인터랙션이 아직 없으므로). Phase 6에서 사전 경고 다이얼로그 보강.

**프롬프트**:
```
Phase 3c 완료, Phase 3d 진행합니다.

# 작업
1. src/components/Common/DropdownMenu.jsx:
   - 자체 구현 (Radix 금지)
   - props: trigger (ReactNode), items ([{label, icon, onClick, danger?}])
   - hover/click outside 시 닫기

2. DeliveryList 회차 카드에 ⋮ 메뉴:
   - 항목 4개:
     - 검수 재실행 (Phase 3 단순 동작)
     - 회차 메모 보기/수정 (메모 모달)
     - 결과 다운로드 (Phase 7에서 활성. 현 단계 비활성 + 툴팁)
     - 회차 취소 (현 단계 미정 — alert dialog만 표시)

3. 검수 재실행 단순 동작:
   - 메뉴 클릭 시 즉시 useProjects().rerunDelivery(...) 호출
   - 사전 경고 다이얼로그 없음 (Phase 6에서 보강)
   - 회차 상태 → 진행중 → 2.5초 시뮬레이션 → 완료
   - 토스트 알림: "회차 재실행 완료"

4. 회차 메모 모달:
   - Modal + TextArea (글자수 카운터, maxLength=200)
   - 저장/취소

# 금지
- 사전 경고 다이얼로그 (Phase 6에서)
- DXF 다운로드 (Phase 10)
- 회차 영구 삭제 (정책 미정)

# 핵심
- 재실행 본 단계는 단순 동작만
- 다운로드 비활성 + "Phase 10 후 활성" 툴팁

# 검증
- ⋮ 클릭 시 드롭다운
- 4개 항목 (다운로드 비활성)
- 재실행 즉시 진행중 → 2.5초 → 완료
- 토스트 알림
- 메모 모달 저장/취소

완료 후 결과 보고.
```

---

## 5. Phase 3e — 다중 권역 비교 sub-view

**핵심**: 별도 라우트 아님. URL 쿼리 `?compare=true`로만 처리. 최대 3개 권역.

**프롬프트**:
```
Phase 3d 완료, Phase 3e 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.1절 (다중 권역 비교 = 대시보드 sub-view, 별도 라우트 아님)을 다시 읽어주세요.

# 작업
1. AppLayout Header에 "권역 비교" 토글 버튼 (lucide Layers):
   - URL 쿼리 ?compare=true 추가/제거

2. compare=true 시:
   - RegionGrid 다중 선택 모드 (체크박스 추가, 2~3개 선택)
   - 우 메인 정보 패널이 비교 화면으로 교체:
     - 선택 권역들의 RegionInfoPanel을 가로 N개 배치 (각 패널 폭 자동 조정)
     - 권역 색별 시각 구분 (각 패널 상단에 권역 색 띠)
   - UnifiedMap도 다중 권역 boundary 강조 (각 권역 색 채움 0.2)

3. 단일 모드 복귀:
   - "권역 비교" 토글 OFF
   - 또는 "X 비교 종료" 버튼

# 비교 한도
- 최대 3개 권역 (UI 가독성)
- 4번째 선택 시 가장 오래 선택된 것 자동 해제 또는 경고 토스트

# 금지
- 별도 라우트 만들기 (URL 쿼리만)

# 검증
- "권역 비교" 토글 ON 시 다중 선택 모드
- 2~3개 선택 시 비교 화면
- 4번째 선택 시 처리 (자동 해제 또는 경고)
- 토글 OFF 시 단일 모드 복귀

Phase 3 전체 완료 신호로:
- Phase 3a~3e 5개 모두 동작
- Phase 2 회귀 검증 (시나리오 6단계 동작 유지)
- DEV_LOG 항목 추가

완료 후 결과 보고.
```

---

## 6. Phase 3 종료 신호

5 sub-phase 통과 + Phase 2 회귀 검증:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. Phase 4 시작
