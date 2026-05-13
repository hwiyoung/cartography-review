# PHASE_6.md — 도엽 상세 핵심 인터랙션 ★

## 0. Phase 6 개요

**목적** ★ Phase 6은 가장 큰 작업: Phase 5의 시각 위에 검수자가 실제로 검수를 수행하는 모든 인터랙션 추가. 분류 재지정·의견 입력·신규 다각형 추가·항목 삭제·명시적 저장·페이지 이탈 가드·검수 확정·verdict 오버라이드·자동 재실행 사전 경고·이력 추적·자동 재실행 후 안내 배너 동작.

**사전 조건**: Phase 5 완료 (도엽 상세 시각 + 4 이동 UI + 자동 재실행 배너 골조).

**종료 기준**: 검수자가 도엽 상세에서 모든 검수 작업 수행 가능. 명시적 저장 + 이탈 가드 동작. 검수 확정 + verdict 오버라이드 동작. 자동 재실행 시 사전 경고 + 검수자 변경 덮어쓰기 + 이력 기록.

**작업 단위**:
- 1. Phase 6a: 검수 항목 클릭 → 지도 panTo + 마커 강조 + 정보 오버레이
- 2. Phase 6b: 분류 재지정 (인플레이스 편집 카드)
- 3. Phase 6c: 검수자 의견 입력 (100자 제한)
- 4. Phase 6d: 신규 검수 항목 다각형 추가 (leaflet-draw, 폴리곤만)
- 5. Phase 6e: 항목 삭제 (소프트 삭제) + 복원
- 6. Phase 6f: 명시적 저장 + 페이지 이탈 가드
- 7. Phase 6g: 검수 확정 + verdict 오버라이드 다이얼로그
- 8. Phase 6h: 자동 재실행 사전 경고 + InspectionHistory 기록 + 이력 패널

**시점 분리 (Phase 6 종료 시 보강 완료)**:
- 회차 재실행 사전 경고: Phase 3d (단순) → Phase 6h (경고 보강) ✓
- 자동 재실행 후 안내 배너: Phase 5f (UI) → Phase 6h (실제 데이터 연동)

**핵심 결정 적용**:
- 자동 재실행 = 무조건 덮어쓰기 (검수자 변경 보존 안 함)
- 명시적 저장 (자동 저장 금지)
- 페이지 이탈 가드 3중 트리거 (router useBlocker + beforeunload + 직접 라우트 변경)
- 검수자 의견 100자 제한 + 초과 시 토스트
- 신규 항목은 폴리곤만 (사각형·원·자유선 금지)
- 클라이언트 prefix UUID (`client_<uuid>`)

**Phase 6 회귀 검증**:
- [ ] Phase 0~5 동작 유지

---

## 1. Phase 6a — 검수 항목 클릭 → 지도 + 정보 오버레이

**핵심**: 우 패널 항목 클릭 → 지도 panTo(geometry 중심) + 마커 강조 + 정보 오버레이. 지도 마커 클릭도 동일.

