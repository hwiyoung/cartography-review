# cartography-review

수치도화 품질검증 지원 시스템 — 운영 시스템 구축 프로젝트

---

## 시스템 정체성

**본 시스템은 품질을 결정하는 시스템이 아니라 검수자의 품질 검증 작업을 지원하는 보조 도구다.** 시스템의 자동 분석 결과는 "1차 분류"이며, 도엽의 최종 품질 판단 권한은 항상 검수자에게 있다.

- **사용자**: 품관원 검수자 1명 (단일 사용자)
- **범위**: 수치도화 수행업체의 DXF 산출물 분석·검토 지원
- **현 단계**: 와이어프레임을 운영 시스템으로 격상하는 마이그레이션 (정적 데이터 + 시뮬레이션)

---

## 폴더 구조

```
cartography-review/
├── README.md                    # 본 문서 (프로젝트 진입점)
├── PROJECT_BRIEF.md             # 시스템 정의 마스터 (최종 결정권)
├── DESIGN_SYSTEM.md             # 시각 토큰 권위
├── CLAUDE.md                    # Claude Code 작업 원칙
├── TECH_STACK_REFERENCE.md      # aerial-survey-manager 패턴 매핑
├── DEV_PLAN.md                  # 진행 흐름 + Phase 인덱스
├── DEV_LOG.md                   # 진행 기록 (Phase 완료마다 추가)
│
├── phases/                      # Phase별 정밀 명세 + 프롬프트
│   ├── PHASE_0.md               # 기초 인프라
│   ├── PHASE_1.md               # 디자인 시스템
│   ├── PHASE_2.md               # 대시보드 시각
│   ├── PHASE_3.md               # 대시보드 갭
│   ├── PHASE_4.md               # 위저드
│   ├── PHASE_5.md               # 도엽 상세 시각
│   ├── PHASE_6.md               # 도엽 상세 인터랙션 ★
│   └── PHASE_7.md               # 도엽 상세 부가 기능
│
├── reference/                   # 참고 자료 (코드 베이스 아님)
│   ├── demo.jsx                 # 시각 검증 데모
│   └── siqms-deploy/            # 와이어프레임 (Phase 0e에서 GeoJSON 복사용)
│
└── (Phase 0a 진행 후 생성)
    ├── src/                     # 코드
    ├── public/                  # 정적 자산
    ├── scripts/                 # 빌드 스크립트
    ├── package.json
    ├── vite.config.js
    ├── jsconfig.json
    └── .gitignore
```

---

## 처음 시작하는 방법

### 1. 필수 사전 준비

- **와이어프레임 배치**: `reference/siqms-deploy/` 경로에 와이어프레임 폴더 배치
  - `reference/siqms-deploy/public/data/`에 GeoJSON 파일들이 있어야 Phase 0e 작업 가능

### 2. 문서 읽기 순서 (처음 한 번)

다음 순서로 문서를 읽으면 프로젝트 전체 흐름이 이해됩니다:

1. **본 문서 (README.md)** — 폴더 구조와 흐름
2. **PROJECT_BRIEF.md** — 시스템 정의·도메인 스키마·결정 사항
3. **CLAUDE.md** — Claude Code 작업 원칙 (158줄, 가벼움)
4. **DEV_PLAN.md** — Phase 0~11 진행 흐름과 의존성
5. **DESIGN_SYSTEM.md** — 시각 토큰 (작업 시점에 참조)
6. **TECH_STACK_REFERENCE.md** — aerial 패턴 (작업 시점에 참조)

### 3. Phase 진행 흐름

각 Phase는 `phases/PHASE_X.md`에 정밀 명세 + 프롬프트가 있습니다.

**한 Sub-Phase의 작업 흐름**:

1. `phases/PHASE_X.md`에서 해당 Sub-Phase의 "프롬프트" 섹션 찾기
2. 프롬프트 코드 블록 통째로 복사
3. VS Code의 Claude Code에 붙여넣기
4. Claude Code가 작업 수행 + 검증 결과 보고
5. 사용자 검증 → 통과 시 다음 Sub-Phase / 실패 시 교정 프롬프트

**매 세션 시작 시** (Claude Code 첫 메시지):
프롬프트 자체가 필요한 문서를 명시하지만, 새 세션이면 추가로 다음을 명시해주세요:
- PROJECT_BRIEF.md, CLAUDE.md, TECH_STACK_REFERENCE.md, DEV_LOG.md를 먼저 읽기
- 진행할 PHASE 파일 (예: `phases/PHASE_0.md`)도 읽기

### 4. 첫 작업 시작

**Phase 0a부터 시작**:

```
1. phases/PHASE_0.md 열기
2. 1절 (Phase 0a) 의 "프롬프트" 섹션 코드 블록 복사
3. VS Code Claude Code에 붙여넣기
4. Claude Code 작업 결과 검증
5. 검증 통과 시 phases/PHASE_0.md의 2절 (Phase 0b) 로 진행
```

---

## Phase 개요 (전체 11개, 핵심 8개)

| Phase | 이름 | 명세 파일 | 예상 |
|---|---|---|---|
| **0** | 기초 인프라 | `phases/PHASE_0.md` | 3~5일 |
| **1** | 디자인 시스템 적용 | `phases/PHASE_1.md` | 4~6일 |
| **2** | 대시보드 시각 | `phases/PHASE_2.md` | 5~7일 |
| **3** | 대시보드 갭 채우기 | `phases/PHASE_3.md` | 4~6일 |
| **4** | 위저드 마이그레이션 | `phases/PHASE_4.md` | 4~5일 |
| **5** | 도엽 상세 시각 | `phases/PHASE_5.md` | 4~5일 |
| **6** | 도엽 상세 핵심 인터랙션 ★ | `phases/PHASE_6.md` | 8~12일 |
| **7** | 도엽 상세 부가 기능 | `phases/PHASE_7.md` | 5~7일 |
| 8 | 시스템 설정 | (진행 시점 작성) | 3~5일 |
| 9 | 인증 도입 | (진행 시점 작성) | 2~3일 |
| 10 | 백엔드 연동 | 별도 작업 | 별도 |
| 11 | 운영 안정화 | 별도 작업 | 별도 |

**현 우선순위**: Phase 0~7 (핵심 기능 완성).

---

## 문서 충돌 우선순위

```
PROJECT_BRIEF.md  >  DESIGN_SYSTEM.md  >  CLAUDE.md  >  TECH_STACK_REFERENCE.md  >  DEV_PLAN.md  >  phases/PHASE_X.md
```

새 결정이 필요한 상황에서 추측 금지. PROJECT_BRIEF.md 9절(후속 결정)에 등록하거나 작성자에게 질문.

---

## 작업자에게 — 의사결정이 필요한 시점

다음 상황에서는 추측하지 말고 작성자에게 질문:

- PROJECT_BRIEF.md 9절(후속 결정)에 해당하는 결정 발생
- 새 라이브러리 / 새 라우트 / 새 도메인 용어 도입
- DESIGN_SYSTEM.md에 없는 시각 토큰 추가
- aerial 패턴이 본 시스템에 부적합한 케이스

답변을 받은 후 영향받는 문서(PROJECT_BRIEF / CLAUDE / TECH_STACK_REFERENCE / PHASE 파일)를 갱신하고 진행.

---

## 라이선스 / 기타

(향후 추가)
