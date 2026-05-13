# PHASE_7.md — 도엽 상세 부가 기능

## 0. Phase 7 개요

**목적**: Phase 5·6의 핵심 위에 부가 기능 추가. 다운로드(Excel·PDF·SHP) + 회차 비교 (leaflet-side-by-side) + 레이어 투명도 + 4가지 이동 동작 + 단축키 동작.

**사전 조건**: Phase 5 (도엽 상세 시각) + Phase 6 (인터랙션) 완료.

**종료 기준**: 검수자가 도엽 상세에서 결과를 다운로드 + 회차 간 비교 + 인접 도엽 직접 이동 + 키보드 단축키로 효율적 작업 가능.

**작업 단위**:
- 1. Phase 7a: 다운로드 — Excel + PDF + SHP (DXF는 Phase 10)
- 2. Phase 7b: 회차 비교 (leaflet-side-by-side, 항목 상태 색상 차등)
- 3. Phase 7c: 레이어 투명도 슬라이더
- 4. Phase 7d: 4가지 도엽 이동 동작 (UI는 Phase 5e에서 완성)
- 5. Phase 7e: 단축키 동작 (UI는 Phase 5b에서 완성)

**시점 분리 (Phase 7 종료 시 완성)**:
- 단축키: Phase 5b (안내 UI) → Phase 7e (동작) ✓
- 4가지 이동: Phase 5e (UI) → Phase 7d (동작) ✓
- 다운로드: Phase 5a (메뉴 UI) → Phase 7a (생성) ✓
- 회차 비교: 본 Phase 신규 (Phase 7b)

**Phase 7 회귀 검증**:
- [ ] Phase 0~6 동작 유지

---

## 1. Phase 7a — 다운로드 (Excel + PDF + SHP)

**핵심**: 클라이언트 생성. xlsx + jspdf + shp-write 라이브러리. DXF는 Phase 10 백엔드.

**프롬프트**:
```
Phase 6 완료, Phase 7a 진행합니다.

# 작업
1. 의존성:
   - npm install xlsx
   - npm install jspdf jspdf-autotable
   - npm install @mapbox/shp-write

2. src/lib/export.js — 다운로드 유틸:
   - exportExcel(sheet, items): xlsx 활용
     - 시트 1: 도엽 메타 (sheetCode, region, delivery, round, verdict, reviewer_verdict)
     - 시트 2: 검수 항목 목록 (id, auto_class, reviewer_class, area_m2, reviewer_memo, reviewed_at, is_user_added, is_deleted)
     - 파일명: `{sheetCode}_검수결과_{date}.xlsx`
   - exportPDF(sheet, items): jspdf + jspdf-autotable
     - 도엽 정보 + 통계 + 검수 항목 표
     - 한글 폰트 임베드 (Pretendard 서브셋)
     - 파일명: `{sheetCode}_검수결과_{date}.pdf`
   - exportSHP(sheet, items): shp-write
     - GeoJSON FeatureCollection (검수 항목 geometry + properties)
     - 파일명: `{sheetCode}_검수항목_{date}.zip`

3. 툴바 다운로드 메뉴 활성화 (Phase 5a placeholder 교체):
   - Excel · PDF · SHP 활성
   - 클릭 시 export 함수 호출 + 파일 자동 다운로드 (a 태그 + URL.createObjectURL)
   - DXF는 비활성 유지 + "Phase 10 후 활성" 툴팁

4. 우 패널 푸터의 Excel·PDF 버튼도 활성화 (Phase 5d placeholder):
   - 동일 export 함수 호출

# 한글 PDF 처리
- jspdf 한글 깨짐 주의. Pretendard TTF/WOFF 임베드 또는 CDN 폰트 base64 변환
- 또는 PDF 라이브러리 대안 검토 (pdfmake 등)

# 금지
- DXF 생성 (Phase 10 백엔드)
- 서버 호출 (전부 클라이언트)

# 핵심
- 클라이언트 단독 생성
- 파일명에 도엽 코드 + 날짜
- DXF는 Phase 10 후 활성

# 검증
- Excel 다운로드 시 2 시트 (메타 + 검수 항목)
- PDF 다운로드 시 한글 정상 표시
- SHP 다운로드 시 zip 파일 (4 파일: shp/shx/dbf/prj)
- DXF는 비활성 + 툴팁

각 파일 + 다운로드 결과물 보고.
```

---

## 2. Phase 7b — 회차 비교 (leaflet-side-by-side)

**핵심**: 같은 도엽의 1차 vs 2차 결과 좌우 분할. 항목 상태 색상 차등 (유지/추가/제거/변경).

**사전 조건**: Phase 7a 완료.