**프롬프트**:
```
Phase 5 완료, Phase 6a 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (검수 인터랙션)을 다시 읽어주세요.

# 작업
1. src/components/SheetDetail/InspectionInfoOverlay.jsx:
   - 지도 위에 떠 있는 정보 오버레이 (모달 아님 — 비차단)
   - props: item, onClose
   - 위치: 지도 우상단 또는 클릭 마커 옆
   - 표시:
     - 항목 ID + 분류 라벨 (CLASS_MAP)
     - 면적 m²
     - 자동 분류 vs reviewer_class (다르면 둘 다)
     - reviewer_memo (있으면)
     - 검토일 (있으면)
   - 액션 버튼:
     - "분류 재지정" → Phase 6b
     - "의견 입력" → Phase 6c
     - "삭제" → Phase 6e (소프트 삭제, 확인 다이얼로그)
     - "이력" → Phase 6h (이력 탭)
   - 닫기 X

2. 우 패널 항목 클릭 동작:
   - 클릭 시 setSelectedItemId(item.id)
   - SheetDetailPage가 selectedItemId 관리
   - CenterMap에 선택 항목 panTo + 마커 강조

3. 지도 마커 클릭 동작:
   - 동일 setSelectedItemId 호출

4. 마커 강조:
   - 선택 항목 마커 크기 + 노랑 테두리 또는 펄스 애니메이션 (절제, transition-colors만)

5. 키보드 ESC로 오버레이 닫기

# 금지
- 분류 재지정 동작 (Phase 6b)
- 의견 입력 동작 (Phase 6c)
- 삭제 동작 (Phase 6e)
- 이력 동작 (Phase 6h)

# 핵심
- 우 패널 ↔ 지도 마커 양방향 동기화
- 정보 오버레이는 비차단 (모달 아님)

# 검증
- 우 패널 항목 클릭 시 지도 panTo + 마커 강조 + 오버레이
- 지도 마커 클릭 시 동일
- 오버레이 액션 버튼 4개 (분류 재지정/의견/삭제/이력) — 클릭 시 placeholder
- ESC로 닫기

각 파일 + 클릭 동작 화면 보고.
```

---

## 2. Phase 6b — 분류 재지정 (인플레이스 편집)

**핵심**: 정보 오버레이의 "분류 재지정" 버튼 → 인플레이스 편집 카드 (분류 라디오 4종). 변경 시 useInspectionItems().update + dirty=true.

**사전 조건**: Phase 6a 완료.

**프롬프트**:
```
Phase 6a 완료, Phase 6b 진행합니다.

# 작업
1. InspectionInfoOverlay에 분류 재지정 모드 추가:
   - "분류 재지정" 버튼 클릭 시 편집 모드 토글
   - 편집 모드: 분류 라디오 5종 (누락/초과/묘사/이상없음/재분류)
   - 색은 CLASS_MAP의 color
   - 라디오 + 라벨 시각

2. useInspectionItems의 update 호출:
   - update(itemId, { reviewer_class: newClass })
   - dirty=true 자동 (훅 내부)
   - reviewed_at 자동 갱신

3. 변경 후:
   - 자동 분류 vs reviewer_class 다르면 정보 오버레이에 둘 다 표시
   - 우 패널 항목 카드에 "검토됨" 표시
   - 지도 마커 색은 reviewer_class 우선 (있으면), 없으면 auto_class

4. "취소" 버튼 — 편집 모드 종료, 변경 안 함

5. 분류 색 단일 진실 원천:
   - colors.js의 CLASS_MAP 활용 (Phase 0b)
   - 우 패널, 지도 마커, 정보 오버레이 모두 동일 색

# 금지
- 자동 저장 (저장 버튼 누를 때까지 dirty 상태 유지)
- 분류 재지정 후 즉시 다른 화면 전환 (Phase 6f의 이탈 가드와 충돌)

# 핵심
- 변경 시 dirty=true (훅 내부)
- reviewer_class 우선 표시 (지도, 우 패널, 오버레이)
- 자동 분류 결과는 별도로 보존 (auto_class)

# 검증
- 분류 재지정 모드 진입
- 라디오 5종 시각
- 변경 시 useInspectionItems.update 호출
- 변경 후 자동 vs reviewer 둘 다 표시
- 지도 마커 색이 reviewer_class 우선
- dirty 상태 활성 (Phase 6f에서 저장 버튼 표시 검증)
- 취소 시 변경 안 함

각 파일 + 분류 재지정 화면 보고.
```

---

## 3. Phase 6c — 검수자 의견 입력 (100자 제한)

**핵심**: 정보 오버레이의 "의견 입력" → TextArea 100자 제한 + 초과 시 useToast 경고. update(itemId, { reviewer_memo, ... }).

**사전 조건**: Phase 6b 완료.

