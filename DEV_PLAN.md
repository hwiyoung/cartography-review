# DEV_PLAN.md — 수치도화 품질검증 지원 시스템 개발 진행 계획

> 본 문서는 본 프로젝트의 **단계별 진행 흐름과 전체 Phase 인덱스**를 정의한다.  
> 각 Phase의 정밀 명세 + Claude Code 프롬프트는 `phases/PHASE_X.md` 파일에 분리되어 있다.

---

## 0. 작업 흐름 (Workflow)

본 프로젝트는 **Claude.ai(설계 검증) + Claude Code(구현) 협업** 방식.

### 0.1 역할 분담

| 역할 | 담당 |
|---|---|
| **사용자** | 의사결정, 검증, 다음 단계 승인 |
| **Claude.ai** | 결정 사항 검토, 문서 갱신, 시점에 따른 프롬프트 미세 조정 |
| **Claude Code (VS Code)** | 실제 코드 작성·실행·검증 |

### 0.2 한 Phase의 라이프사이클

```
1. 사용자가 phases/PHASE_X.md의 해당 Sub-Phase 프롬프트 복사
   ↓
2. (필요 시) Claude.ai에서 직전 Phase 결과 반영해 프롬프트 미세 조정
   ↓
3. VS Code의 Claude Code에 프롬프트 붙여넣기
   ↓
4. Claude Code 작업 수행 → 검증 체크리스트로 결과 보고
   ↓
5. 사용자가 결과 검증
   - 통과 → DEV_LOG.md에 기록 추가, 다음 Sub-Phase로
   - 실패 → 교정 프롬프트 작성 → 3번으로
```

### 0.3 매 세션 시작 시 흐름

새 Claude.ai 또는 Claude Code 세션 시작 시:

**Claude.ai에게**:
```
지금 본 프로젝트(cartography-review/)를 진행 중. DEV_LOG.md 마지막 항목은 [...]
```

**Claude Code에게**: 첫 메시지에 다음 5개 문서 + 진행할 PHASE 파일 1개 읽기 요청
- PROJECT_BRIEF.md (시스템 정의)
- CLAUDE.md (작업 원칙)
- TECH_STACK_REFERENCE.md (aerial 패턴 매핑)
- DEV_LOG.md (이전 진행 상황)
- phases/PHASE_X.md (현재 진행할 Phase만)

본 DEV_PLAN.md는 처음 한 번만 읽으면 됨 (전체 흐름 파악용).

---

## 1. 전체 Phase 개요

| Phase | 이름 | 핵심 산출 | 명세 파일 | 예상 |
|---|---|---|---|---|
| **0** | 기초 인프라 | Vite+JS + Tailwind + Router + Context+훅 + 도메인 모델 | `phases/PHASE_0.md` | 3~5일 |
| **1** | 디자인 시스템 적용 | 13개 공통 컴포넌트 + ToastProvider | `phases/PHASE_1.md` | 4~6일 |
| **2** | 대시보드 마이그레이션 (시각) | 좌 사이드바 + 우 메인 + 정보 패널 3변형 + 통합 지도 | `phases/PHASE_2.md` | 5~7일 |
| **3** | 대시보드 갭 채우기 | 검색·필터·정렬·알림·⋮메뉴·다중 비교 | `phases/PHASE_3.md` | 4~6일 |
| **4** | 위저드 마이그레이션 | 납품 접수 + 도엽별 회차 자동 산출 | `phases/PHASE_4.md` | 4~5일 |
| **5** | 도엽 상세 시각 | 툴바 + 좌/우 패널 + 지도 + georaster + 4가지 이동 UI | `phases/PHASE_5.md` | 4~5일 |
| **6** | 도엽 상세 핵심 인터랙션 ★ | 분류 재지정·의견·신규·삭제·저장·이탈 가드·확정·verdict 오버라이드·이력·자동 재실행 경고 | `phases/PHASE_6.md` | 8~12일 |
| **7** | 도엽 상세 부가 기능 | 다운로드·회차 비교·인접 이동·검색·단축키 동작 | `phases/PHASE_7.md` | 5~7일 |
| **8** | 시스템 설정 화면 | `/settings` + 권역·업체 마스터 + 운영 파라미터 | (8차 작성) | 3~5일 |
| **9** | 인증 도입 | 로그인 + AuthContext + JWT + 라우트 가드 | (8차 작성) | 2~3일 |
| **9~10 사이** | API 인터페이스 정의 | API_CONTRACT.md (백엔드 팀 협의) | 별도 |
| **10** | 백엔드 연동 | 정적 → API 교체 + 파일 업로드 + WebSocket | 별도 |
| **11** | 운영 안정화 | 에러 추적·성능·로깅·a11y | 별도 |

