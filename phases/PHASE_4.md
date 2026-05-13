# PHASE_4.md — 납품 접수 위저드 마이그레이션

## 0. Phase 4 개요

**목적**: 와이어프레임 위저드를 운영 시스템으로 마이그레이션. 모달 디자인 시스템 적용 + 도엽별 회차 자동 산출 + 파일 검증/실패 처리.

**사전 조건**: Phase 0 (9개 훅 + 더미) + Phase 1 (Modal·Input·Button 등) 완료. Phase 2와 독립 (병렬 가능하나 본 진행 흐름에서는 순차).

**종료 기준**: 대시보드의 "납품 접수 등록" 버튼 클릭 시 위저드 3단계 동작 + 단계 2 분석 시뮬레이션 + 단계 3에서 도엽별 round/insp_type 자동 표시 + 등록 완료 시 토스트.

**작업 단위**:
- 1. Phase 4a: 위저드 모달 골격 + 단계 1 (권역·업체·접수번호·검증의뢰일)
- 2. Phase 4b: 단계 2 — 파일 업로드 드롭존 + 검증
- 3. Phase 4c: 단계 2 — 분석 시뮬레이션 + 산출 도엽 목록 (도엽별 round/insp_type)
- 4. Phase 4d: 단계 3 — 요약 확인 + 등록 + 분석 실패 처리

**Phase 4 회귀 검증**:
- [ ] Phase 0~3 동작 유지 (특히 위저드 닫힌 후 대시보드 자동 갱신은 안 함 — PROJECT_BRIEF 2.2.2절 결정)

---

## 1. Phase 4a — 위저드 모달 골격 + 단계 1

**핵심**: Modal 활용. 단계 1은 권역·업체·접수번호·검증의뢰일만. **회차/검수유형 필드 없음** (단계 2 분석 결과에서 도엽별 자동 산출).

**프롬프트**:
```
Phase 3 완료, Phase 4a 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.2절 (위저드)과 3.3절 (Delivery 도엽별 회차 누적)을 다시 읽어주세요.

# 작업
1. src/components/DeliveryWizard/DeliveryWizard.jsx (Modal 활용):
   - props: open, onClose
   - width 560, max-h 92vh
   - 헤더에 3단계 진행 표시 (1·2·3 동그라미 + 연결 선)
   - 본문: 현재 단계 컴포넌트
   - 푸터: 좌측 "이전" (단계 2~3에서만), 우측 "다음" / "등록" (단계 3에서만)

2. src/components/DeliveryWizard/Step1Form.jsx — 단계 1 (권역·업체·접수번호·검증의뢰일):
   - 권역 Select (REGIONS 8개)
   - 업체 Select (선택 권역의 companies만)
   - 접수번호 Input (text)
   - 검증의뢰일 Input (date)
   - 안내 박스: "납품 회차와 검수유형은 단계 2 자료 분석 결과에서 도엽별로 자동 산출됩니다"
     - 스타일: bg-slate-100 border border-slate-200 text-slate-700 (보라톤 금지)

3. DashboardPage 헤더에 "납품 접수 등록" 버튼:
   - Button primary
   - 클릭 시 setWizardOpen(true)

4. 위저드 상태 관리 (단계 간 보존):
   - useState로 step (1~3), formData
   - 다음/이전 버튼으로 step 변경
   - formData는 모든 단계 데이터 보존

# 금지
- 단계 1에 회차/검수유형 필드 (PROJECT_BRIEF 2.2.2 결정 — 단계 2 자동 산출)
- 보라톤 안내 박스 (PROJECT_BRIEF 1.5절)
- 단계 2 파일 업로드 (Phase 4b)
- 등록 직후 자동 선택 (PROJECT_BRIEF 2.2.2 결정 — 토스트만)

# 핵심
- 회차/검수유형은 단계 2에서 도엽별 자동 산출
- 안내 박스로 사용자에게 명확히 알림

# 검증
- "납품 접수 등록" 버튼 클릭 시 모달 표시
- 단계 1 폼 4개 필드
- 안내 박스 시각 (보라 아닌 slate)
- 권역 선택 시 업체 Select가 그 권역 업체만
- 다음 버튼 (모든 필드 입력 시 활성)

각 파일 + 단계 1 화면 보고.
```