**프롬프트**:
```
Phase 6b 완료, Phase 6c 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (검수자 의견 100자 제한)을 다시 읽어주세요.

# 작업
1. 정보 오버레이에 의견 입력 모드:
   - "의견 입력" 클릭 시 인플레이스 편집
   - TextArea (Phase 1c): showCounter=true, maxLength=100, rows=3
   - placeholder: "검수자 의견 (최대 100자)"
   - 100자 초과 시 useToast.show('100자 이내로 입력해주세요', 'error') — TextArea가 초과 입력 자체를 차단하지 말고 경고 표시

2. 저장 시:
   - useInspectionItems.update(itemId, {
       reviewer_memo: text,
       reviewed_at: new Date().toISOString()
     })
   - 자동 기록: 검수자명 (현 단계 useAuth().user.display_name 또는 placeholder "검수자")
   - dirty=true

3. 우 패널 항목 카드에 메모 미리보기 1줄 (있으면):
   - "메모: ..." (말줄임)

4. 의견 비우기 (clearMemo):
   - 빈 문자열 저장 시 reviewer_memo: null

# 금지
- 100자 초과 입력 자체 차단 (HTML maxLength로) — 사용자 입력은 자유, 토스트로 경고만
- 자동 저장 (저장 버튼까지 dirty)
- 검수자명 변경 UI (현재 단일 사용자)

# 핵심
- TextArea의 maxLength 초과 시 컴포넌트 사용 측이 useToast 호출 (Phase 1c 결정)
- 검수자명·일시 자동 기록
- 메모 미리보기 우 패널에 1줄

# 검증
- "의견 입력" 클릭 시 TextArea
- 글자수 카운터 (50/100, 99/100, 100/100)
- 100자 초과 입력 시 토스트 경고
- 저장 시 reviewer_memo + reviewed_at
- 우 패널 항목 카드 메모 미리보기

각 파일 + 의견 입력 화면 보고.
```

---

## 4. Phase 6d — 신규 검수 항목 다각형 추가

**핵심**: 도구 모드 (다각형 그리기) — leaflet-draw의 폴리곤만. 클라이언트 prefix UUID. **사각형·원·자유선 금지**.

**사전 조건**: Phase 6c 완료.

**프롬프트**:
```
Phase 6c 완료, Phase 6d 진행합니다.

먼저 PROJECT_BRIEF.md 6.6절 (검수 항목 신규 추가는 폴리곤만)을 다시 읽어주세요.

# 작업
1. npm install leaflet-draw

2. src/components/SheetDetail/DrawTool.jsx:
   - 툴바 또는 좌 패널에 "신규 항목 추가" 버튼 (lucide PenTool 또는 Plus)
   - 클릭 시 그리기 모드 진입
   - leaflet-draw EditControl 사용:
     - draw: { polygon: true, rectangle: false, circle: false, marker: false, polyline: false, circlemarker: false }
     - 폴리곤만 활성

3. 다각형 완성 시 (created 이벤트):
   - geometry 추출 (GeoJSON Polygon)
   - 분류 선택 다이얼로그 (Modal):
     - 5종 라디오 (CLASS_MAP)
     - 의견 TextArea (선택, 100자)
     - 저장 / 취소
   - 저장 시:
     - useInspectionItems.add({
         id: `client_${crypto.randomUUID()}`,
         sheet_code,
         delivery_id, round,
         auto_class: 'unchanged',  // 자동 탐지 아님
         reviewer_class: selectedClass,
         geometry,
         area_m2: calcArea(geometry),
         reviewer_memo,
         reviewed_at: new Date().toISOString(),
         is_user_added: true,
         is_deleted: false,
       })
     - dirty=true
     - 토스트: "새 검수 항목 추가됨"
   - 취소 시 다각형 제거

4. 그리기 모드 종료:
   - 완성 또는 ESC

5. 우 패널 항목 카드에 "사용자 추가" 배지 (is_user_added=true):
   - Badge variant='info' "사용자 추가"

# 금지
- 사각형·원·자유선 그리기 (PROJECT_BRIEF 6.6절 폴리곤만)
- 마커 모드
- 자동 저장
- 분류 선택 없이 다각형만 저장 (반드시 분류 필요)

# 핵심
- 폴리곤만 (PROJECT_BRIEF 6.6절)
- 클라이언트 prefix UUID (client_<uuid>)
- is_user_added=true
- 분류 선택 다이얼로그 후 저장

# 검증
- "신규 항목 추가" 클릭 시 폴리곤 그리기 모드
- 사각형·원·자유선 도구 안 보임
- 다각형 완성 시 분류 선택 다이얼로그
- 저장 시 client_<uuid> ID로 항목 추가
- 우 패널에 "사용자 추가" 배지 표시
- 지도에 새 마커 표시 (선택 분류 색)
- 취소 시 다각형 제거

각 파일 + 다각형 추가 흐름 화면 보고.
```