**프롬프트**:
```
Phase 7a 완료, Phase 7b 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (회차 비교 + 항목 상태 색상 차등)을 다시 읽어주세요.

# 작업
1. npm install leaflet-side-by-side

2. 툴바에 "회차 비교" 토글 버튼 (lucide GitCompare):
   - URL 쿼리 ?compare={prevRound} 추가/제거 (예: ?compare=1로 1차와 비교)

3. compare 활성 시 src/components/SheetDetail/RoundCompareView.jsx:
   - leaflet-side-by-side로 지도 좌우 분할
   - 좌: 이전 회차 결과 (useSheetHistory에서 fetch)
   - 우: 현재 회차 결과
   - 분할 슬라이더로 비율 조정

4. 항목 상태 색상 차등 (PROJECT_BRIEF 2.2.3절):
   - 유지 (양쪽 모두 존재): 분류 색
   - 추가 (현재만): 강조 (강한 채도, 두꺼운 보더)
   - 제거 (이전만): 회색 점선 (slate-400 + dashed)
   - 변경 (양쪽 존재 + 분류 다름): 분류 색 + "변경됨" 배지

5. 우 패널에도 비교 정보:
   - 항목 카드에 상태 배지 (유지/추가/제거/변경)
   - 변경 항목은 이전→현재 분류 둘 다 표시

6. 비교 모드 종료:
   - 토글 OFF 또는 X 버튼 → URL에서 compare 제거

# 데이터 fetch
useSheetHistory(sheetCode)로 다른 회차 결과 가져오기 (Phase 0e에 정의됨)

# 금지
- 3개 이상 회차 동시 비교 (단일 비교만)
- 회차 비교 중 인터랙션 (분류 재지정 등) — 읽기 전용 비교

# 핵심
- leaflet-side-by-side 활용
- 4 상태 색상 차등 (유지/추가/제거/변경)
- 비교 모드는 읽기 전용

# 검증
- "회차 비교" 토글 시 좌우 분할
- 슬라이더로 비율 조정
- 4 상태 시각 차등
- 우 패널 항목 카드에 상태 배지
- 변경 항목 이전→현재 분류 표시
- 토글 OFF 시 단일 모드 복귀

각 파일 + 회차 비교 화면 (4 상태 모두 보이는 케이스) 보고.
```

---

## 3. Phase 7c — 레이어 투명도 슬라이더

**핵심**: 정사영상 + 기성/신규 도화 각 레이어 투명도 조정. 좌 패널에 슬라이더.

**사전 조건**: Phase 7b 완료.

**프롬프트**:
```
Phase 7b 완료, Phase 7c 진행합니다.

# 작업
1. 좌 패널의 표시 항목 토글 옆에 투명도 슬라이더:
   - 정사영상 슬라이더 (0~100%)
   - 기성 도화 슬라이더 (0~100%)
   - 신규 도화 슬라이더 (0~100%)
   - 검수 결과 마커 슬라이더 (0~100%)

2. 슬라이더 컴포넌트 (자체 구현 또는 native input range):
   - 작은 라벨 + 슬라이더 + 현재 값 표시 (60% 등)

3. CenterMap의 각 레이어 opacity prop:
   - OrthoCogLayer.opacity ← orthoOpacity
   - GeoJSON.style.opacity ← existingOpacity, newOpacity
   - 마커 opacity (Canvas의 fillStyle alpha 또는 divIcon style)

4. 기본값:
   - 정사영상 80%
   - 기성 도화 100%
   - 신규 도화 100%
   - 검수 결과 100%

# 금지
- 레이어 z-index 변경 (현재 명세 없음)
- 레이어 추가·제거 (표시 토글로 충분)

# 검증
- 슬라이더 4종 동작
- 슬라이더 변경 시 지도 즉시 반영
- 0% 시 거의 투명, 100% 시 불투명
- 기본값 정확

투명도 변화 시각 비교 화면 보고.
```

---

## 4. Phase 7d — 4가지 도엽 이동 동작

**핵심** (Phase 5e UI 보강): 4 이동 도구의 실제 동작. 이탈 가드와 통합.

**사전 조건**: Phase 7c 완료.