---

## 2. Phase 4b — 단계 2: 파일 업로드 드롭존 + 검증

**핵심**: DXF + 정사영상(GeoTIFF) 두 드롭존. 파일 형식·크기 기본 메타 검증.

**사전 조건**: Phase 4a 완료.

**프롬프트**:
```
Phase 4a 완료, Phase 4b 진행합니다.

# 작업
1. src/components/DeliveryWizard/Step2Upload.jsx — 단계 2 파일 업로드:
   - 두 드롭존:
     - DXF 드롭존 (수치도화 산출물)
     - 정사영상 드롭존 (GeoTIFF/COG)
   - 드롭존 스타일: border border-dashed border-slate-300 rounded-lg p-6 text-center
     - 활성 드래그 시: border-blue-600 bg-blue-50
     - 파일 업로드 후: 파일명 + 크기 + 제거 버튼 표시
   - 클릭으로도 파일 선택 가능 (input type=file)

2. src/lib/file-validation.js:
   - validateDxf(file) — 확장자 .dxf, 크기 < 500MB
   - validateOrtho(file) — 확장자 .tif/.tiff, 크기 < 2GB
   - 실패 시 에러 메시지 반환

3. 단계 2 상태:
   - dxfFile, orthoFile (둘 다 있어야 "분석 시작" 활성)
   - 검증 실패 시 드롭존 하단에 에러 메시지 (text-xs text-red-600)

4. "분석 시작" 버튼:
   - 두 파일 모두 업로드 + 검증 통과 시 활성
   - 클릭 시 Phase 4c의 분석 시뮬레이션 시작

# 금지
- 실제 파일 업로드 (Phase 10 — 현 단계는 클라이언트 검증 + 시뮬레이션)
- DXF/정사영상 미리보기 (현재 명세 없음)
- 다중 파일 업로드 (각 드롭존 1개씩)

# 핵심
- 두 파일 모두 있어야 분석 시작 활성
- 파일 검증 실패 시 명확한 에러 메시지

# 검증
- DXF 드롭존에 .png 파일 드롭 시 에러
- DXF 드롭존에 정상 .dxf 파일 시 파일명·크기 표시
- 정사영상도 동일
- 두 파일 다 있을 때만 "분석 시작" 활성
- 파일 제거 버튼 동작

각 파일 + 단계 2 화면 보고.
```

---

## 3. Phase 4c — 단계 2: 분석 시뮬레이션 + 산출 도엽 목록

**핵심**: 분석 진행 중 표시 → 완료 → 산출 도엽 목록에 **도엽별 round/insp_type 자동 표시** (도엽별 회차 누적). 검수자가 이 도엽들을 검토하지 않고 단계 3으로 진행.

**사전 조건**: Phase 4b 완료.

**프롬프트**:
```
Phase 4b 완료, Phase 4c 진행합니다.

먼저 PROJECT_BRIEF.md 3.3절 (sheet_results의 round/insp_type 도엽별 누적)을 다시 읽어주세요.

# 작업
1. 분석 시작 시 진행 중 화면:
   - "분석 진행 중..." 텍스트
   - Progress 컴포넌트 (indeterminate 아님 — 0%→100%로 시뮬레이션, 5초 동안)
   - 단계 표시: "DXF 파싱 → 격자 교차 → 오류율 산출 → 1차 분류"

2. 분석 완료 시 산출 도엽 목록 표시:
   - Table 컴포넌트
   - 컬럼: 도엽 / 회차 / 검수유형 / 오류율 / 1차 분류 (자동)
   - 회차/검수유형은 src/lib/simulation.js의 simulateAnalysis 결과 (도엽별 자동 산출)
     - 새 도엽: 1차 최초 납품
     - 기존 도엽 (이전 회차 존재): N+1차 재납품
   - 1차 분류: simulateAnalysis 결과 (통과/재검토 대상)
   - 도엽 5~10개 정도 (시뮬레이션)

3. simulateAnalysis 시뮬레이션 (Phase 0e의 src/lib/simulation.js 활용):
   - 입력: 단계 1 데이터 + 파일명 (가상)
   - 출력: sheet_results 형식 (PROJECT_BRIEF 3.3절)
   - 같은 입력 → 같은 출력 (deterministic)

4. 산출 도엽 목록 하단 "다음" 버튼:
   - 단계 3으로 이동

# 금지
- 검수자가 산출 도엽 목록에서 개별 도엽 수정 (현재 명세 없음 — 단계 3은 요약만)
- 분석 중 취소 버튼 (현재 명세 없음 — 시뮬레이션 5초이므로 불필요)
- 실제 DXF 파싱 (Phase 10)

# 핵심
- 도엽별 회차 누적: 새 도엽은 1차, 기존 도엽은 N+1차
- 시뮬레이션 deterministic
- 산출 도엽 목록에 round/insp_type 정확 표시

# 검증
- 분석 시작 시 진행 중 화면 + Progress
- 5초 후 산출 도엽 목록 표시
- 도엽별 round/insp_type 정확 (1차 / 2차 / 재납품 혼재 가능)
- 동일 입력 시 동일 출력
- 1차 분류 (통과/재검토 대상) 표시

도엽별 회차 누적 케이스 화면 보고.
```