**현 단계 우선순위**: Phase 0~7. Phase 8~11은 우선순위 낮음.

---

## 2. Phase 의존성 그래프

```
Phase 0 (기초)
  ├─ 0a (JS+Vite) → 0b (Tailwind+토큰) → 0c (ESLint) → 0d (Router) → 0e (Context+훅+도메인+더미)
  │
  └─ Phase 0e의 산출(9개 훅, 더미 데이터, 인접 인덱스)이 이후 모든 Phase의 기반

Phase 1 (디자인 시스템)
  └─ Phase 0 의존. 13개 컴포넌트 + ToastProvider

Phase 2 (대시보드 시각)
  └─ Phase 0e (훅) + Phase 1 (컴포넌트) 의존

Phase 3 (대시보드 갭)
  └─ Phase 2 의존

Phase 4 (위저드)
  └─ Phase 0e + Phase 1 의존. Phase 2와 독립 (병렬 작업 가능)

Phase 5 (도엽 상세 시각)
  └─ Phase 0e + Phase 1 의존. Phase 2~4와 독립

Phase 6 (도엽 상세 인터랙션)
  └─ Phase 5 의존. Phase 3의 재실행 단순 동작이 Phase 6에서 사전 경고 다이얼로그로 보강됨

Phase 7 (도엽 상세 부가)
  └─ Phase 5 + Phase 6 의존. Phase 5의 단축키 안내 UI가 Phase 7에서 동작 추가됨
```

**시점 분리 명시 사항** (한 기능이 두 Phase에 걸친 경우):

| 기능 | 시점 분리 |
|---|---|
| 회차 재실행 | Phase 3 (단순 동작) → Phase 6 (사전 경고 다이얼로그 보강) |
| 단축키 | Phase 5 (안내 UI) → Phase 7 (동작 추가) |
| 인접 도엽 이동 | Phase 5 (UI 골조) → Phase 7 (동작 추가) |
| 도엽 검색·최근 도엽 | Phase 5 (UI 골조) → Phase 7 (동작 추가) |
| 다운로드 메뉴 | Phase 5 (메뉴 UI) → Phase 7 (생성 동작) |

---

## 3. 비상 상황 대응

### 3.1 Claude Code가 PROJECT_BRIEF 결정을 어겼을 때

```
방금 작성한 코드는 [PROJECT_BRIEF.md X절 / CLAUDE.md Y절] 위반입니다.

위반 내용: [구체적으로]
영향: [어디서 문제 됨]
교정: [무엇을 어떻게]

다시 수정해주세요. 같은 종류의 위반이 다른 파일에도 있는지 확인해주세요.
```

### 3.2 새 결정이 필요할 때

진행 멈추고 Claude.ai에게:
1. 무엇이 막혔는지 (구체적 코드 또는 결정 사항)
2. 옵션 후보 (있으면)
3. 영향 범위

Claude.ai가 PROJECT_BRIEF / CLAUDE / TECH_STACK_REFERENCE / 해당 PHASE 파일 갱신 → DEV_LOG에 기록 → Claude Code 재개.

### 3.3 Phase 도중 백트래킹

이전 Phase 결정 오류 발견 시:
1. DEV_LOG에 회귀 기록
2. 영향 받는 PHASE 파일 재정의
3. 다시 진행

회귀가 잦으면 진행 흐름이 잘못되었다는 신호. 재설계 검토.

---

## 4. 산출물 추적