---

## 5. Phase 6e — 항목 삭제 (소프트) + 복원

**핵심**: AlertDialog 확인 후 useInspectionItems.remove (is_deleted: true). 우 패널 옵션으로 삭제 항목 표시 + 복원.

**사전 조건**: Phase 6d 완료.

**프롬프트**:
```
Phase 6d 완료, Phase 6e 진행합니다.

# 작업
1. 정보 오버레이 "삭제" 버튼:
   - AlertDialog (variant='danger'):
     - 제목: "검수 항목 삭제"
     - 메시지: "이 항목을 삭제하시겠습니까? 소프트 삭제이며 복원 가능합니다."
     - 확인 / 취소
   - 확인 시 useInspectionItems.remove(itemId) → is_deleted: true
   - dirty=true
   - 토스트: "항목이 삭제되었습니다"

2. 우 패널 옵션 (삭제 항목 표시):
   - 좌 패널 또는 우 패널 헤더에 토글: "삭제 항목 표시" 체크박스
   - ON 시 is_deleted=true 항목도 표시 (회색, 취소선 또는 흐리게)
   - 삭제 항목 클릭 시 정보 오버레이에 "복원" 버튼

3. 복원 동작:
   - useInspectionItems.update(itemId, { is_deleted: false })
   - dirty=true
   - 토스트: "항목이 복원되었습니다"

4. 지도 마커:
   - is_deleted=true 항목 기본 숨김
   - "삭제 항목 표시" ON 시 회색 + 점선 테두리

# 금지
- 영구 삭제 (현재 단계 — 정책 미정)
- 삭제 시 자동 저장
- 일괄 삭제 (현재 명세 없음)

# 핵심
- 소프트 삭제 (is_deleted: true)
- 복원 가능
- 지도와 우 패널 모두 일관

# 검증
- 삭제 시 AlertDialog 확인
- 확인 시 항목이 우 패널·지도에서 사라짐
- "삭제 항목 표시" ON 시 회색으로 표시
- 복원 시 정상 항목으로 돌아옴
- dirty 상태 유지

각 파일 + 삭제·복원 화면 보고.
```

---

## 6. Phase 6f — 명시적 저장 + 페이지 이탈 가드

**핵심**: 저장 버튼은 dirty=true일 때만 표시. 페이지 이탈 시 가드 다이얼로그 (3중 트리거: useBlocker + beforeunload + 직접 라우트 변경). 자동 저장 절대 금지.

**사전 조건**: Phase 6e 완료.