**프롬프트**:
```
Phase 7c 완료, Phase 7d 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (4 이동 도구) + Phase 6f의 이탈 가드를 다시 읽어주세요.

# 작업
1. ‹ › 순차 이동 동작:
   - 회차 내 도엽 목록의 현재 인덱스 ± 1
   - 이전/다음 도엽 코드 → navigate(`/sheets/${nextCode}?from=${fromQuery}`)
   - 이탈 가드 통과 (dirty=true 시 다이얼로그)

2. ↑↓←→ 4방향 이동 동작:
   - useAdjacentSheets(sheetCode)에서 N/S/E/W 코드
   - 클릭 시 해당 도엽으로 navigate
   - 이탈 가드 통과
   - 인접 없으면 비활성

3. "도엽 검색" 드롭다운 결과 클릭:
   - 결과의 sheetCode로 navigate
   - 이탈 가드 통과

4. "최근 도엽" 드롭다운 결과 클릭:
   - 동일 navigate
   - useRecentSheets 갱신 (현재 도엽 → 추가)

5. 이동 후 동작:
   - 새 도엽 데이터 자동 fetch (useSheet, useInspectionItems)
   - 좌·중·우 패널 갱신
   - dirty=false (새 도엽이므로 깨끗)
   - 자동 재실행 배너 (Phase 6h) 자동 갱신

6. URL 쿼리 보존:
   - from 쿼리는 그대로 유지 (대시보드 복귀 시 정확)
   - compare 쿼리는 제거 (새 도엽이므로)

# 핵심
- 모든 이동이 이탈 가드 통과
- URL 쿼리 from 보존
- compare 쿼리 제거 (새 도엽)
- 인접 없으면 비활성 명확

# 검증
- ‹ › 클릭 시 이전/다음 도엽 이동
- ↑↓←→ 클릭 시 4방향 이동
- 인접 없는 방향 비활성 (예: 동쪽 끝 도엽의 → 비활성)
- 도엽 검색·최근 드롭다운 결과 클릭 시 이동
- dirty=true 상태에서 이동 시도 시 이탈 가드 다이얼로그
- 이동 후 새 도엽 데이터 정확
- from 쿼리 보존 + compare 제거

각 시나리오 화면 보고.
```

---

## 5. Phase 7e — 단축키 동작

**핵심** (Phase 5b 안내 UI 보강): 키보드 단축키 실제 동작.

**사전 조건**: Phase 7d 완료.

**프롬프트**:
```
Phase 7d 완료, Phase 7e 진행합니다.

# 작업
1. src/hooks/useKeyboardShortcuts.js (Phase 0e에 placeholder 있으면 본격 구현):
   - 도엽 상세 페이지에서만 활성 (다른 페이지 미동작)
   - 입력 필드 포커스 시 일부 단축키 비활성 (1·2·3·4 입력 충돌 방지)

2. 단축키:
   - 1: 선택 항목 분류 → 누락 (new)
   - 2: 선택 항목 분류 → 초과 (demolished)
   - 3: 선택 항목 분류 → 묘사 (updated)
   - 4: 선택 항목 분류 → 이상없음 (unchanged)
     - 변경 시 useInspectionItems.update 호출
     - 토스트 또는 시각 피드백
   - n: 다음 항목 (선택 항목 인덱스 + 1)
   - p: 이전 항목 (선택 항목 인덱스 - 1)
     - 우 패널의 visibleLayers 적용 후 항목 목록 기준
     - 이동 시 해당 항목 panTo + 마커 강조 + 정보 오버레이
   - Ctrl+S: 저장 (Phase 6f 동작)
   - Ctrl+Enter: 검수 확정 (Phase 6g 동작)
   - Escape: 정보 오버레이 닫기

3. 좌 패널 단축키 안내 (Phase 5b)에서 "Phase 7 후 동작" 안내 제거:
   - 모든 단축키가 활성됨을 명확히 표시

4. 단축키 동작 시 시각 피드백:
   - 분류 변경: 우 패널 항목 카드 + 지도 마커 색 즉시 갱신
   - n/p: 정보 오버레이 즉시 다음 항목으로
   - Ctrl+S: 저장 토스트
   - Ctrl+Enter: 검수 확정 다이얼로그

# 금지
- 단축키 충돌 (input 포커스 시 1·2·3·4 동작)
- 도엽 상세 외 페이지에서 동작
- 의견 입력 단축키 (현재 명세 없음)

# 핵심
- 입력 필드 포커스 시 일부 비활성 (event.target.tagName 검사)
- 시각 피드백 즉시
- 단축키 안내 UI와 동작 일치

# 검증
- 항목 선택 후 1·2·3·4 → 분류 변경 + 시각 갱신
- n·p로 항목 순회 + panTo
- Input/TextArea 포커스 시 1·2·3·4 비활성 (입력에 들어감)
- Ctrl+S → 저장 토스트
- Ctrl+Enter → 검수 확정 다이얼로그
- Escape → 정보 오버레이 닫기

Phase 7 전체 완료 신호로:
- 5 sub-phase 모두 동작
- 검수자가 도엽 상세에서 모든 부가 기능 사용 가능
- 회귀 검증 (Phase 0~6)

각 단축키 동작 화면 보고.
```

---

## 6. Phase 7 종료 신호

5 sub-phase 통과 + 도엽 상세 전체 시나리오 (시각 → 인터랙션 → 다운로드 → 비교 → 이동 → 단축키) 통과:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. **Phase 0~7 완료** = 본 시스템의 핵심 기능 모두 구현
4. 다음: Phase 8 (시스템 설정), Phase 9 (인증), Phase 10 (백엔드 연동), Phase 11 (운영 안정화)
   - Phase 8·9 우선순위 낮음 (검수자 1명 + 단일 운영)
   - Phase 10·11 별도 작업 (백엔드 팀 협업)
