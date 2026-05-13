import React, { useState, useEffect } from 'react';
import {
  Search, Bell, Settings, User, MapPin, Building2, Package, Download, Save,
  CheckCircle, PenTool, Trash2, Tag, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  ChevronLeft, ChevronRight, Eye, EyeOff, X, MoreVertical, Loader2, Info,
  AlertTriangle, AlertCircle, Plus, FileText, Image as ImageIcon, ChevronDown,
  Check, Filter, RefreshCw, Upload, Layers, Maximize2, Minus, Edit3
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// DESIGN TOKENS — PROJECT_BRIEF 1.4절
// ─────────────────────────────────────────────────────────────
const REGIONS = [
  { id: 'R1', name: '수도권남부', color: '#0284c7', tw: 'sky-600',     totalSheets: 1712 },
  { id: 'R2', name: '수도권북부', color: '#4f46e5', tw: 'indigo-600',  totalSheets: 1655 },
  { id: 'R3', name: '강원',       color: '#0e7490', tw: 'cyan-700',    totalSheets: 2512 },
  { id: 'R4', name: '충청',       color: '#0d9488', tw: 'teal-600',    totalSheets: 2348 },
  { id: 'R5', name: '전라서부',   color: '#4d7c0f', tw: 'lime-700',    totalSheets: 2595 },
  { id: 'R6', name: '전라동부',   color: '#a16207', tw: 'yellow-700',  totalSheets: 2055 },
  { id: 'R7', name: '경북',       color: '#e11d48', tw: 'rose-600',    totalSheets: 2337 },
  { id: 'R8', name: '경남',       color: '#db2777', tw: 'pink-600',    totalSheets: 1950 },
];

const CLASS_MAP = {
  new:        { label: '누락',     color: '#dc2626' },
  demolished: { label: '초과',     color: '#16a34a' },
  updated:    { label: '묘사',     color: '#2563eb' },
  unchanged:  { label: '이상없음', color: '#94a3b8' },
  rejected:   { label: '재분류',   color: '#b45309' },
};

const PASS_THRESHOLD = 5;

// ─────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────
const initialProjects = {
  R1: {
    companies: [
      {
        id: 'C1', name: '(주)한국공간정보', contact: '02-1234-5678', manager: '김검수',
        deliveries: [
          {
            id: 'del_R1_C1_001', date: '2026-01-15', rcv_no: 'A-2026-0115',
            sheet_nos: ['36701065','36701066','36701067','36701075','36701076','36701077','36701085','36701086','36701087'],
            insp_status: '완료', is_error: false, error_msg: null,
            sheet_results: {
              '36701065': { round: 1, insp_type: '최초 납품', error_rate: 2.1, verdict: '통과',      reviewer_confirmed: false },
              '36701066': { round: 1, insp_type: '최초 납품', error_rate: 8.4, verdict: '재도화필요', reviewer_confirmed: false },
              '36701067': { round: 1, insp_type: '최초 납품', error_rate: 0.5, verdict: '통과',      reviewer_confirmed: false },
              '36701075': { round: 1, insp_type: '최초 납품', error_rate: 1.2, verdict: '통과',      reviewer_confirmed: false },
              '36701076': { round: 1, insp_type: '최초 납품', error_rate: 6.7, verdict: '재도화필요', reviewer_confirmed: false },
              '36701077': { round: 1, insp_type: '최초 납품', error_rate: 3.1, verdict: '통과',      reviewer_confirmed: false },
              '36701085': { round: 1, insp_type: '최초 납품', error_rate: 11.2,verdict: '재도화필요', reviewer_confirmed: false },
              '36701086': { round: 1, insp_type: '최초 납품', error_rate: 0.9, verdict: '통과',      reviewer_confirmed: true },
              '36701087': { round: 1, insp_type: '최초 납품', error_rate: 4.2, verdict: '통과',      reviewer_confirmed: false },
            },
          },
          {
            id: 'del_R1_C1_002', date: '2026-02-20', rcv_no: 'A-2026-0220',
            sheet_nos: ['36701066','36701076','36701085'],
            insp_status: '완료', is_error: false, error_msg: null,
            sheet_results: {
              '36701066': { round: 2, insp_type: '재납품', error_rate: 3.4, verdict: '통과',      reviewer_confirmed: false },
              '36701076': { round: 2, insp_type: '재납품', error_rate: 1.8, verdict: '통과',      reviewer_confirmed: true  },
              '36701085': { round: 2, insp_type: '재납품', error_rate: 6.2, verdict: '재도화필요', reviewer_confirmed: false },
            },
          },
        ],
      },
      {
        id: 'C2', name: '(주)대한측량', contact: '02-9876-5432', manager: '이담당',
        deliveries: [
          {
            id: 'del_R1_C2_001', date: '2026-01-20', rcv_no: 'A-2026-0120',
            sheet_nos: ['36701055','36701056','36701057','36701058','36701068','36701078'],
            insp_status: '진행중', is_error: false, error_msg: null,
            sheet_results: {},
          },
        ],
      },
    ],
  },
  R4: {
    companies: [
      {
        id: 'C3', name: '(주)지오테크', contact: '042-555-1234', manager: '박검수',
        deliveries: [
          {
            id: 'del_R4_C3_001', date: '2026-01-25', rcv_no: 'B-2026-0125',
            sheet_nos: ['36608021','36608022','36608023'],
            insp_status: '오류', is_error: true,
            error_msg: 'DXF 형식 오류: 레이어 구조 불일치',
            sheet_results: {},
          },
        ],
      },
    ],
  },
};

// 검수 항목 mock (도엽 상세 뷰용)
const inspectionItemsMock = [
  { id: 'i1', auto_class: 'new',        area_m2: 245, x: 60, y: 35, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i2', auto_class: 'new',        area_m2: 180, x: 35, y: 55, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i3', auto_class: 'demolished', area_m2: 320, x: 75, y: 60, reviewer_class: 'demolished', reviewer_memo: '확인 완료' },
  { id: 'i4', auto_class: 'updated',    area_m2: 95,  x: 50, y: 75, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i5', auto_class: 'new',        area_m2: 410, x: 25, y: 30, reviewer_class: 'rejected',   reviewer_memo: '그림자 오인식' },
  { id: 'i6', auto_class: 'updated',    area_m2: 155, x: 65, y: 45, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i7', auto_class: 'demolished', area_m2: 220, x: 45, y: 25, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i8', auto_class: 'new',        area_m2: 130, x: 80, y: 80, reviewer_class: null,         reviewer_memo: '' },
  { id: 'i9', auto_class: 'updated',    area_m2: 275, x: 30, y: 70, reviewer_class: null,         reviewer_memo: '' },
];

// ─────────────────────────────────────────────────────────────
// 한국 권역 추상 SVG 좌표 (viewBox 100x140 기준)
// 8개 폴리곤이 명확히 구분되도록 단순화
// ─────────────────────────────────────────────────────────────
const REGION_PATHS = {
  R1: 'M 22,38 L 38,32 L 45,42 L 42,52 L 32,55 L 22,50 Z',           // 수도권남부 (서북)
  R2: 'M 38,18 L 56,18 L 60,32 L 45,42 L 38,32 L 35,22 Z',           // 수도권북부 (북중)
  R3: 'M 56,18 L 80,22 L 82,42 L 70,50 L 60,32 Z',                   // 강원 (동북)
  R4: 'M 32,55 L 42,52 L 60,55 L 62,70 L 48,75 L 30,72 Z',           // 충청 (중)
  R5: 'M 30,72 L 48,75 L 48,90 L 38,105 L 25,98 L 22,82 Z',          // 전라서부 (남서)
  R6: 'M 48,75 L 62,70 L 70,82 L 65,98 L 48,105 L 38,105 L 48,90 Z', // 전라동부 (남중)
  R7: 'M 62,70 L 82,42 L 92,55 L 88,75 L 80,85 L 70,82 Z',           // 경북 (동중)
  R8: 'M 70,82 L 80,85 L 88,98 L 78,112 L 65,108 L 65,98 Z',         // 경남 (남동)
};

// ─────────────────────────────────────────────────────────────
// 헬퍼 함수
// ─────────────────────────────────────────────────────────────
const regionStat = (rid, projects) => {
  const p = projects[rid];
  if (!p) return null;
  const delivered = p.companies.reduce((a, c) => a + c.deliveries.reduce((b, d) => b + d.sheet_nos.length, 0), 0);
  const done = p.companies.reduce((a, c) => a + c.deliveries.filter(d => d.insp_status === '완료').reduce((b, d) => b + d.sheet_nos.length, 0), 0);
  const hasErr = p.companies.some(c => c.deliveries.some(d => d.insp_status === '오류'));
  const region = REGIONS.find(r => r.id === rid);
  const pct = region ? Math.round(done / region.totalSheets * 100) : 0;
  return { delivered, done, pct, hasErr };
};

// ─────────────────────────────────────────────────────────────
// 공통 컴포넌트
// ─────────────────────────────────────────────────────────────

// 상태 배지 (회차 / 판정)
function Badge({ kind, children }) {
  const styles = {
    'progress':   'bg-amber-50 text-amber-600 border-amber-200',
    'done':       'bg-emerald-50 text-emerald-600 border-emerald-100',
    'error':      'bg-red-50 text-red-600 border-red-100',
    'pass':       'bg-emerald-50 text-emerald-700 border-emerald-100',
    'redo':       'bg-amber-50 text-amber-700 border-amber-200',
    'first':      'bg-blue-50 text-blue-600 border-blue-100',
    'redelivery': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-bold border ${styles[kind]}`}>
      {children}
    </span>
  );
}

// 버튼 - primary
function PrimaryButton({ children, onClick, disabled, size = 'md', icon: Icon, className = '' }) {
  const sizes = {
    sm: 'h-7 px-3 text-xs',
    md: 'h-9 px-4 text-sm',
    lg: 'h-10 px-5 text-sm',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${sizes[size]} ${className} inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-colors active:scale-95
        ${disabled
          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
          : 'bg-blue-600 text-white hover:bg-blue-700'}`}
    >
      {Icon && <Icon size={14} strokeWidth={2.5} />}
      {children}
    </button>
  );
}

// 버튼 - secondary
function SecondaryButton({ children, onClick, disabled, size = 'md', icon: Icon, className = '' }) {
  const sizes = {
    sm: 'h-7 px-3 text-xs',
    md: 'h-9 px-4 text-sm',
    lg: 'h-10 px-5 text-sm',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${sizes[size]} ${className} inline-flex items-center justify-center gap-1.5 rounded-lg font-normal border transition-colors
        ${disabled
          ? 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// 글로벌 헤더
// ─────────────────────────────────────────────────────────────
function Header({ view, region, company, delivery, sheet, onHome }) {
  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center px-4 gap-3 flex-shrink-0">
      {/* 로고 */}
      <button onClick={onHome} className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
          <Layers size={16} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="font-bold text-sm text-slate-900">품질검증</span>
      </button>

      <div className="w-px h-5 bg-slate-200" />

      {/* Breadcrumb */}
      {view === 'dashboard' && (
        <span className="text-sm font-bold text-slate-900">수치도화 품질검증 지원 시스템</span>
      )}
      {view === 'sheet-detail' && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button onClick={onHome} className="text-blue-600 hover:underline font-bold">품질검증 지원 시스템</button>
          <span className="text-slate-300">›</span>
          <span>{region?.name}</span>
          <span className="text-slate-300">›</span>
          <span>{company?.name}</span>
          <span className="text-slate-300">›</span>
          <span className="font-bold text-slate-900">{sheet?.sheet_no}</span>
        </div>
      )}

      <div className="flex-1" />

      {/* 우측 메뉴 */}
      <div className="flex items-center gap-1">
        <button className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center relative">
          <Bell size={16} className="text-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <button className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
          <Settings size={16} className="text-slate-600" />
        </button>
        <div className="w-px h-5 bg-slate-200 mx-1" />
        <button className="flex items-center gap-2 h-8 px-2 rounded-lg hover:bg-slate-100">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
            <User size={12} className="text-blue-600" strokeWidth={2.5} />
          </div>
          <span className="text-xs font-bold text-slate-700">검수자</span>
        </button>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// 화면 1: 검수 현황 대시보드
// ─────────────────────────────────────────────────────────────
function Dashboard({ projects, onAddDelivery, onGoSheetDetail, onRerun }) {
  const [selRegionId, setSelRegionId] = useState('R1');
  const [selCompanyId, setSelCompanyId] = useState('C1');
  const [selRoundIdx, setSelRoundIdx] = useState(1); // 회차 인덱스 (와이어프레임 deliveries[i])
  const [selSheet, setSelSheet] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | progress | done | error

  const region = REGIONS.find(r => r.id === selRegionId);
  const project = selRegionId ? projects[selRegionId] : null;
  const company = project && selCompanyId ? project.companies.find(c => c.id === selCompanyId) : null;
  const delivery = company && selRoundIdx != null ? company.deliveries[selRoundIdx] : null;

  // 권역 변경 → 하위 리셋
  const handleSelRegion = (rid) => {
    setSelRegionId(prev => prev === rid ? null : rid);
    setSelCompanyId(null);
    setSelRoundIdx(null);
    setSelSheet(null);
  };
  const handleSelCompany = (cid) => {
    setSelCompanyId(prev => prev === cid ? null : cid);
    setSelRoundIdx(null);
    setSelSheet(null);
  };
  const handleSelRound = (idx) => {
    setSelRoundIdx(prev => prev === idx ? null : idx);
    setSelSheet(null);
  };

  return (
    <div className="flex h-full overflow-hidden">

      {/* ───── 좌측 사이드바 (360px) ───── */}
      <aside className="w-[360px] bg-white border-r border-slate-200 flex flex-col overflow-hidden flex-shrink-0">

        {/* 검색바 */}
        <div className="p-3 border-b border-slate-100 flex-shrink-0">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="도엽·권역·업체·접수번호 검색"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-md text-xs placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white"
            />
          </div>

          {/* 필터 칩 */}
          <div className="flex gap-1 mt-2">
            {[
              { k: 'all',      l: '전체' },
              { k: 'progress', l: '진행중' },
              { k: 'done',     l: '완료' },
              { k: 'error',    l: '오류' },
            ].map(f => (
              <button
                key={f.k}
                onClick={() => setStatusFilter(f.k)}
                className={`h-6 px-2 text-[10px] rounded-full font-bold border transition-colors ${
                  statusFilter === f.k
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>

        {/* 납품 접수 등록 버튼 */}
        <div className="p-3 border-b border-slate-100 flex-shrink-0">
          <PrimaryButton onClick={() => setShowWizard(true)} icon={Plus} className="w-full">
            납품 접수 등록
          </PrimaryButton>
        </div>

        {/* 권역 그리드 */}
        <div className="p-3 border-b border-slate-100 flex-shrink-0">
          <div className="text-[10px] font-bold text-slate-500 mb-2 tracking-wider">권역 선택</div>
          <div className="grid grid-cols-2 gap-1.5">
            {REGIONS.map(r => {
              const stat = regionStat(r.id, projects);
              const isSel = selRegionId === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => handleSelRegion(r.id)}
                  className={`text-left p-2 rounded-md border-2 transition-colors ${
                    isSel ? 'bg-slate-50' : 'bg-white hover:bg-slate-50 border-slate-100'
                  }`}
                  style={isSel ? { borderColor: r.color } : {}}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: stat ? r.color : '#cbd5e1' }} />
                      <span className="text-[11px] font-bold" style={{ color: isSel ? r.color : '#0f172a' }}>{r.name}</span>
                    </div>
                    {stat?.hasErr && <span className="text-[9px] font-bold text-red-600">오류</span>}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    총 <span className="font-bold text-slate-600">{r.totalSheets.toLocaleString()}</span>도엽
                    {stat && <span className="ml-1">· 납품 {stat.delivered}</span>}
                  </div>
                  {stat ? (
                    <>
                      <div className="h-1 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${stat.pct}%`, background: r.color }} />
                      </div>
                      <div className="text-[9px] font-bold mt-1" style={{ color: r.color }}>{stat.pct}% 완료</div>
                    </>
                  ) : (
                    <div className="text-[9px] text-slate-300 mt-1">미활성</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 업체 목록 */}
        {project && (
          <div className="p-3 border-b border-slate-100 flex-shrink-0">
            <div className="text-[10px] font-bold text-slate-500 mb-2 tracking-wider">담당 업체</div>
            {project.companies.map(c => {
              const isSel = selCompanyId === c.id;
              const hasErr = c.deliveries.some(d => d.insp_status === '오류');
              const hasRun = c.deliveries.some(d => d.insp_status === '진행중');
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelCompany(c.id)}
                  className={`w-full text-left p-2.5 mb-1.5 rounded-md border-2 transition-colors ${
                    isSel
                      ? 'bg-blue-50 border-blue-600'
                      : hasErr
                        ? 'bg-red-50 border-red-200 hover:bg-red-100'
                        : 'bg-white border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className={`text-xs font-bold truncate ${isSel ? 'text-blue-600' : hasErr ? 'text-red-700' : 'text-slate-900'}`}>
                        {c.name}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 truncate">{c.manager} · {c.contact}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-[10px] text-slate-500">{c.deliveries.length}회 납품</div>
                      {hasErr && <div className="text-[10px] text-red-600 font-bold">오류</div>}
                      {hasRun && !hasErr && <div className="text-[10px] text-amber-600 font-bold">진행중</div>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 회차 목록 */}
        {company && (
          <div className="flex-1 overflow-auto p-3">
            <div className="text-[10px] font-bold text-slate-500 mb-2 tracking-wider flex items-center justify-between">
              <span>납품 회차</span>
              <button className="font-normal text-slate-400 hover:text-slate-600 text-[10px]">최신순 ↓</button>
            </div>
            {company.deliveries.map((d, idx) => {
              const isSel = selRoundIdx === idx;
              const reDo = Object.values(d.sheet_results || {}).filter(r => r.verdict === '재도화필요').length;
              const pass = Object.values(d.sheet_results || {}).filter(r => r.verdict === '통과').length;
              // batch 안의 도엽 회차 분포
              const roundsInBatch = [...new Set(Object.values(d.sheet_results || {}).map(r => r.round))].sort();

              return (
                <div
                  key={idx}
                  className={`mb-2 rounded-md border-2 overflow-hidden transition-colors ${
                    isSel
                      ? 'border-blue-600'
                      : d.insp_status === '오류'
                        ? 'border-red-200'
                        : 'border-slate-100'
                  }`}
                >
                  <button
                    onClick={() => handleSelRound(idx)}
                    className={`w-full p-2.5 flex items-center justify-between transition-colors ${
                      isSel
                        ? 'bg-blue-50'
                        : d.insp_status === '오류'
                          ? 'bg-red-50 hover:bg-red-100'
                          : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Package size={12} className={isSel ? 'text-blue-600' : 'text-slate-400'} />
                      <span className={`text-xs font-bold ${isSel ? 'text-blue-600' : d.insp_status === '오류' ? 'text-red-700' : 'text-slate-900'}`}>
                        {d.date}
                      </span>
                      {roundsInBatch.length === 1 ? (
                        <span className="text-[10px] text-slate-500">batch · {roundsInBatch[0]}차</span>
                      ) : (
                        <span className="text-[10px] text-slate-500">batch · {roundsInBatch.join('/')}차 혼재</span>
                      )}
                      {d.insp_status === '진행중' && <Badge kind="progress"><Loader2 size={8} className="animate-spin" />진행중</Badge>}
                      {d.insp_status === '완료' && <Badge kind="done"><Check size={8} />완료</Badge>}
                      {d.insp_status === '오류' && <Badge kind="error"><AlertCircle size={8} />오류</Badge>}
                    </div>
                    <button className="w-5 h-5 rounded hover:bg-white flex items-center justify-center" onClick={e => e.stopPropagation()}>
                      <MoreVertical size={12} className="text-slate-400" />
                    </button>
                  </button>
                  {isSel && (
                    <div className="px-2.5 py-2 bg-white border-t border-slate-200 text-[10px] text-slate-500 leading-relaxed">
                      <div><span className="text-slate-400">접수:</span> <span className="font-bold text-slate-700">{d.rcv_no}</span></div>
                      <div className="mt-0.5">도엽 <span className="font-bold text-slate-700">{d.sheet_nos.length}개</span></div>
                      {d.insp_status === '완료' && (
                        <div className="mt-0.5">
                          <span className="text-emerald-600 font-bold">통과 {pass}</span>
                          <span className="mx-1 text-slate-300">·</span>
                          <span className="text-amber-700 font-bold">재도화필요 {reDo}</span>
                        </div>
                      )}
                      {d.is_error && <div className="mt-1 text-red-600 text-[10px]">{d.error_msg}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </aside>

      {/* ───── 우측 메인 ───── */}
      <main className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
        {/* 컨텍스트 헤더 */}
        <div className="px-5 py-3 bg-white border-b border-slate-200 flex-shrink-0">
          <div className="text-sm font-bold text-slate-900">
            {[region?.name, company?.name, delivery?.date].filter(Boolean).join(' › ') || '수치도화 품질검증 지원 시스템'}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-3">
          {/* 통합 지도 카드 */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3">
            <UnifiedMap
              selRegion={region}
              delivery={delivery}
              selSheet={selSheet}
              onSelectSheet={setSelSheet}
              onSelectRegion={handleSelRegion}
              projects={projects}
            />
          </div>

          {/* 단일 도엽 요약 카드 */}
          {delivery?.insp_status === '완료' && selSheet && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-slate-900 font-mono">{selSheet.sheet_no}</span>
                  <Badge kind={selSheet.verdict === '재도화필요' ? 'redo' : 'pass'}>{selSheet.verdict}</Badge>
                  <Badge kind={selSheet.insp_type === '재납품' ? 'redelivery' : 'first'}>
                    {selSheet.round}차 {selSheet.insp_type}
                  </Badge>
                </div>
                <div className="text-xs text-slate-500">
                  오류율 <span className={`font-bold ${selSheet.error_rate > PASS_THRESHOLD ? 'text-amber-700' : 'text-emerald-600'}`}>{selSheet.error_rate}%</span>
                  <span className="mx-1.5 text-slate-300">·</span>
                  변화탐지 항목 9건
                </div>
              </div>
              <PrimaryButton onClick={() => onGoSheetDetail(selSheet, region, company)}>
                상세 보기
                <ChevronRight size={14} strokeWidth={2.5} />
              </PrimaryButton>
            </div>
          )}

          {/* 정보 패널 (3변형) */}
          {!region && <DefaultInfoPanel projects={projects} />}
          {region && !delivery && <RegionInfoPanel project={project} region={region} />}
          {delivery && (
            <RoundInfoPanel
              delivery={delivery}
              selSheet={selSheet}
              onRerun={() => onRerun(selRegionId, selCompanyId, selRoundIdx)}
            />
          )}
        </div>
      </main>

      {/* 위저드 모달 */}
      {showWizard && (
        <DeliveryWizard
          projects={projects}
          initialRegionId={selRegionId}
          initialCompanyId={selCompanyId}
          onClose={() => setShowWizard(false)}
          onRegister={(rid, data) => {
            onAddDelivery(rid, data);
            setShowWizard(false);
          }}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 통합 지도 (한국 SVG mock)
// ─────────────────────────────────────────────────────────────
function UnifiedMap({ selRegion, delivery, selSheet, onSelectSheet, onSelectRegion, projects }) {
  const [hover, setHover] = useState(null);

  // 회차의 도엽 격자 (mock 좌표)
  const sheetCells = delivery && selRegion
    ? delivery.sheet_nos.map((no, i) => ({
        no,
        // 권역 영역 안에 4x3 그리드로 배치 mock
        x: 30 + (i % 4) * 4,
        y: 40 + Math.floor(i / 4) * 4,
      }))
    : [];

  return (
    <div className="relative rounded-lg overflow-hidden bg-slate-100 border border-slate-200" style={{ height: 460 }}>
      <svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {/* 권역 폴리곤 */}
        {REGIONS.map(r => {
          const isSel = selRegion?.id === r.id;
          const isHover = hover === r.id;
          const stat = regionStat(r.id, projects);
          const showSheets = isSel && delivery?.insp_status === '완료';

          return (
            <g key={r.id}>
              <path
                d={REGION_PATHS[r.id]}
                fill={r.color}
                fillOpacity={isSel ? 0.18 : isHover ? 0.14 : stat ? 0.08 : 0.04}
                stroke={r.color}
                strokeWidth={isSel ? 0.6 : isHover ? 0.4 : stat ? 0.25 : 0.15}
                strokeDasharray={!stat ? '1.5,1' : undefined}
                style={{ cursor: !showSheets ? 'pointer' : 'default', transition: 'all 0.15s' }}
                onMouseEnter={() => setHover(r.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => !showSheets && onSelectRegion(r.id)}
              />
              {/* 권역 라벨 */}
              <text
                x={REGION_PATHS[r.id].match(/M ([\d.]+),([\d.]+)/) ? null : null}
                style={{ pointerEvents: 'none' }}
                textAnchor="middle"
                fontSize="3"
                fontWeight="700"
                fill={isSel || isHover ? r.color : '#475569'}
                {...regionLabelPos(r.id)}
              >
                {r.name}
              </text>
            </g>
          );
        })}

        {/* 도엽 격자 (회차 완료 시) */}
        {sheetCells.map(cell => {
          const res = delivery.sheet_results[cell.no];
          if (!res) return null;
          const isSel = selSheet?.sheet_no === cell.no;
          const isPass = res.verdict === '통과';

          return (
            <g key={cell.no}>
              <rect
                x={cell.x}
                y={cell.y}
                width="3"
                height="3"
                fill={isSel ? '#3b82f6' : isPass ? '#22c55e' : '#f97316'}
                fillOpacity={isSel ? 0.6 : 0.5}
                stroke={isSel ? '#1d4ed8' : isPass ? '#16a34a' : '#c2410c'}
                strokeWidth={isSel ? 0.4 : 0.15}
                style={{ cursor: 'pointer', transition: 'all 0.1s' }}
                onClick={() => {
                  if (isSel) {
                    onSelectSheet(null);
                  } else {
                    onSelectSheet({
                      sheet_no: cell.no,
                      round: res.round,
                      insp_type: res.insp_type,
                      error_rate: res.error_rate,
                      verdict: res.verdict,
                    });
                  }
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* 좌상단 컨텍스트 라벨 */}
      <div className="absolute top-3 left-3 bg-white/95 rounded-md px-2.5 py-1 border border-slate-200 text-[10px] font-bold text-slate-600">
        {!selRegion && '전국'}
        {selRegion && !delivery && selRegion.name}
        {delivery && `${selRegion?.name} · ${delivery.date}`}
      </div>

      {/* 좌하단 범례 */}
      {delivery?.insp_status === '완료' && (
        <div className="absolute bottom-3 left-3 bg-white/95 rounded-md px-2.5 py-1.5 border border-slate-200 flex gap-3 text-[10px]">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2 rounded-sm bg-emerald-500 border border-emerald-600" />
            <span className="text-emerald-700 font-bold">통과</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2 rounded-sm bg-orange-500 border border-orange-600" />
            <span className="text-amber-700 font-bold">재도화필요</span>
          </div>
        </div>
      )}

      {/* 진행중/오류 안내 */}
      {delivery && delivery.insp_status !== '완료' && selRegion && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/95 rounded-xl px-5 py-3 border-2 text-center"
          style={{ borderColor: delivery.insp_status === '진행중' ? '#ca8a04' : '#dc2626' }}>
          <div className="flex items-center gap-2 justify-center">
            {delivery.insp_status === '진행중' ? (
              <Loader2 size={14} className="animate-spin text-amber-600" />
            ) : (
              <AlertCircle size={14} className="text-red-600" />
            )}
            <span className="text-sm font-bold" style={{ color: delivery.insp_status === '진행중' ? '#a16207' : '#dc2626' }}>
              {delivery.insp_status === '진행중' ? '검수 진행 중…' : '검수 실패'}
            </span>
          </div>
        </div>
      )}

      {/* 우상단 줌 컨트롤 */}
      <div className="absolute top-3 right-3 bg-white rounded-md border border-slate-200 flex flex-col">
        <button className="w-7 h-7 hover:bg-slate-50 flex items-center justify-center border-b border-slate-100">
          <Plus size={12} className="text-slate-600" />
        </button>
        <button className="w-7 h-7 hover:bg-slate-50 flex items-center justify-center">
          <Minus size={12} className="text-slate-600" />
        </button>
      </div>
    </div>
  );
}

// 권역 라벨 좌표 (수동 배치)
function regionLabelPos(rid) {
  const positions = {
    R1: { x: 32, y: 45 },
    R2: { x: 48, y: 28 },
    R3: { x: 70, y: 35 },
    R4: { x: 46, y: 65 },
    R5: { x: 35, y: 90 },
    R6: { x: 53, y: 88 },
    R7: { x: 78, y: 65 },
    R8: { x: 75, y: 98 },
  };
  return positions[rid] || { x: 50, y: 50 };
}

// ─────────────────────────────────────────────────────────────
// 정보 패널 - 전국 (Default)
// ─────────────────────────────────────────────────────────────
function DefaultInfoPanel({ projects }) {
  const totalAll = REGIONS.reduce((a, r) => a + r.totalSheets, 0);
  let deliveredAll = 0, doneAll = 0, passAll = 0, reDoAll = 0;
  Object.values(projects).forEach(p => {
    p.companies.forEach(c => {
      c.deliveries.forEach(d => {
        deliveredAll += d.sheet_nos.length;
        if (d.insp_status === '완료') doneAll += d.sheet_nos.length;
        Object.values(d.sheet_results || {}).forEach(r => {
          if (r.verdict === '통과') passAll++;
          if (r.verdict === '재도화필요') reDoAll++;
        });
      });
    });
  });

  const stats = [
    { l: '총 도엽',       v: totalAll.toLocaleString(),    sub: '전국 8개 권역',         color: 'slate' },
    { l: '총 납품 도엽',  v: deliveredAll.toLocaleString(), sub: '누적 납품',             color: 'blue' },
    { l: '검수 완료',     v: doneAll.toLocaleString(),      sub: '완료 회차 기준',        color: 'emerald' },
    { l: '통과',          v: passAll.toString(),            sub: `오류율 ${PASS_THRESHOLD}% 이하`, color: 'emerald' },
    { l: '재도화필요',    v: reDoAll.toString(),            sub: `오류율 ${PASS_THRESHOLD}% 초과`, color: 'amber' },
    { l: '검수 실패',     v: '1',                           sub: '처리 실패 회차',         color: 'red' },
  ];

  const colorMap = {
    slate:   { bg: 'bg-slate-50',   text: 'text-slate-900' },
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-700' },
    red:     { bg: 'bg-red-50',     text: 'text-red-600' },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
      <div className="text-sm font-bold text-slate-900 mb-3">전국 통계</div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {stats.map(s => {
          const c = colorMap[s.color];
          return (
            <div key={s.l} className={`${c.bg} rounded-lg p-3`}>
              <div className="text-[10px] text-slate-500 mb-1">{s.l}</div>
              <div className={`text-xl font-bold leading-none ${c.text}`}>{s.v}</div>
              <div className="text-[10px] text-slate-500 mt-1">{s.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="text-sm font-bold text-slate-900 mb-2 mt-4">권역별 진행률</div>
      <div className="space-y-1.5">
        {REGIONS.map(r => {
          const stat = regionStat(r.id, {});
          return (
            <div key={r.id} className="flex items-center gap-2">
              <div className="w-20 text-xs text-slate-500 font-bold flex-shrink-0">{r.name}</div>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: '0%', background: r.color }} />
              </div>
              <div className="w-10 text-right text-[11px] text-slate-300 font-bold flex-shrink-0">미활성</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 정보 패널 - 권역
// ─────────────────────────────────────────────────────────────
function RegionInfoPanel({ project, region }) {
  if (!project) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 text-center text-slate-400 text-xs">
        이 권역은 아직 활성화되지 않았습니다.
      </div>
    );
  }

  const totalSheets = region.totalSheets;
  const delivered = new Set();
  project.companies.forEach(c => c.deliveries.forEach(d => {
    if (d.insp_status === '완료' || d.insp_status === '진행중') {
      d.sheet_nos.forEach(n => delivered.add(n));
    }
  }));
  const deliveredCount = delivered.size;
  let pass = 0, redo = 0;
  project.companies.forEach(c => c.deliveries.forEach(d => {
    Object.values(d.sheet_results || {}).forEach(r => {
      if (r.verdict === '통과') pass++;
      if (r.verdict === '재도화필요') redo++;
    });
  }));
  const errRound = project.companies.reduce((a, c) => a + c.deliveries.filter(d => d.insp_status === '오류').length, 0);
  const pct = v => Math.round(v / totalSheets * 100);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <div className="flex justify-between items-center mb-3">
          <div className="text-sm font-bold text-slate-900">검수 현황 통계</div>
          <div className="text-xs text-slate-400">분모: 총 도엽 {totalSheets.toLocaleString()}개</div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { l: '총 도엽',    v: totalSheets.toLocaleString(), sub: '권역 전체',           bg: 'bg-slate-50',   text: 'text-slate-900', barPct: null },
            { l: '납품 도엽',  v: deliveredCount,                sub: `${pct(deliveredCount)}%`, bg: 'bg-blue-50',  text: 'text-blue-600',  barPct: pct(deliveredCount) },
            { l: '통과',       v: pass,                          sub: `${pct(pass)}%`,            bg: 'bg-emerald-50',text: 'text-emerald-600', barPct: pct(pass) },
            { l: '재도화필요', v: redo,                          sub: `${pct(redo)}%`,            bg: 'bg-amber-50', text: 'text-amber-700', barPct: pct(redo) },
          ].map(s => (
            <div key={s.l} className={`${s.bg} rounded-lg p-3 text-center`}>
              <div className="text-[10px] text-slate-500 mb-1">{s.l}</div>
              <div className={`text-xl font-bold leading-none ${s.text}`}>{s.v}</div>
              {s.barPct !== null && (
                <div className="h-1 bg-slate-200 rounded-full mt-2 overflow-hidden">
                  <div className="h-full rounded-full bg-current" style={{ width: `${s.barPct}%` }} />
                </div>
              )}
              <div className={`text-[10px] mt-1 font-bold ${s.text}`}>{s.sub}</div>
            </div>
          ))}
        </div>

        {errRound > 0 && (
          <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle size={14} />
            <span>검수 실패 <span className="font-bold">{errRound}회차</span> — 오류 회차의 도엽은 미납품으로 처리됩니다.</span>
          </div>
        )}
      </div>

      {/* 업체별 회차 타임라인 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <div className="text-sm font-bold text-slate-900 mb-1">납품·검수 진행 타임라인</div>
        <div className="text-[11px] text-slate-400 mb-3">회차 카드에 마우스를 올리면 상세 정보가 표시됩니다</div>

        {project.companies.map(c => (
          <div key={c.id} className="mb-5 last:mb-0">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 mb-3">
              <span className="text-xs font-bold text-slate-900">{c.name}</span>
              <span className="text-[11px] text-slate-400">{c.manager}</span>
            </div>
            <div className="flex items-start gap-0 overflow-x-auto pb-1">
              {c.deliveries.length === 0 && (
                <div className="text-xs text-slate-400 px-4 py-3 bg-slate-50 rounded-md border border-dashed border-slate-200">
                  납품 없음
                </div>
              )}
              {c.deliveries.map((d, i) => {
                const stMap = {
                  '완료':   { bg: 'bg-emerald-50', bd: 'border-emerald-300', tx: 'text-emerald-600', icon: Check,    iconBg: 'bg-emerald-500' },
                  '진행중': { bg: 'bg-amber-50',   bd: 'border-amber-300',   tx: 'text-amber-600',   icon: Loader2,  iconBg: 'bg-amber-500' },
                  '오류':   { bg: 'bg-red-50',     bd: 'border-red-300',     tx: 'text-red-600',     icon: AlertCircle, iconBg: 'bg-red-500' },
                };
                const st = stMap[d.insp_status] || stMap['완료'];
                const reDo = Object.values(d.sheet_results || {}).filter(r => r.verdict === '재도화필요').length;
                const pass = Object.values(d.sheet_results || {}).filter(r => r.verdict === '통과').length;
                const Icon = st.icon;
                const rounds = [...new Set(Object.values(d.sheet_results || {}).map(r => r.round))].sort();

                return (
                  <div key={i} className="flex items-center flex-shrink-0">
                    <div className={`w-32 ${st.bg} ${st.bd} border-2 rounded-lg p-2.5 cursor-pointer hover:shadow-md transition-shadow`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900">{d.date}</span>
                        {rounds.length === 1 ? (
                          <Badge kind={rounds[0] === 1 ? 'first' : 'redelivery'}>
                            {rounds[0]}차
                          </Badge>
                        ) : (
                          <Badge kind="redelivery">혼재</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <div className={`w-5 h-5 rounded-full ${st.iconBg} flex items-center justify-center flex-shrink-0`}>
                          <Icon size={11} className={`text-white ${d.insp_status === '진행중' ? 'animate-spin' : ''}`} strokeWidth={3} />
                        </div>
                        <div>
                          <div className={`text-[10px] font-bold ${st.tx}`}>{d.insp_status}</div>
                          <div className="text-[10px] text-slate-500">{d.sheet_nos.length}도엽</div>
                        </div>
                      </div>
                      {d.insp_status === '완료' && (
                        <div className="flex gap-1.5 px-1.5 py-1 bg-white/60 rounded text-[10px] mt-1.5">
                          <span className="text-emerald-600 font-bold">통과 {pass}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-amber-700 font-bold">재도화 {reDo}</span>
                        </div>
                      )}
                      {d.insp_status === '오류' && (
                        <div className="text-[10px] text-red-600 mt-1 leading-snug">재실행 필요</div>
                      )}
                    </div>
                    {i < c.deliveries.length - 1 && (
                      <div className="w-8 flex items-center justify-center pt-1 flex-shrink-0">
                        <ArrowRight size={14} className="text-slate-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 정보 패널 - 회차
// ─────────────────────────────────────────────────────────────
function RoundInfoPanel({ delivery, selSheet, onRerun }) {
  if (delivery.insp_status === '진행중') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 text-center">
        <Loader2 size={28} className="animate-spin text-amber-600 mx-auto mb-3" />
        <div className="text-sm font-bold text-amber-700 mb-1">검수 진행 중</div>
        <div className="text-xs text-slate-500 mb-4">DXF 데이터 분석 및 도엽별 검수를 수행하고 있습니다.</div>
        <div className="h-2 bg-amber-50 rounded-full max-w-xs mx-auto overflow-hidden">
          <div className="h-full bg-amber-500 rounded-full" style={{ width: '60%' }} />
        </div>
      </div>
    );
  }

  if (delivery.insp_status === '오류') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={18} className="text-red-600" />
          <span className="text-sm font-bold text-red-600">검수 실패</span>
        </div>
        <div className="p-3 bg-red-50 border border-red-100 rounded-md text-xs text-red-900 mb-3">
          {delivery.error_msg}
        </div>
        <div className="text-xs text-slate-500 mb-4">오류가 발생하여 검수 결과가 없습니다. 데이터를 확인 후 재처리하세요.</div>
        <div className="flex gap-2">
          <button onClick={onRerun} className="flex-1 h-9 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-colors">
            <RefreshCw size={14} />
            검수 재실행
          </button>
          <SecondaryButton icon={Upload} className="flex-1">데이터 재업로드</SecondaryButton>
        </div>
      </div>
    );
  }

  const results = delivery.sheet_results || {};
  const passN = Object.values(results).filter(r => r.verdict === '통과').length;
  const reDoN = Object.values(results).filter(r => r.verdict === '재도화필요').length;
  const avgErr = delivery.sheet_nos.length > 0
    ? (delivery.sheet_nos.reduce((a, no) => a + (results[no]?.error_rate || 0), 0) / delivery.sheet_nos.length).toFixed(1)
    : 0;

  const stats = [
    { l: '납품 도엽',   v: delivery.sheet_nos.length, bg: 'bg-slate-50',   text: 'text-slate-900' },
    { l: '통과',        v: passN,                     bg: 'bg-emerald-50', text: 'text-emerald-600' },
    { l: '재도화필요',  v: reDoN,                     bg: 'bg-amber-50',   text: 'text-amber-700' },
    { l: '평균 오류율', v: `${avgErr}%`,              bg: 'bg-slate-50',   text: Number(avgErr) > PASS_THRESHOLD ? 'text-amber-700' : 'text-emerald-600' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-bold text-slate-900">검수 결과</div>
        <SecondaryButton size="sm" icon={Download}>다운로드</SecondaryButton>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-3">
        {stats.map(s => (
          <div key={s.l} className={`${s.bg} rounded-lg p-3 text-center`}>
            <div className="text-[10px] text-slate-500 mb-1">{s.l}</div>
            <div className={`text-xl font-bold leading-none ${s.text}`}>{s.v}</div>
          </div>
        ))}
      </div>

      <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-md text-[11px] text-slate-500 mb-3">
        ※ 판정 기준: 오류율 <span className="font-bold text-slate-900">{PASS_THRESHOLD}% 이하</span> → 통과 · 초과 → 재도화필요
      </div>

      {/* 도엽별 결과 표 */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex justify-between text-xs">
          <span className="font-bold text-slate-700">도엽별 검수 결과</span>
          <span className="text-slate-400">{delivery.sheet_nos.length}개</span>
        </div>
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 sticky top-0">
              <tr className="border-b border-slate-200">
                <th className="text-left px-3 py-2 text-slate-500 font-bold">도엽번호</th>
                <th className="text-center px-3 py-2 text-slate-500 font-bold">차수/유형</th>
                <th className="text-right px-3 py-2 text-slate-500 font-bold">오류율</th>
                <th className="text-center px-3 py-2 text-slate-500 font-bold">판정</th>
              </tr>
            </thead>
            <tbody>
              {delivery.sheet_nos.map(no => {
                const r = results[no];
                const isSel = selSheet?.sheet_no === no;
                return (
                  <tr key={no} className={`border-b border-slate-100 last:border-b-0 ${isSel ? 'bg-blue-50' : ''}`}>
                    <td className={`px-3 py-2 font-mono ${isSel ? 'text-blue-600 font-bold' : 'text-slate-900'}`}>{no}</td>
                    <td className="px-3 py-2 text-center">
                      <Badge kind={r?.insp_type === '재납품' ? 'redelivery' : 'first'}>
                        {r?.round}차 {r?.insp_type}
                      </Badge>
                    </td>
                    <td className={`px-3 py-2 text-right font-bold ${r?.error_rate > PASS_THRESHOLD ? 'text-amber-700' : 'text-emerald-600'}`}>
                      {r?.error_rate}%
                    </td>
                    <td className="px-3 py-2 text-center">
                      <Badge kind={r?.verdict === '재도화필요' ? 'redo' : 'pass'}>{r?.verdict}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 화면 2: 납품 접수 등록 위저드
// ─────────────────────────────────────────────────────────────
function DeliveryWizard({ projects, initialRegionId, initialCompanyId, onClose, onRegister }) {
  const [step, setStep] = useState(1);
  const [rid, setRid] = useState(initialRegionId || '');
  const [cid, setCid] = useState(initialCompanyId || '');
  const [rcvNo, setRcvNo] = useState('');
  const [reqDate, setReqDate] = useState('');
  const [dxfUploaded, setDxfUploaded] = useState(false);
  const [orthoUploaded, setOrthoUploaded] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0); // 0=대기, 1~3=진행, 4=완료
  const [analysisResult, setAnalysisResult] = useState(null);

  const project = rid ? projects[rid] : null;
  const company = project?.companies.find(c => c.id === cid);
  const bothReady = dxfUploaded && orthoUploaded;
  const step1OK = rid && cid && rcvNo && reqDate;

  const handleStartAnalysis = () => {
    setAnalysisStep(1);
    setTimeout(() => setAnalysisStep(2), 1000);
    setTimeout(() => {
      setAnalysisStep(3);
      // 도엽별 회차 산출 결과 mock — 도엽 3개 중 2개는 재납품(2차), 1개는 최초(1차)
      const result = [
        { no: '36701066', round: 2, insp_type: '재납품' },
        { no: '36701076', round: 2, insp_type: '재납품' },
        { no: '36701090', round: 1, insp_type: '최초 납품' },
      ];
      setAnalysisResult(result);
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-[560px] max-h-[92vh] flex flex-col">

        {/* 헤더 */}
        <div className="h-14 px-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0">
          <div>
            <div className="text-sm font-bold text-slate-900">납품 접수 등록</div>
            <div className="text-[10px] text-slate-400 mt-0.5">등록 완료 시 검수가 즉시 실행됩니다</div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-md hover:bg-slate-200 flex items-center justify-center">
            <X size={14} className="text-slate-600" />
          </button>
        </div>

        {/* 단계 진행 */}
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2 flex-shrink-0">
          {['공문 정보', '파일 분석', '최종 확인'].map((l, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-1.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  step > i + 1 ? 'bg-blue-600 text-white' :
                  step === i + 1 ? 'bg-blue-600 text-white' :
                  'bg-slate-100 text-slate-400'
                }`}>
                  {step > i + 1 ? <Check size={11} strokeWidth={3} /> : i + 1}
                </div>
                <span className={`text-xs ${step === i + 1 ? 'text-blue-600 font-bold' : step > i + 1 ? 'text-slate-700' : 'text-slate-400'}`}>{l}</span>
              </div>
              {i < 2 && <ChevronRight size={12} className="text-slate-300" />}
            </React.Fragment>
          ))}
        </div>

        {/* 본문 */}
        <div className="flex-1 overflow-auto px-6 py-5">
          {step === 1 && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-600 font-bold block mb-1.5">권역 <span className="text-red-500">*</span></label>
                <select
                  value={rid}
                  onChange={e => { setRid(e.target.value); setCid(''); }}
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs focus:outline-none focus:border-blue-400 focus:bg-white"
                >
                  <option value="">권역을 선택하세요</option>
                  {REGIONS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-600 font-bold block mb-1.5">업체 <span className="text-red-500">*</span></label>
                <select
                  value={cid}
                  onChange={e => setCid(e.target.value)}
                  disabled={!project}
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs disabled:text-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white"
                >
                  <option value="">{project ? '업체를 선택하세요' : '권역 선택 후 활성화'}</option>
                  {project?.companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 font-bold block mb-1.5">담당자</label>
                  <input
                    value={company?.manager || ''}
                    readOnly
                    placeholder="업체 선택 후 자동 입력"
                    className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 font-bold block mb-1.5">연락처</label>
                  <input
                    value={company?.contact || ''}
                    readOnly
                    placeholder="업체 선택 후 자동 입력"
                    className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 font-bold block mb-1.5">접수번호 <span className="text-red-500">*</span></label>
                  <input
                    value={rcvNo}
                    onChange={e => setRcvNo(e.target.value)}
                    placeholder="A-2026-0315"
                    className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 font-bold block mb-1.5">검증의뢰일 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={reqDate}
                    onChange={e => setReqDate(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 rounded-md flex items-start gap-2 mt-1">
                <Info size={14} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-[11px] text-blue-700 leading-relaxed">
                  납품 회차와 검수유형은 <span className="font-bold">단계 2 자료 분석 결과에서 도엽별로 자동 산출</span>됩니다.
                  같은 batch 안에서도 도엽마다 회차가 다를 수 있습니다 (예: 도엽 A=1차 최초, 도엽 B=2차 재납품).
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {analysisStep === 0 ? (
                <>
                  <FileDropzone
                    label="수치도화 파일 (DXF)"
                    icon={FileText}
                    hint=".dxf 형식 · 단일 파일"
                    uploaded={dxfUploaded}
                    fileName="digital_map_2026_r2.dxf"
                    onUpload={() => setDxfUploaded(true)}
                    onRemove={() => setDxfUploaded(false)}
                  />
                  <FileDropzone
                    label="항공정사영상"
                    icon={ImageIcon}
                    hint=".tif / .tiff / .img 형식"
                    uploaded={orthoUploaded}
                    fileName="ortho_2026_r2.tif"
                    onUpload={() => setOrthoUploaded(true)}
                    onRemove={() => setOrthoUploaded(false)}
                  />
                  {bothReady ? (
                    <PrimaryButton onClick={handleStartAnalysis} icon={Loader2} className="w-full mt-2">
                      파일 분석 시작
                    </PrimaryButton>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-md text-xs text-slate-500 text-center">
                      DXF 파일과 항공정사영상을 모두 업로드해야 분석을 시작할 수 있습니다
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-xs font-bold text-slate-900 mb-3">파일 처리 현황</div>
                    {[
                      { l: 'DXF → SHP 변환',  d: 'CAD 파일을 공간 데이터 형식으로 변환 중...' },
                      { l: '도엽 격자 교차 분석', d: '변환된 SHP와 도엽 인덱스 격자를 교차 분석 중...' },
                      { l: '분류 완료',        d: '도엽별 회차/유형 자동 분류가 완료되었습니다.' },
                    ].map((s, i) => {
                      const done = analysisStep > i + 1, active = analysisStep === i + 1;
                      return (
                        <div key={i} className="flex items-start gap-2.5 mb-2.5 last:mb-0">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                            done ? 'bg-emerald-500' : active ? 'bg-blue-600' : 'bg-slate-200'
                          }`}>
                            {done ? <Check size={10} className="text-white" strokeWidth={3} /> :
                             active ? <Loader2 size={10} className="text-white animate-spin" /> :
                             <span className="text-[9px] font-bold text-slate-400">{i + 1}</span>}
                          </div>
                          <div>
                            <div className={`text-xs font-bold ${done ? 'text-emerald-600' : active ? 'text-blue-600' : 'text-slate-400'}`}>{s.l}</div>
                            {active && <div className="text-[11px] text-slate-500 mt-0.5">{s.d}</div>}
                            {done && i === 2 && analysisResult && (
                              <div className="text-[11px] text-emerald-600 mt-0.5">총 {analysisResult.length}개 도엽 산출 완료</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {analysisStep === 3 && analysisResult && (
                    <>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                        <div className="text-xs font-bold text-slate-700 mb-2">자동 분류 결과 (도엽별)</div>
                        <div className="text-[11px] text-slate-500 leading-relaxed mb-2">
                          이 batch의 도엽들이 각자 다른 회차/유형으로 분류되었습니다.
                          최초 납품 1개, 재납품 2개.
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex justify-between text-xs">
                          <span className="font-bold text-slate-700">산출된 도엽 목록</span>
                          <span className="text-slate-400">총 {analysisResult.length}개</span>
                        </div>
                        <table className="w-full text-xs">
                          <thead className="bg-white">
                            <tr className="border-b border-slate-100">
                              <th className="text-left px-3 py-2 text-slate-500 font-bold">도엽번호</th>
                              <th className="text-center px-3 py-2 text-slate-500 font-bold">자동 산출 회차</th>
                              <th className="text-right px-3 py-2 text-slate-500 font-bold">검수 유형</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analysisResult.map(s => (
                              <tr key={s.no} className="border-b border-slate-100 last:border-b-0">
                                <td className="px-3 py-2 font-mono text-slate-900">{s.no}</td>
                                <td className="px-3 py-2 text-center font-bold text-slate-700">{s.round}차</td>
                                <td className="px-3 py-2 text-right">
                                  <Badge kind={s.insp_type === '재납품' ? 'redelivery' : 'first'}>{s.insp_type}</Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                <div className="text-xs font-bold text-blue-700 mb-3">납품 접수 요약</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['권역', REGIONS.find(r => r.id === rid)?.name],
                    ['업체', company?.name],
                    ['접수번호', rcvNo],
                    ['검증의뢰일', reqDate],
                    ['산출 도엽', `총 ${analysisResult?.length || 0}개`],
                    ['회차 분포', '1차 1개 / 2차 2개'],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-white rounded-md p-2 border border-blue-100">
                      <div className="text-[10px] text-slate-500">{k}</div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                <div className="text-xs font-bold text-amber-700 mb-1">등록 즉시 검수가 시작됩니다</div>
                <div className="text-[11px] text-amber-700 leading-relaxed">
                  등록 완료 후 시스템이 자동으로 검수를 실행합니다. 결과는 좌측 납품 회차 목록에서 확인하세요.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className="h-16 px-6 border-t border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0">
          <SecondaryButton onClick={step === 1 ? onClose : () => setStep(s => s - 1)}>
            {step === 1 ? '취소' : '← 이전'}
          </SecondaryButton>
          {step === 1 && (
            <PrimaryButton disabled={!step1OK} onClick={() => setStep(2)}>
              다음 <ChevronRight size={14} strokeWidth={2.5} />
            </PrimaryButton>
          )}
          {step === 2 && (
            <PrimaryButton disabled={analysisStep !== 3} onClick={() => setStep(3)}>
              {analysisStep === 0 ? '파일 업로드 필요' :
               analysisStep < 3 ? '분석 중...' : '확인 완료'}
              <ChevronRight size={14} strokeWidth={2.5} />
            </PrimaryButton>
          )}
          {step === 3 && (
            <PrimaryButton onClick={() => onRegister(rid, { cid, rcvNo, reqDate, sheets: analysisResult })}>
              등록 및 검수 시작
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}

function FileDropzone({ label, icon: Icon, hint, uploaded, fileName, onUpload, onRemove }) {
  if (uploaded) {
    return (
      <div>
        <label className="text-xs text-slate-600 font-bold block mb-1.5">{label} <span className="text-red-500">*</span></label>
        <div className="p-3 border-2 border-emerald-300 bg-emerald-50 rounded-lg flex items-center gap-3">
          <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-emerald-700">업로드 완료</div>
            <div className="text-[11px] text-slate-500 font-mono truncate">{fileName}</div>
          </div>
          <button onClick={onRemove} className="text-[11px] text-slate-400 hover:text-slate-600">
            다시 선택
          </button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <label className="text-xs text-slate-600 font-bold block mb-1.5">{label} <span className="text-red-500">*</span></label>
      <button
        onClick={onUpload}
        className="w-full p-6 border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 rounded-lg text-center transition-colors group"
      >
        <Icon size={28} className="mx-auto mb-2 text-slate-400 group-hover:text-blue-600 transition-colors" strokeWidth={1.5} />
        <div className="text-xs font-bold text-slate-700 group-hover:text-blue-700 mb-1">{label} 드래그 또는 클릭</div>
        <div className="text-[11px] text-slate-400">{hint}</div>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 화면 3: 도엽 상세 검수 뷰
// ─────────────────────────────────────────────────────────────
function SheetDetailView({ sheet, region, company, onBack }) {
  const [vis, setVis] = useState({
    ortho: true, existing: true, newDmap: true, inspect: true,
    cls_new: true, cls_demolished: true, cls_updated: true, cls_unchanged: false,
  });
  const [filter, setFilter] = useState('전체');
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState(inspectionItemsMock);
  const [dirty, setDirty] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [editingMemo, setEditingMemo] = useState('');

  const tv = (k) => setVis(p => ({ ...p, [k]: !p[k] }));

  const stats = {
    total: items.filter(i => i.auto_class !== 'unchanged').length,
    new: items.filter(i => i.auto_class === 'new').length,
    demolished: items.filter(i => i.auto_class === 'demolished').length,
    updated: items.filter(i => i.auto_class === 'updated').length,
  };

  const filteredItems = items.filter(i => {
    if (i.auto_class === 'unchanged') return false;
    if (filter === '전체') return true;
    const map = { 누락: 'new', 초과: 'demolished', 묘사: 'updated' };
    return i.auto_class === map[filter];
  });

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setEditingClass(null);
  };

  const handleStartEdit = () => {
    setEditingClass(selectedItem.reviewer_class || selectedItem.auto_class);
    setEditingMemo(selectedItem.reviewer_memo || '');
  };

  const handleSaveEdit = () => {
    if (!selectedItem) return;
    setItems(items.map(i =>
      i.id === selectedItem.id
        ? { ...i, reviewer_class: editingClass, reviewer_memo: editingMemo }
        : i
    ));
    setSelectedItem({ ...selectedItem, reviewer_class: editingClass, reviewer_memo: editingMemo });
    setEditingClass(null);
    setDirty(true);
  };

  const handleSave = () => {
    setDirty(false);
    // 토스트 시뮬레이션 (실제는 react-hot-toast)
  };

  const handleConfirm = () => {
    setConfirmed(true);
  };

  return (
    <div className="flex flex-col h-full">

      {/* 상단 툴바 (h-14) */}
      <div className="h-14 px-4 bg-white border-b border-slate-200 flex items-center gap-3 flex-shrink-0">
        <SecondaryButton onClick={onBack} size="sm" icon={ArrowLeft}>
          목록
        </SecondaryButton>
        <div className="w-px h-5 bg-slate-200" />
        <span className="text-xs text-slate-500">{region?.name} › {company?.name}</span>
        <span className="text-slate-300">›</span>
        <span className="text-sm font-bold text-slate-900 font-mono">{sheet.sheet_no}</span>
        <Badge kind={sheet.insp_type === '재납품' ? 'redelivery' : 'first'}>
          {sheet.round}차 {sheet.insp_type}
        </Badge>
        <Badge kind={sheet.verdict === '재도화필요' ? 'redo' : 'pass'}>
          {sheet.verdict} ({sheet.error_rate}%)
        </Badge>

        <div className="flex-1" />

        {/* 인접 도엽 이동 */}
        <div className="flex items-center gap-0.5 mr-1 border border-slate-200 rounded-md p-0.5">
          <button className="w-7 h-7 hover:bg-slate-100 rounded flex items-center justify-center" title="이전 도엽 (회차 내)">
            <ChevronLeft size={14} className="text-slate-500" />
          </button>
          <div className="w-px h-4 bg-slate-200" />
          <div className="grid grid-cols-3 gap-0.5 p-0.5">
            <div />
            <button className="w-5 h-5 hover:bg-slate-100 rounded flex items-center justify-center" title="북쪽 도엽">
              <ArrowUp size={11} className="text-slate-500" />
            </button>
            <div />
            <button className="w-5 h-5 hover:bg-slate-100 rounded flex items-center justify-center" title="서쪽">
              <ArrowLeft size={11} className="text-slate-500" />
            </button>
            <div className="w-5 h-5" />
            <button className="w-5 h-5 hover:bg-slate-100 rounded flex items-center justify-center" title="동쪽">
              <ArrowRight size={11} className="text-slate-500" />
            </button>
            <div />
            <button className="w-5 h-5 hover:bg-slate-100 rounded flex items-center justify-center" title="남쪽">
              <ArrowDown size={11} className="text-slate-500" />
            </button>
            <div />
          </div>
          <div className="w-px h-4 bg-slate-200" />
          <button className="w-7 h-7 hover:bg-slate-100 rounded flex items-center justify-center" title="다음 도엽 (회차 내)">
            <ChevronRight size={14} className="text-slate-500" />
          </button>
        </div>

        <div className="text-[10px] text-slate-400 font-mono px-2 py-1 bg-slate-50 border border-slate-200 rounded">EPSG:4326</div>

        <SecondaryButton size="sm" icon={Download}>다운로드</SecondaryButton>

        {dirty && (
          <PrimaryButton onClick={handleSave} icon={Save} size="sm">
            저장 <span className="text-[10px] opacity-80 ml-1">Ctrl+S</span>
          </PrimaryButton>
        )}

        {!confirmed ? (
          <PrimaryButton onClick={handleConfirm} icon={CheckCircle} size="sm" className="!bg-emerald-600 hover:!bg-emerald-700">
            검수 확정
          </PrimaryButton>
        ) : (
          <Badge kind="done"><Check size={10} />검수 확정됨</Badge>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">

        {/* ───── 좌 패널 (240px) ───── */}
        <aside className="w-60 bg-white border-r border-slate-200 flex flex-col overflow-auto flex-shrink-0">

          <div className="p-3 border-b border-slate-100">
            <div className="text-xs font-bold text-slate-900 mb-2.5">표시 항목</div>
            {[
              { k: 'ortho',     l: '항공정사영상', color: '#22c55e' },
              { k: 'existing',  l: '기성 도화',    color: '#94a3b8' },
              { k: 'newDmap',   l: '신규 도화',    color: '#ec4899' },
            ].map(item => (
              <div key={item.k} className="flex items-center justify-between py-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{ background: item.color }} />
                  <span className="text-slate-600">{item.l}</span>
                </div>
                <button onClick={() => tv(item.k)}>
                  {vis[item.k] ? <Eye size={14} className="text-slate-700" /> : <EyeOff size={14} className="text-slate-300" />}
                </button>
              </div>
            ))}

            <div className="mt-2.5 py-1 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Tag size={10} className="text-red-600" />
                <span className="text-xs font-bold text-slate-900">검수 결과</span>
              </div>
              <button onClick={() => tv('inspect')}>
                {vis.inspect ? <Eye size={14} className="text-slate-700" /> : <EyeOff size={14} className="text-slate-300" />}
              </button>
            </div>
            <div className="pl-4">
              {Object.entries(CLASS_MAP).filter(([k]) => k !== 'rejected').map(([k, info]) => (
                <div key={k} className="flex items-center justify-between py-1 text-[11px]">
                  <div className={`flex items-center gap-1.5 ${vis[`cls_${k}`] ? 'text-slate-600' : 'text-slate-300'}`}>
                    <span className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: info.color, opacity: vis[`cls_${k}`] ? 1 : 0.3 }} />
                    {info.label}
                  </div>
                  <button onClick={() => tv(`cls_${k}`)}>
                    {vis[`cls_${k}`] ? <Eye size={12} className="text-slate-600" /> : <EyeOff size={12} className="text-slate-300" />}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 border-b border-slate-100">
            <div className="text-xs font-bold text-slate-900 mb-2">검수 통계 (도엽 내)</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { l: '전체', v: stats.total,      color: 'text-slate-900' },
                { l: '누락', v: stats.new,        color: 'text-red-600' },
                { l: '초과', v: stats.demolished, color: 'text-emerald-600' },
                { l: '묘사', v: stats.updated,    color: 'text-blue-600' },
              ].map(s => (
                <div key={s.l} className="bg-slate-50 rounded-md p-2">
                  <div className="text-[10px] text-slate-500">{s.l}</div>
                  <div className={`text-base font-bold ${s.color}`}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 border-b border-slate-100">
            <div className="text-xs font-bold text-slate-900 mb-2">검수 결과</div>
            <div className={`p-2.5 rounded-md border ${
              sheet.verdict === '재도화필요'
                ? 'bg-amber-50 border-amber-200'
                : 'bg-emerald-50 border-emerald-100'
            }`}>
              <div className={`text-sm font-bold ${sheet.verdict === '재도화필요' ? 'text-amber-700' : 'text-emerald-600'}`}>
                {sheet.verdict}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                오류율 <span className={`font-bold ${sheet.error_rate > PASS_THRESHOLD ? 'text-amber-700' : 'text-emerald-600'}`}>{sheet.error_rate}%</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">기준 {PASS_THRESHOLD}%</div>
            </div>
            {sheet.insp_type === '재납품' && (
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-md mt-2">
                <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <RefreshCw size={10} />재납품 도엽
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">이전 재도화필요 도엽입니다.</div>
              </div>
            )}
          </div>

          <div className="p-3 mt-auto">
            <div className="text-[10px] text-slate-400 font-bold mb-2">단축키</div>
            <div className="text-[10px] text-slate-500 space-y-0.5 leading-relaxed">
              <div><span className="font-mono bg-slate-100 px-1 rounded">1/2/3/4</span> 분류 토글</div>
              <div><span className="font-mono bg-slate-100 px-1 rounded">n/p</span> 다음/이전 항목</div>
              <div><span className="font-mono bg-slate-100 px-1 rounded">Ctrl+S</span> 저장</div>
              <div><span className="font-mono bg-slate-100 px-1 rounded">Ctrl+Enter</span> 검수 확정</div>
            </div>
          </div>
        </aside>

        {/* ───── 중앙 지도 영역 ───── */}
        <main className="flex-1 relative overflow-hidden bg-slate-200">
          {/* 도엽 mock 지도 */}
          <div className="absolute inset-0">
            {/* 항공영상 mock 배경 */}
            {vis.ortho && (
              <div className="absolute inset-0" style={{
                background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 50%, #94a3b8 100%)',
                opacity: 0.6,
              }} />
            )}

            {/* 기성 도화 폴리곤 mock */}
            {vis.existing && (
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {[
                  [20, 20, 25, 18], [50, 30, 18, 14], [70, 60, 22, 18], [30, 70, 20, 16],
                ].map(([x, y, w, h], i) => (
                  <rect key={i} x={x} y={y} width={w} height={h} fill="white" fillOpacity="0.3" stroke="white" strokeWidth="0.4" />
                ))}
              </svg>
            )}

            {/* 신규 도화 폴리곤 mock */}
            {vis.newDmap && (
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {[
                  [22, 22, 26, 19], [51, 31, 18, 14], [70, 58, 24, 19], [32, 71, 21, 17], [10, 50, 12, 10],
                ].map(([x, y, w, h], i) => (
                  <rect key={i} x={x} y={y} width={w} height={h} fill="#ec4899" fillOpacity="0.12" stroke="#ec4899" strokeWidth="0.4" />
                ))}
              </svg>
            )}

            {/* 검수 마커 */}
            {vis.inspect && items.map(item => {
              if (item.auto_class === 'unchanged') return null;
              if (!vis[`cls_${item.auto_class}`]) return null;
              const effClass = item.reviewer_class || item.auto_class;
              const info = CLASS_MAP[effClass] || CLASS_MAP[item.auto_class];
              const isSel = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  className="absolute w-6 h-6 rounded-full border-[3px] flex items-center justify-center font-bold text-[10px] hover:scale-110 transition-transform"
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: `translate(-50%, -50%) ${isSel ? 'scale(1.3)' : ''}`,
                    background: `${info.color}33`,
                    borderColor: info.color,
                    color: info.color,
                    zIndex: isSel ? 20 : 10,
                  }}
                >
                  {info.label.slice(0, 1)}
                </button>
              );
            })}
          </div>

          {/* 좌상단 도엽 정보 */}
          <div className="absolute top-3 left-3 bg-white/95 rounded-md px-2.5 py-1.5 border border-slate-200 flex items-center gap-1.5 text-xs font-bold">
            <Layers size={12} className="text-slate-500" />
            <span className="font-mono">{sheet.sheet_no}</span>
            <span className="text-slate-300 font-normal">|</span>
            <span className="text-slate-500 font-normal">1:5000</span>
          </div>

          {/* 우상단 줌 + 폴리곤 추가 */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <div className="bg-white rounded-md border border-slate-200 flex flex-col">
              <button className="w-8 h-8 hover:bg-slate-50 flex items-center justify-center border-b border-slate-100">
                <Plus size={14} className="text-slate-600" />
              </button>
              <button className="w-8 h-8 hover:bg-slate-50 flex items-center justify-center">
                <Minus size={14} className="text-slate-600" />
              </button>
            </div>
            <button className="w-8 h-8 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-md flex items-center justify-center group" title="다각형 항목 추가">
              <PenTool size={14} className="text-slate-600 group-hover:text-blue-600" />
            </button>
          </div>

          {/* 정보 오버레이 (검수 항목 선택 시) */}
          {selectedItem && (
            <div className="absolute top-16 right-12 w-72 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">검수 항목 #{selectedItem.id.slice(1)}</span>
                <button onClick={() => { setSelectedItem(null); setEditingClass(null); }} className="w-6 h-6 hover:bg-slate-200 rounded flex items-center justify-center">
                  <X size={12} className="text-slate-500" />
                </button>
              </div>

              {editingClass === null ? (
                // 보기 모드
                <>
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">자동 분류</span>
                      <span className="font-bold" style={{ color: CLASS_MAP[selectedItem.auto_class].color }}>
                        {CLASS_MAP[selectedItem.auto_class].label}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">검수자 분류</span>
                      <span className={`font-bold ${selectedItem.reviewer_class ? '' : 'text-slate-300 font-normal'}`}
                        style={selectedItem.reviewer_class ? { color: CLASS_MAP[selectedItem.reviewer_class].color } : {}}>
                        {selectedItem.reviewer_class ? CLASS_MAP[selectedItem.reviewer_class].label : '미검토'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">면적</span>
                      <span className="font-bold text-slate-700 font-mono">{selectedItem.area_m2}㎡</span>
                    </div>
                    {selectedItem.reviewer_memo && (
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[10px] text-slate-500 mb-1">검수 의견</div>
                        <div className="text-xs text-slate-700">{selectedItem.reviewer_memo}</div>
                      </div>
                    )}
                  </div>
                  <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2">
                    <PrimaryButton onClick={handleStartEdit} size="sm" icon={Edit3} className="flex-1">
                      분류 재지정
                    </PrimaryButton>
                    <SecondaryButton size="sm" icon={Trash2} className="!text-red-600 !border-red-200 hover:!bg-red-50" />
                  </div>
                </>
              ) : (
                // 편집 모드
                <>
                  <div className="p-3 space-y-3">
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold mb-1.5">분류</div>
                      <div className="space-y-1">
                        {Object.entries(CLASS_MAP).filter(([k]) => k !== 'unchanged').map(([k, info]) => (
                          <button
                            key={k}
                            onClick={() => setEditingClass(k)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center gap-2 transition-colors ${
                              editingClass === k ? 'bg-slate-100 ring-2' : 'hover:bg-slate-50'
                            }`}
                            style={editingClass === k ? { '--tw-ring-color': info.color } : {}}
                          >
                            <span className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: info.color }} />
                            <span className="font-bold" style={{ color: info.color }}>{info.label}</span>
                            {k === selectedItem.auto_class && (
                              <span className="ml-auto text-[10px] text-slate-400">자동 분류</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold mb-1.5 flex justify-between">
                        <span>검수 의견</span>
                        <span className="font-normal">{editingMemo.length}/100</span>
                      </div>
                      <textarea
                        value={editingMemo}
                        onChange={e => setEditingMemo(e.target.value.slice(0, 100))}
                        placeholder="의견 입력 (선택, 최대 100자)"
                        className="w-full h-16 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs resize-none focus:outline-none focus:border-blue-400"
                      />
                    </div>
                  </div>
                  <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex gap-2">
                    <SecondaryButton size="sm" onClick={() => setEditingClass(null)} className="flex-1">취소</SecondaryButton>
                    <PrimaryButton size="sm" onClick={handleSaveEdit} className="flex-1">적용</PrimaryButton>
                  </div>
                </>
              )}
            </div>
          )}
        </main>

        {/* ───── 우 패널 (300px) ───── */}
        <aside className="w-[300px] bg-white border-l border-slate-200 flex flex-col flex-shrink-0">
          <div className="p-3 border-b border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-bold text-slate-900">검수 목록 ({filteredItems.length})</div>
              <SecondaryButton size="sm" icon={Filter}>정렬</SecondaryButton>
            </div>
            <div className="flex gap-1">
              {['전체', '누락', '초과', '묘사'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`h-6 px-2.5 text-[10px] rounded-full font-bold border transition-colors ${
                    filter === f
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            {filteredItems.map(item => {
              const effClass = item.reviewer_class || item.auto_class;
              const info = CLASS_MAP[effClass];
              const reviewed = item.reviewer_class !== null;
              const isSel = selectedItem?.id === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  className={`w-full text-left p-3 border-b border-slate-100 last:border-b-0 transition-colors ${
                    isSel ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                  style={{ borderLeft: `3px solid ${info.color}` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">#{item.id.slice(1)}</span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded border"
                        style={{ background: `${info.color}12`, color: info.color, borderColor: `${info.color}40` }}
                      >
                        {info.label}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">{item.area_m2}㎡</span>
                    </div>
                    {reviewed && <CheckCircle size={12} className="text-emerald-500 flex-shrink-0" />}
                  </div>
                  {item.reviewer_memo && (
                    <div className="mt-1.5 text-[10px] text-slate-500 truncate">{item.reviewer_memo}</div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-slate-100 flex gap-2">
            <SecondaryButton size="sm" icon={FileText} className="flex-1">Excel</SecondaryButton>
            <SecondaryButton size="sm" icon={Download} className="flex-1">PDF</SecondaryButton>
          </div>
        </aside>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 메인 앱
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState('dashboard');
  const [sheet, setSheet] = useState(null);
  const [region, setRegion] = useState(null);
  const [company, setCompany] = useState(null);
  const [projects, setProjects] = useState(initialProjects);

  const goSheetDetail = (sh, reg, co) => {
    setSheet(sh);
    setRegion(reg);
    setCompany(co);
    setView('sheet-detail');
  };

  const goHome = () => {
    setView('dashboard');
    setSheet(null);
  };

  const handleAddDelivery = (rid, data) => {
    // 시뮬레이션 — 실제 등록은 단순화하여 alert로 대체
    alert(`납품 등록 완료\n권역: ${rid}\n접수번호: ${data.rcvNo}\n도엽 ${data.sheets?.length || 0}개`);
  };

  const handleRerun = (rid, cid, ridx) => {
    // 시뮬레이션
    alert('재실행 시 검수자 변경 사항이 모두 사라집니다. (시뮬레이션)');
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden" style={{ fontFamily: '"Pretendard", -apple-system, BlinkMacSystemFont, system-ui, sans-serif' }}>
      <Header
        view={view}
        region={region}
        company={company}
        sheet={sheet}
        onHome={goHome}
      />
      <div className="flex-1 overflow-hidden">
        {view === 'dashboard' && (
          <Dashboard
            projects={projects}
            onAddDelivery={handleAddDelivery}
            onGoSheetDetail={goSheetDetail}
            onRerun={handleRerun}
          />
        )}
        {view === 'sheet-detail' && sheet && (
          <SheetDetailView
            sheet={sheet}
            region={region}
            company={company}
            onBack={goHome}
          />
        )}
      </div>
    </div>
  );
}