**프롬프트**:
```
Phase 6e 완료, Phase 6f 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (페이지 이탈 가드 3중 트리거)와 6.4절 (자동 저장 금지)을 다시 읽어주세요.

# 작업
1. 툴바의 "변경사항 저장 (Ctrl+S)" 버튼:
   - dirty=true 시만 표시 (또는 항상 표시 + dirty=false 시 비활성)
   - 클릭 시 useInspectionItems.save() 호출
   - 저장 중 loading 표시
   - 성공: 토스트 "저장 완료" + dirty=false
   - 실패: 토스트 에러 + dirty 유지

2. Ctrl+S 단축키 (Phase 7의 단축키 동작과 통합 — 본 단계는 저장만):
   - useEffect로 keydown 이벤트
   - dirty=true 시만 동작
   - 그 외 단축키는 Phase 7

3. 페이지 이탈 가드 — 3중 트리거:
   a. React Router useBlocker (라우트 변경):
      - dirty=true 시 useBlocker 활성
      - 차단 시 AlertDialog:
        - 제목: "저장하지 않은 변경사항"
        - 메시지: "변경사항이 저장되지 않았습니다. 어떻게 하시겠습니까?"
        - 버튼 3개: "저장 후 이동" / "변경 버리기" / "취소"
   
   b. window.beforeunload (탭 닫기·새로고침):
      - dirty=true 시 이벤트 등록
      - event.preventDefault() + returnValue (브라우저 기본 다이얼로그)
   
   c. 본 시스템 내 직접 라우트 변경 (헤더 로고, "← 목록" 등):
      - 동일 AlertDialog (a와 동일)

4. AlertDialog 처리:
   - "저장 후 이동": save() → 성공 시 라우트 이동
   - "변경 버리기": dirty=false → 라우트 이동
   - "취소": dirty 유지, 라우트 변경 안 함

# 금지
- 자동 저장 (PROJECT_BRIEF 6.4절)
- localStorage로 dirty 상태 보존
- "저장 후 이동" 시 실패 처리 누락

# 핵심
- 명시적 저장 버튼만
- 3중 트리거 모두 구현
- "저장 후 이동" 실패 시 라우트 이동 안 함

# 검증
- dirty=true 시 저장 버튼 표시
- 클릭 시 save 호출 + 토스트
- 저장 후 dirty=false (저장 버튼 사라짐)
- 라우트 변경 시 가드 다이얼로그 (3 옵션)
- "저장 후 이동" 정확 동작
- "변경 버리기" → 라우트 이동
- "취소" → 라우트 유지
- 탭 닫기 시 브라우저 기본 다이얼로그
- "← 목록" 클릭도 가드 적용

각 파일 + 이탈 가드 화면 보고.
```

---

## 7. Phase 6g — 검수 확정 + verdict 오버라이드

**핵심**: 검수 확정 = 통과/재검토 대상 무관 모든 도엽 명시적. 확정 후에도 변경 가능 (단일 사용자). verdict 오버라이드는 별도 다이얼로그.

**사전 조건**: Phase 6f 완료.

**프롬프트**:
```
Phase 6f 완료, Phase 6g 진행합니다.

먼저 PROJECT_BRIEF.md 4.2절 (검수 확정 정책) + 2.2.3절 (verdict 오버라이드)을 다시 읽어주세요.

# 작업
1. 툴바의 "검수 확정" 버튼:
   - 클릭 시 AlertDialog:
     - 제목: "도엽 검수 확정"
     - 메시지: "이 도엽의 검수를 확정하시겠습니까? 확정 후에도 변경 가능합니다."
     - 확인 / 취소
   - 확인 시:
     - dirty=true 시 먼저 저장 (또는 dirty 검사 후 경고)
     - useProjects.confirmSheet(deliveryId, sheetCode)
     - reviewer_confirmed=true, reviewed_at=now
     - 토스트: "검수 확정됨"
   - 확정된 도엽 진입 시 버튼 텍스트 "확정 취소" 또는 비활성

2. 좌 패널 판정 박스에 "verdict 조정" 버튼 (Phase 5b의 placeholder를 본격):
   - 클릭 시 Modal:
     - 제목: "검수자 판단 조정"
     - 자동 분석 결과 표시 (verdict)
     - 검수자 판단 라디오 2종: 통과 / 재검토 대상
     - 조정 사유 TextArea (필수, 100자):
       - 글자수 카운터
       - 빈 값 저장 시 에러
     - 저장 / 취소
   - 저장 시:
     - useProjects.updateSheetVerdict(deliveryId, sheetCode, reviewerVerdict, reason)
     - reviewer_verdict + reviewer_verdict_reason 갱신
     - 토스트: "검수자 판단 조정됨"

3. 좌 패널 판정 박스 갱신:
   - reviewer_verdict가 있으면 자동·검수자 둘 다 표시
   - reason 표시

4. 대시보드의 도엽 결과 표 갱신 (Phase 2f):
   - reviewer_verdict가 있으면 "(조정)" 라벨 자동 표시
   - useProjects 훅 갱신으로 자동 반영

5. verdict 조정 취소 (롤백):
   - "verdict 조정" 모달에 "조정 해제" 버튼 (reviewer_verdict가 있을 때만)
   - reviewer_verdict, reason을 null로
   - 자동 분석 결과만 사용

# 금지
- 검수 확정 = 자동 (검수자가 모든 도엽 명시적)
- 확정 후 영구 잠금 (현 단계 단일 사용자)
- verdict 오버라이드 시 사유 없이 저장 (필수)

# 핵심
- 모든 도엽 명시적 확정 (PROJECT_BRIEF 4.2절)
- 확정 후 변경 가능 (단일 사용자, Phase 9에서 권한 분기 검토)
- verdict 오버라이드는 사유 필수

# 검증
- "검수 확정" 클릭 시 AlertDialog
- 확정 시 reviewer_confirmed=true + 토스트
- 확정 진행률 회차 카드·RoundInfoPanel·툴바에 반영
- "verdict 조정" 모달 + 라디오 + 사유 (필수)
- 사유 빈 값 시 저장 막힘
- 저장 시 reviewer_verdict + reason
- 좌 패널 판정 박스에 둘 다 표시
- 대시보드 도엽 표에 "(조정)" 표시
- "조정 해제"로 롤백

각 파일 + 확정 화면 + verdict 조정 화면 보고.
```

