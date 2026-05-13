# DEV_LOG.md — 수치도화 품질검증 지원 시스템 개발 진행 기록

> 본 문서는 각 Phase 작업 완료 시 진행 사실, 발견된 결정, 예외 사항을 기록합니다.  
> Claude.ai가 다음 세션 시작 시 본 문서를 읽고 컨텍스트를 복원합니다.  
> 항목은 시간 순서로 누적, **가장 최근 항목이 위에**.

---

## 기록 양식

각 항목은 다음 형식을 따릅니다:

```markdown
## YYYY-MM-DD — Phase Xy: [이름]

**상태**: 완료 / 진행 중 / 회귀 / 보류

**주요 산출물**:
- 새로 추가된 파일·디렉토리 (요약)
- 변경된 핵심 설정

**발견된 결정 / 예외**:
- 무엇이 PROJECT_BRIEF에 없어서 새로 결정했는지
- 무엇을 우회 처리했는지
- 다음 Phase에 영향 줄 사항

**검증 결과**:
- [ ] 체크리스트 항목 (해당 PHASE 파일의 검증 기준)

**다음 작업**: Phase Xz
```

---

## (작성 시작 — 가장 최근 항목이 위)

## YYYY-MM-DD — 프로젝트 문서 작성 완료, Phase 0 진입 준비

**상태**: 완료

**주요 산출물**:
- 마스터 문서 7개:
  - PROJECT_BRIEF.md (시스템 정의)
  - DESIGN_SYSTEM.md (시각 토큰)
  - CLAUDE.md (작업 원칙)
  - TECH_STACK_REFERENCE.md (aerial 패턴 매핑)
  - DEV_PLAN.md (진행 흐름 + Phase 인덱스)
  - DEV_LOG.md (본 문서)
  - README.md (프로젝트 진입점)
- Phase 명세 8개: phases/PHASE_0.md ~ PHASE_7.md
- 참고 자료: reference/demo.jsx, reference/siqms-deploy/ (와이어프레임)

**주요 결정 사항 요약**:
- 프로젝트 코드명: `cartography-review` (mqv·sigms에서 변경)
- 옵션 B 기술 스택: JavaScript (.jsx) + Vite + Tailwind + Context+훅 + react-router HashRouter + georaster + 자체 컴포넌트 (Radix·AG Grid·react-hot-toast 금지)
- 도메인 용어 변경: "재도화필요" → "재검토 대상", "검수 실패" → "분석 처리 오류", "변화탐지 항목" → "검수 항목"
- 도엽별 회차 누적 (같은 batch에 도엽마다 다른 round 가능)
- 검수자 verdict 오버라이드 (reviewer_verdict 필드)
- 자동 재실행 = 무조건 덮어쓰기 + 사전 경고 다이얼로그 + InspectionHistory 기록
- 모든 데이터 접근은 커스텀 훅 통과 (컴포넌트의 직접 import 금지)
- 도엽 인접 인덱스는 빌드 단계 사전 생성 (런타임 계산 금지)

**다음 작업**: Phase 0a (JavaScript + Vite 골격)

---

<!--
첫 Phase 작업 시작 시 위 항목 위에 새 항목 추가.
예시:

## 2026-05-15 — Phase 0a: JavaScript + Vite 골격

**상태**: 완료

**주요 산출물**:
- npm create vite@latest cartography-review -- --template react
- vite.config.js에 @/ alias = src/ 매핑
- jsconfig.json paths 설정
- App.jsx placeholder

**발견된 결정 / 예외**:
- (없음, 명세대로 진행)

**검증 결과**:
- [x] npm run dev placeholder 페이지 표시
- [x] npm run build 에러 없음
- [x] @/ alias 작동
- [x] TypeScript 파일 0건

**다음 작업**: Phase 0b (Tailwind + 권역 8색 + cn())
-->