---

## 4. Phase 4d — 단계 3: 요약 + 등록 + 실패 처리

**핵심**: 단계 3은 요약 확인만. 등록 시 useProjects().addDelivery 호출 + 토스트. **등록 직후 자동 선택 안 함** (PROJECT_BRIEF 2.2.2 결정).

**사전 조건**: Phase 4c 완료.

**프롬프트**:
```
Phase 4c 완료, Phase 4d 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.2절 (등록 직후 자동 선택 안 함)을 다시 읽어주세요.

# 작업
1. src/components/DeliveryWizard/Step3Summary.jsx — 단계 3 요약:
   - 단계 1 입력 요약 (권역·업체·접수번호·검증의뢰일)
   - 단계 2 분석 요약:
     - 산출 도엽 수 + 도엽별 round/insp_type 분포
     - 1차 분류 통계 (통과 N / 재검토 대상 N)
   - 푸터: 이전 / 등록

2. "등록" 버튼:
   - useProjects().addDelivery(regionId, deliveryData) 호출
   - 성공 시:
     - 위저드 닫기
     - 토스트: "납품 회차가 등록되었습니다 (산출 도엽 N개)"
     - **대시보드 자동 선택 안 함** (사용자가 직접 권역→업체→회차 진입)
   - 실패 시:
     - 분석 실패 화면 (Step2 안에서 표시)
     - "재시도" + "취소" 버튼

3. 분석 실패 처리:
   - simulateAnalysis가 가끔 실패하도록 (10% 확률 또는 특정 입력 시)
   - 실패 시 단계 2 산출 도엽 목록 자리에 에러 메시지:
     - "분석 처리 오류: DXF 파일 형식 오류 (가상 메시지)"
     - "재시도" 버튼 (다시 분석)
     - "취소" 버튼 (위저드 닫기)

4. 단계 간 보존:
   - 이전 단계로 가도 입력 데이터 유지
   - 단계 2 파일도 유지

# 금지
- 등록 직후 권역→업체→회차 자동 선택 (PROJECT_BRIEF 2.2.2 결정)
- 회차 번호 충돌 검증 (Phase 10 — 백엔드 책임)
- 위저드 닫힐 때 confirm 다이얼로그 (현재 명세 없음 — 위저드는 자유롭게 닫기)

# 핵심
- 단계 3은 요약만 (편집 안 함)
- 등록 후 토스트만, 자동 선택 안 함
- 실패 처리 명확

# 검증
- 단계 3 요약 정확 (단계 1·2 데이터)
- 등록 시 useProjects.addDelivery 호출
- 성공 시 토스트 + 위저드 닫기
- 자동 선택 안 함 (URL 쿼리 안 바뀜)
- 실패 시 에러 화면 + 재시도/취소
- 이전 버튼으로 단계 이동 시 데이터 보존

Phase 4 전체 완료 신호로:
- 위저드 3단계 흐름 동작
- 도엽별 회차 누적 정확
- 등록 후 토스트만 (자동 선택 안 함)

각 파일 + 위저드 전체 흐름 화면 보고.
```

---

## 5. Phase 4 종료 신호

4 sub-phase 통과 + 위저드 시나리오 동작:

1. DEV_LOG.md 항목 추가
2. git tag (선택)
3. Phase 5 시작