---

## 8. Phase 6h — 자동 재실행 사전 경고 + 이력 + 안내 배너 데이터 연동

**핵심** (Phase 3d 보강): 재실행 시 검수자 변경 도엽이 있으면 사전 경고 다이얼로그 (영향 도엽·변경 건수 명시). 재실행 시 InspectionHistory에 auto_overwrite 기록. Phase 5f 안내 배너가 실 데이터로 동작.

**사전 조건**: Phase 6g 완료.

**프롬프트**:
```
Phase 6g 완료, Phase 6h 진행합니다.

먼저 PROJECT_BRIEF.md 2.2.3절 (자동 재실행 시 처리 + 사전 경고)과 3.7절 (InspectionHistory) + 6.5절 (덮어쓰기 정책)을 다시 읽어주세요.

# 작업

## A. 회차 재실행 사전 경고 다이얼로그 (Phase 3d 보강)

1. DeliveryList의 ⋮ 메뉴 "검수 재실행" 클릭 시 (Phase 3d의 단순 동작 교체):
   - 사전 검사: 회차의 도엽들 중 검수자 변경(reviewer_class·memo·is_user_added·is_deleted·reviewer_verdict 중 하나라도)이 있는지
   - 변경 있는 도엽 N개 + 변경 건수 M건 계산
   - AlertDialog (variant='danger'):
     - 제목: "검수 재실행 — 검수자 변경 덮어쓰기 경고"
     - 메시지: "이 회차에는 검수자 변경이 있는 도엽 N개 (총 변경 M건)가 있습니다. 재실행 시 모든 변경이 덮어쓰기됩니다."
     - 영향 도엽 목록 (도엽 코드 N개)
     - "재실행" / "취소"
   - 변경 없으면 다이얼로그 없이 즉시 진행 (Phase 3d 동작)

2. 재실행 진행:
   - useProjects.rerunDelivery(deliveryId)
   - 시뮬레이션 2.5초
   - 영향 도엽들에 대해 InspectionHistory에 auto_overwrite 기록:
     - { item_id, action: 'auto_overwrite', before: {...이전 reviewer 데이터}, after: null, performed_at, memo: '자동 재실행으로 덮어쓰기' }
   - sheet_results 새 자동 분석 결과로 교체
   - 모든 InspectionItem의 reviewer_class·memo·is_user_added·is_deleted·reviewer_verdict 초기화
   - 토스트: "재실행 완료. 검수자 변경 M건 덮어쓰기됨"

## B. InspectionHistory 기록 (모든 검수 액션)

3. Phase 6b·6c·6d·6e·6g의 모든 액션이 InspectionHistory 기록:
   - reviewer_classify: 분류 재지정 (Phase 6b)
   - reviewer_classify: 의견 입력 (Phase 6c) — 같은 액션, 다른 필드
   - user_add: 신규 추가 (Phase 6d)
   - soft_delete: 삭제 (Phase 6e)
   - restore: 복원 (Phase 6e)
   - verdict_override: verdict 조정 (Phase 6g)
   - auto_overwrite: 재실행 시 (Phase 6h A)

4. useInspectionItems 훅 내부에 자동 기록 로직:
   - update/add/remove 시 자동으로 InspectionHistory 추가
   - 별도 훅 useInspectionHistory 또는 useSheetHistory에 통합

## C. 도엽 단위 이력 패널

5. 정보 오버레이의 "이력" 탭 (항목 단위):
   - 그 항목의 모든 액션 시간순
   - 액션별 아이콘 + 시간 + 변경 내용

6. 좌 패널 또는 툴바에 "도엽 이력 보기" 버튼:
   - 클릭 시 Modal 또는 사이드 슬라이드 패널
   - 도엽 단위 모든 액션 (auto_overwrite 포함)
   - 시간순 정렬

## D. Phase 5f 자동 재실행 후 안내 배너 실 데이터 연동

7. AutoOverwriteBanner의 데이터 소스를 placeholder에서 실 데이터로:
   - useSheetHistory(sheetCode)로 InspectionHistory 조회
   - 가장 최근 auto_overwrite 액션 + 검수자가 보지 않은 시점 판정
   - 닫기 시점 in-memory 저장 (recentSeenAt[sheetCode] = Date.now())
   - 다른 도엽 갔다가 돌아와도 in-memory 유지

8. 배너의 "이력 보기" 버튼:
   - 클릭 시 도엽 단위 이력 패널 열기 (5번 항목)

# 금지
- 검수자 변경 보존 (PROJECT_BRIEF 6.5절 — 무조건 덮어쓰기)
- 사전 경고 누락 (변경 있는 도엽이 있으면 반드시)
- 이력 기록 누락 (모든 액션 기록)

# 핵심 (Phase 6의 시점 분리 완성)
- Phase 3d 단순 재실행 → Phase 6h 사전 경고 보강 ✓
- Phase 5f 안내 배너 UI → Phase 6h 실 데이터 연동 ✓

# 검증
- 재실행 시 변경 없는 도엽 → 즉시 진행 (Phase 3d 동작)
- 재실행 시 변경 있는 도엽 → 사전 경고 다이얼로그 + 영향 도엽 목록
- 재실행 후 InspectionHistory에 auto_overwrite 기록
- 재실행 후 도엽 진입 시 안내 배너 표시 (Phase 5f UI에 실 데이터)
- 모든 검수 액션 (분류/의견/추가/삭제/verdict)이 InspectionHistory 기록
- 정보 오버레이 "이력" 탭 동작
- 도엽 단위 "이력 보기" 동작

Phase 6 전체 완료 신호로:
- 8 sub-phase 모두 동작
- 검수자가 도엽 상세에서 모든 작업 가능
- 명시적 저장 + 이탈 가드
- 검수 확정 + verdict 오버라이드
- 자동 재실행 사전 경고 + 이력 + 안내 배너
- 회귀 검증 (Phase 0~5)

각 파일 + 사전 경고 화면 + 이력 패널 화면 + 안내 배너 실 데이터 연동 화면 보고.
```

---

## 9. Phase 6 종료 신호

8 sub-phase 모두 통과 + 검수 시나리오 (분류 재지정 → 의견 → 추가 → 삭제 → 저장 → 이탈 가드 → 확정 → verdict 조정 → 재실행 경고 → 이력) 통과:

1. DEV_LOG.md 항목 추가 (가장 큰 Phase 완료)
2. git tag (강력 권장)
3. Phase 7 시작 (마지막 핵심 Phase)