각 Phase 완료 시 권장 (선택):
- `git tag phase-Xy-complete`
- 또는 commit 메시지에 "Phase Xy 완료" 명시
- DEV_LOG.md 갱신

문제 발생 시 `git checkout phase-Xy-complete`로 복귀 가능.

---

## 5. 참고 문서

본 문서를 포함한 프로젝트 문서 구조:

```
cartography-review/
├── README.md                    # 프로젝트 진입점
├── PROJECT_BRIEF.md             # 시스템 정의 (변경 거의 없음)
├── DESIGN_SYSTEM.md             # 시각 토큰 (변경 거의 없음)
├── CLAUDE.md                    # Claude Code 작업 원칙
├── TECH_STACK_REFERENCE.md      # aerial 패턴 매핑
├── DEV_PLAN.md (본 문서)         # 진행 흐름 + Phase 인덱스
├── DEV_LOG.md                   # 진행 기록 (매 Phase 완료 시 추가)
├── phases/
│   ├── PHASE_0.md               # Phase 0 (0a~0e) 정밀 명세 + 프롬프트
│   ├── PHASE_1.md               # Phase 1 (1a~1d) 정밀 명세 + 프롬프트
│   ├── PHASE_2.md               # Phase 2 (2a~2f) 정밀 명세 + 프롬프트
│   ├── PHASE_3.md               # Phase 3 (3a~3e) 정밀 명세 + 프롬프트
│   ├── PHASE_4.md               # Phase 4 정밀 명세 + 프롬프트
│   ├── PHASE_5.md               # Phase 5 정밀 명세 + 프롬프트
│   ├── PHASE_6.md               # Phase 6 정밀 명세 + 프롬프트
│   └── PHASE_7.md               # Phase 7 정밀 명세 + 프롬프트
└── reference/
    ├── demo.jsx                 # 디자인 데모 (시각 의문 시 비교 참조)
    └── siqms-deploy/            # 와이어프레임 (Phase 0e에서 GeoJSON 복사용)
```

문서 충돌 시 우선순위:
```
PROJECT_BRIEF.md  >  DESIGN_SYSTEM.md  >  CLAUDE.md  >  TECH_STACK_REFERENCE.md  >  DEV_PLAN.md  >  PHASE_X.md
```

PHASE 파일은 본 DEV_PLAN을 보강하는 역할. PHASE 파일이 PROJECT_BRIEF를 위반하면 PROJECT_BRIEF가 우선.

---

## 6. PHASE 파일의 구조

각 PHASE 파일은 다음 구조를 따른다:

```markdown
# PHASE_X.md — [Phase 이름]

## 0. Phase X 개요
- 목적 (PROJECT_BRIEF의 어느 절을 구현하는지 명시)
- 사전 조건 (어느 Phase의 산출물에 의존하는지)
- 종료 기준
- 작업 단위 분할 (Sub-Phase 목록)

## 1. Phase Xa — [Sub-Phase 이름]
### 목적
### 작업 범위 (do)
### 하지 말 것 (don't)
### 검증 체크리스트
### 프롬프트
[자기 완결적 프롬프트 — 작업 범위·하지 말 것·검증을 모두 포함하므로 사용자가 그대로 복사해서 Claude Code에 붙여넣을 수 있음]

## 2. Phase Xb — ...
...

## N. Phase X 종료 신호
[전체 Sub-Phase 통과 + 회귀 검증 후 다음 Phase로 전환]
```

**프롬프트 사용법**:
1. 사용자가 Sub-Phase의 "프롬프트" 섹션 안의 코드 블록을 복사
2. VS Code의 Claude Code에 붙여넣기
3. Claude Code가 작업 수행 후 검증 체크리스트로 결과 보고
4. 사용자가 검증 통과 시 다음 Sub-Phase로

프롬프트는 자기 완결적이라 PHASE 파일 자체를 Claude Code에 보낼 필요 없음. 단, Claude Code 첫 세션 시 매 세션 시작 시 흐름(0.3절)에 따라 PROJECT_BRIEF·CLAUDE·TECH_STACK_REFERENCE·DEV_LOG·해당 PHASE 파일은 사전에 읽혀 있어야 함.
