export const THIN_SPACE = '\u2009';

export type ProjectStatus = 'Scale' | 'Optimize' | 'Partner/Lease' | 'Pause';
export type PresetKey = 'low' | 'base' | 'high' | 'custom';
export type ConcretePresetKey = 'low' | 'base' | 'high';
export type RevenueStreamId = 'ads' | 'whatsapp' | 'premium';

export interface HeadroomInput {
  capexBase: number;
  utilization: number;
  routing: number;
  timing: number;
}

export interface HeadroomResult extends HeadroomInput {
  headroomPct: number;
  headroomUSD: number;
  band: 'Below range' | 'Within 5\u20138% range' | 'Above range';
}

export interface RouterInput {
  sharePct: number;
  passRatePct: number;
  costLarge: number;
  costSmall: number;
}

export interface RouterResult extends RouterInput {
  baselinePer1k: number;
  largeDirectPer1k: number;
  smallTierPer1k: number;
  escalationPer1k: number;
  routedPer1k: number;
  savingPer1k: number;
  savingPct: number;
  breakEvenPass: number;
  breakEvenPassPct: number;
  falseEconomy: boolean;
  qualityWarning: boolean;
}

export interface StageProjectInput {
  id: string;
  name: string;
  capital: number;
  utilization: number;
  payback: number;
}

export interface EvaluatedStageProject extends StageProjectInput {
  utilOK: boolean;
  payOK: boolean;
  status: ProjectStatus;
}

export interface StageGatesInput {
  utilHurdle: number;
  paybackHurdle: number;
  projects: StageProjectInput[];
}

export interface StageGatesResult {
  utilHurdle: number;
  paybackHurdle: number;
  projects: EvaluatedStageProject[];
  totals: Record<ProjectStatus, number>;
  counts: Record<ProjectStatus, number>;
  totalCapital: number;
  capitalReleasedNow: number;
  capitalDeferred: number;
  pausedShare: number;
}

export interface RevenueUpliftInput {
  upliftPct: number;
  baseRevenueB: number;
}

export interface RevenueUpliftResult extends RevenueUpliftInput {
  upliftUSD: number;
  projectedTotalB: number;
}

export interface StreamInput {
  adoptionPct: number;
  pricePerUnit: number;
  volumeM: number;
}

export type RevenueStreamsInput = Record<RevenueStreamId, StreamInput>;

export interface StreamComputed extends StreamInput {
  id: RevenueStreamId;
  label: string;
  unitLabel: string;
  revenueB: number;
}

export interface RevenueStreamsResult {
  items: Record<RevenueStreamId, StreamComputed>;
  totalB: number;
}

export interface CashBridgeInput {
  operatingCashFlowB: number;
  capexB: number;
  efficiencyGainPct: number;
  aiRevenueB: number;
}

export interface CashBridgeResult extends CashBridgeInput {
  efficiencySavedB: number;
  netFcfB: number;
}

export interface RoiPaybackInput {
  capexB: number;
  utilizationPct: number;
  revPerComputeUnit: number;
}

export interface RoiCurvePoint {
  year: number;
  cumulativeB: number;
}

export interface RoiPaybackResult extends RoiPaybackInput {
  annualReturnB: number;
  paybackYears: number;
  breakEvenYear: number | null;
  curve: RoiCurvePoint[];
}

export interface ScorecardResult {
  checks: boolean[];
  passCount: number;
  verdictLabel: 'Healthy' | 'Watch' | 'At risk';
  verdict: string;
  verdictReason: string;
  verdictTone: 'positive' | 'warning' | 'negative';
}

export interface OptimoraState {
  preset: PresetKey;
  headroom: HeadroomInput;
  router: RouterInput;
  stageGates: StageGatesInput;
  revenue: RevenueUpliftInput;
  revenueStreams: RevenueStreamsInput;
  cashBridge: {
    operatingCashFlowB: number;
  };
  roiCalc: RoiPaybackInput;
}

export interface OptimoraResults {
  headroom: HeadroomResult;
  router: RouterResult;
  stageGates: StageGatesResult;
  revenue: RevenueUpliftResult;
  scorecard: ScorecardResult;
  revenueStreams: RevenueStreamsResult;
  cashBridge: CashBridgeResult;
  roiPayback: RoiPaybackResult;
}

export function clamp(value: number, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  if (num < min) return min;
  if (num > max) return max;
  return num;
}

export function formatBillions(value: number, decimals = 1): string {
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sign = num < 0 ? '-' : '';
  return `${sign}$${Math.abs(num).toFixed(decimals)}${THIN_SPACE}B`;
}

export function formatDollars(value: number, decimals = 2): string {
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sign = num < 0 ? '-' : '';
  return `${sign}$${Math.abs(num).toFixed(decimals)}`;
}

export function formatPct(value: number, decimals = 1): string {
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  return `${num.toFixed(decimals)}${THIN_SPACE}%`;
}

export function formatYears(value: number): string {
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  return `${num.toFixed(1)}${THIN_SPACE}yrs`;
}

export function calcHeadroom(input?: Partial<HeadroomInput>): HeadroomResult {
  const src = input ?? {};
  const capexBase = clamp(src.capexBase ?? 140, 135, 145, 140);
  const utilization = clamp(src.utilization ?? 3, 0, 10, 3);
  const routing = clamp(src.routing ?? 1.5, 0, 4, 1.5);
  const timing = clamp(src.timing ?? 1.5, 0, 4, 1.5);

  const headroomPct = Number((utilization + routing + timing).toFixed(2));
  const headroomUSD = (capexBase * headroomPct) / 100;
  const band: HeadroomResult['band'] =
    headroomPct < 5
      ? 'Below range'
      : headroomPct <= 8
        ? 'Within 5\u20138% range'
        : 'Above range';

  return {
    capexBase,
    utilization,
    routing,
    timing,
    headroomPct,
    headroomUSD,
    band,
  };
}

export function calcRouter(input?: Partial<RouterInput>): RouterResult {
  const src = input ?? {};
  const sharePct = clamp(src.sharePct ?? 60, 0, 100, 60);
  const passRatePct = clamp(src.passRatePct ?? 85, 10, 100, 85);
  const costLarge = clamp(src.costLarge ?? 0.02, 0.001, 0.1, 0.02);
  const costSmall = clamp(src.costSmall ?? 0.004, 0.0002, 0.05, 0.004);

  const share = sharePct / 100;
  const passRate = passRatePct / 100;

  const baselinePer1k = 1000 * costLarge;
  const largeDirectPer1k = 1000 * (1 - share) * costLarge;
  const smallTierPer1k = 1000 * share * costSmall;
  const escalationPer1k = 1000 * share * (1 - passRate) * costLarge;
  const routedPer1k = largeDirectPer1k + smallTierPer1k + escalationPer1k;

  const savingPer1k = baselinePer1k - routedPer1k;
  const savingPct = baselinePer1k > 0 ? (savingPer1k / baselinePer1k) * 100 : 0;

  const breakEvenPass = costLarge > 0 ? Math.min(1, costSmall / costLarge) : 1;
  const breakEvenPassPct = breakEvenPass * 100;
  const falseEconomy = sharePct > 0 && passRate <= breakEvenPass;
  const qualityWarning = passRatePct < 80;

  return {
    sharePct,
    passRatePct,
    costLarge,
    costSmall,
    baselinePer1k,
    largeDirectPer1k,
    smallTierPer1k,
    escalationPer1k,
    routedPer1k,
    savingPer1k,
    savingPct,
    breakEvenPass,
    breakEvenPassPct,
    falseEconomy,
    qualityWarning,
  };
}

export function calcStageGates(input?: Partial<StageGatesInput>): StageGatesResult {
  const src = input ?? {};
  const utilHurdle = clamp(src.utilHurdle ?? 70, 50, 90, 70);
  const paybackHurdle = clamp(src.paybackHurdle ?? 4.5, 2, 8, 4.5);
  const projects = Array.isArray(src.projects) ? src.projects : [];

  const totals: Record<ProjectStatus, number> = {
    Scale: 0,
    Optimize: 0,
    'Partner/Lease': 0,
    Pause: 0,
  };
  const counts: Record<ProjectStatus, number> = {
    Scale: 0,
    Optimize: 0,
    'Partner/Lease': 0,
    Pause: 0,
  };
  let totalCapital = 0;

  const evaluated: EvaluatedStageProject[] = projects.map((p) => {
    const capital = clamp(p.capital, 0, 500, 0);
    const utilization = clamp(p.utilization, 0, 100, 0);
    const payback = clamp(p.payback, 0.5, 20, 4);

    const utilOK = utilization >= utilHurdle;
    const payOK = payback <= paybackHurdle;
    const status: ProjectStatus =
      utilOK && payOK
        ? 'Scale'
        : !utilOK && payOK
          ? 'Optimize'
          : utilOK && !payOK
            ? 'Partner/Lease'
            : 'Pause';

    totals[status] += capital;
    counts[status] += 1;
    totalCapital += capital;

    return {
      id: p.id,
      name: p.name,
      capital,
      utilization,
      payback,
      utilOK,
      payOK,
      status,
    };
  });

  const capitalReleasedNow = totals.Scale;
  const capitalDeferred = totals.Pause + totals['Partner/Lease'];
  const pausedShare = totalCapital > 0 ? totals.Pause / totalCapital : 0;

  return {
    utilHurdle,
    paybackHurdle,
    projects: evaluated,
    totals,
    counts,
    totalCapital,
    capitalReleasedNow,
    capitalDeferred,
    pausedShare,
  };
}

export function calcRevenueUplift(input?: Partial<RevenueUpliftInput>): RevenueUpliftResult {
  const src = input ?? {};
  const upliftPct = clamp(src.upliftPct ?? 10, 0, 20, 10);
  const baseRevenueB = clamp(src.baseRevenueB ?? 50, 1, 500, 50);
  const upliftUSD = (baseRevenueB * upliftPct) / 100;

  return {
    upliftPct,
    baseRevenueB,
    upliftUSD,
    projectedTotalB: baseRevenueB + upliftUSD,
  };
}

export function calcScorecard(
  headroom: HeadroomResult,
  router: RouterResult,
  stageGates: StageGatesResult,
): ScorecardResult {
  const headroomOK = headroom.headroomPct >= 5;
  const routingOK = !router.falseEconomy && router.savingPct > 0;
  const gatesOK = stageGates.pausedShare <= 0.15;

  const checks = [headroomOK, routingOK, gatesOK];
  const passCount = checks.filter(Boolean).length;

  const verdictLabel: ScorecardResult['verdictLabel'] =
    passCount === 3 ? 'Healthy' : passCount === 2 ? 'Watch' : 'At risk';

  const verdict =
    passCount === 3
      ? 'Healthy: scale with discipline'
      : passCount === 2
        ? 'Watch: one lever is off target'
        : 'At risk: rework before committing capital';

  let verdictReason = '';
  if (passCount === 3) {
    verdictReason =
      'Cash headroom meets the 5% floor, workload routing saves inference cost, and paused capital remains within 15%.';
  } else {
    const issues: string[] = [];
    if (!headroomOK) issues.push(`cash headroom (${formatPct(headroom.headroomPct, 1)}) is below the 5% target`);
    if (!routingOK) issues.push('workload routing is currently losing money or yielding zero savings');
    if (!gatesOK) issues.push(`${formatPct(stageGates.pausedShare * 100, 0)} of portfolio capital is paused`);
    verdictReason = `Flagged because ${issues.join(' and ')}.`;
  }

  const verdictTone: ScorecardResult['verdictTone'] =
    passCount === 3 ? 'positive' : passCount === 2 ? 'warning' : 'negative';

  return {
    checks,
    passCount,
    verdictLabel,
    verdict,
    verdictReason,
    verdictTone,
  };
}

export function calcRevenueStreams(streamsInput?: Partial<RevenueStreamsInput>): RevenueStreamsResult {
  const src = streamsInput ?? {};
  const defs: Array<{
    id: RevenueStreamId;
    label: string;
    defAdopt: number;
    defPrice: number;
    defVol: number;
    unitLabel: string;
  }> = [
    { id: 'ads', label: 'Smarter advertising', defAdopt: 65, defPrice: 120, defVol: 800, unitLabel: 'M active campaigns' },
    { id: 'whatsapp', label: 'WhatsApp business AI', defAdopt: 35, defPrice: 95, defVol: 250, unitLabel: 'M business accounts' },
    { id: 'premium', label: 'Premium AI services', defAdopt: 20, defPrice: 240, defVol: 60, unitLabel: 'M enterprise seats' },
  ];

  let totalB = 0;
  const items = {} as Record<RevenueStreamId, StreamComputed>;

  for (const d of defs) {
    const s = src[d.id] ?? ({} as Partial<StreamInput>);
    const adoptionPct = clamp(s.adoptionPct ?? d.defAdopt, 0, 100, d.defAdopt);
    const pricePerUnit = clamp(s.pricePerUnit ?? d.defPrice, 10, 500, d.defPrice);
    const volumeM = clamp(s.volumeM ?? d.defVol, 10, 1200, d.defVol);
    const revenueB = ((adoptionPct / 100) * pricePerUnit * volumeM) / 1000;
    totalB += revenueB;
    items[d.id] = {
      id: d.id,
      label: d.label,
      adoptionPct,
      pricePerUnit,
      volumeM,
      unitLabel: d.unitLabel,
      revenueB,
    };
  }

  return { items, totalB };
}

export function calcCashFlowBridge(input?: Partial<CashBridgeInput>): CashBridgeResult {
  const src = input ?? {};
  const operatingCashFlowB = clamp(src.operatingCashFlowB ?? 130, 80, 180, 130);
  const capexB = clamp(src.capexB ?? 140, 100, 160, 140);
  const efficiencyGainPct = clamp(src.efficiencyGainPct ?? 6, 0, 18, 6);
  const aiRevenueB = clamp(src.aiRevenueB ?? 5, 0, 100, 5);

  const efficiencySavedB = (capexB * efficiencyGainPct) / 100;
  const netFcfB = operatingCashFlowB - capexB + efficiencySavedB + aiRevenueB;

  return {
    operatingCashFlowB,
    capexB,
    efficiencyGainPct,
    efficiencySavedB,
    aiRevenueB,
    netFcfB,
  };
}

export function calcRoiPayback(input?: Partial<RoiPaybackInput>): RoiPaybackResult {
  const src = input ?? {};
  const capexB = clamp(src.capexB ?? 140, 20, 160, 140);
  const utilizationPct = clamp(src.utilizationPct ?? 74, 30, 100, 74);
  const revPerComputeUnit = clamp(src.revPerComputeUnit ?? 0.55, 0.2, 1.2, 0.55);

  const annualReturnB = capexB * (utilizationPct / 100) * revPerComputeUnit;
  const paybackYears = annualReturnB > 0 ? capexB / annualReturnB : 99;
  const breakEvenYear = paybackYears <= 5 ? paybackYears : null;

  const curve: RoiCurvePoint[] = [];
  for (let y = 0; y <= 5; y += 1) {
    curve.push({
      year: y,
      cumulativeB: -capexB + annualReturnB * y,
    });
  }

  return {
    capexB,
    utilizationPct,
    revPerComputeUnit,
    annualReturnB,
    paybackYears,
    breakEvenYear,
    curve,
  };
}

export function computeAll(state: OptimoraState): OptimoraResults {
  const headroom = calcHeadroom(state.headroom);
  const router = calcRouter(state.router);
  const stageGates = calcStageGates(state.stageGates);
  const revenue = calcRevenueUplift(state.revenue);
  const scorecard = calcScorecard(headroom, router, stageGates);
  const revenueStreams = calcRevenueStreams(state.revenueStreams);
  const cashBridge = calcCashFlowBridge({
    operatingCashFlowB: state.cashBridge ? state.cashBridge.operatingCashFlowB : 130,
    capexB: headroom.capexBase,
    efficiencyGainPct: headroom.headroomPct,
    aiRevenueB: revenueStreams.totalB * 0.1,
  });
  const roiPayback = calcRoiPayback(state.roiCalc);

  return {
    headroom,
    router,
    stageGates,
    revenue,
    scorecard,
    revenueStreams,
    cashBridge,
    roiPayback,
  };
}

export function recommendedActionForStatus(status: ProjectStatus): string {
  if (status === 'Scale') return 'Release next capital tranche';
  if (status === 'Optimize') return 'Lift utilization before scaling';
  if (status === 'Partner/Lease') return 'Structure partner or lease';
  return 'Hold spend until hurdles clear';
}

export interface OptimizationRecommendation {
  domain: 'router' | 'headroom' | 'stageGates' | 'roiCalc';
  field: string;
  fromValue: number;
  toValue: number;
  sectionId: string;
  sliderLabel: string;
  headline: string;
  impactText: string;
}

export function findBestOptimizationMove(
  state: OptimoraState,
  results: OptimoraResults,
): OptimizationRecommendation {
  const { headroom: hr, router: rt, stageGates: sg, roiPayback: roi } = results;

  // Priority 1: Fix false economy or sub-80% quality in Workload Router
  if (rt.falseEconomy || rt.passRatePct < 80) {
    const targetPass = Math.min(92, Math.max(85, Math.ceil(rt.breakEvenPassPct + 15)));
    return {
      domain: 'router',
      field: 'passRatePct',
      fromValue: state.router.passRatePct,
      toValue: targetPass,
      sectionId: 'unit-economics',
      sliderLabel: 'Quality pass rate',
      headline: `Raise small-model pass rate from ${rt.passRatePct}% to ${targetPass}%`,
      impactText: 'Eliminates costly escalations and turns routing into net unit-cost savings.',
    };
  }

  // Priority 2: Bring Cash Headroom into the 5-8% target range
  if (hr.headroomPct < 5) {
    const needed = 5.5 - hr.headroomPct;
    const targetUtil = clamp(Number((state.headroom.utilization + needed).toFixed(1)), 0, 10, 5);
    const deltaB = ((hr.capexBase * (targetUtil - state.headroom.utilization)) / 100).toFixed(1);
    return {
      domain: 'headroom',
      field: 'utilization',
      fromValue: state.headroom.utilization,
      toValue: targetUtil,
      sectionId: 'cash-headroom',
      sliderLabel: 'Utilization gain',
      headline: `Increase utilization gain from ${state.headroom.utilization.toFixed(1)}% to ${targetUtil.toFixed(1)}%`,
      impactText: `Unlocks +$${deltaB} B in cash headroom, lifting efficiency into the 5–8% target range.`,
    };
  }

  // Priority 3: Reduce paused capital if >15%
  if (sg.pausedShare > 0.15) {
    const targetUtilHurdle = Math.max(58, state.stageGates.utilHurdle - 6);
    return {
      domain: 'stageGates',
      field: 'utilHurdle',
      fromValue: state.stageGates.utilHurdle,
      toValue: targetUtilHurdle,
      sectionId: 'capital-gate-board',
      sliderLabel: 'Minimum utilization hurdle',
      headline: `Adjust utilization hurdle from ${state.stageGates.utilHurdle}% to ${targetUtilHurdle}%`,
      impactText: 'Re-qualifies borderline infrastructure capacity for optimization rather than full pause.',
    };
  }

  // Priority 4: Lift utilization gain if still room below 7.5%
  if (state.headroom.utilization < 5.5) {
    const targetUtil = Math.min(6.0, Number((state.headroom.utilization + 1.5).toFixed(1)));
    const deltaB = ((hr.capexBase * (targetUtil - state.headroom.utilization)) / 100).toFixed(1);
    return {
      domain: 'headroom',
      field: 'utilization',
      fromValue: state.headroom.utilization,
      toValue: targetUtil,
      sectionId: 'cash-headroom',
      sliderLabel: 'Utilization gain',
      headline: `Lift utilization gain from ${state.headroom.utilization.toFixed(1)}% to ${targetUtil.toFixed(1)}%`,
      impactText: `Frees an extra +$${deltaB} B in annual cash headroom and strengthens Net FCF.`,
    };
  }

  // Priority 5: Improve fleet utilization in ROI & Payback
  if (state.roiCalc.utilizationPct < 88) {
    const targetRoiUtil = Math.min(90, state.roiCalc.utilizationPct + 10);
    return {
      domain: 'roiCalc',
      field: 'utilizationPct',
      fromValue: state.roiCalc.utilizationPct,
      toValue: targetRoiUtil,
      sectionId: 'cash-flow-bridge',
      sliderLabel: 'Fleet utilization',
      headline: `Boost fleet utilization from ${roi.utilizationPct}% to ${targetRoiUtil}%`,
      impactText: 'Accelerates cumulative 5-year cash payback without adding extra capex.',
    };
  }

  // Priority 6: Increase small-model routing share
  const targetShare = Math.min(85, state.router.sharePct + 10);
  return {
    domain: 'router',
    field: 'sharePct',
    fromValue: state.router.sharePct,
    toValue: targetShare,
    sectionId: 'unit-economics',
    sliderLabel: 'Share to small model',
    headline: `Increase small-model share from ${state.router.sharePct}% to ${targetShare}%`,
    impactText: 'Shifts more routine queries off frontier GPUs while maintaining pass-rate discipline.',
  };
}

export function encodeStateToSearchParam(state: OptimoraState): string {
  const compact = [
    state.preset,
    state.headroom.capexBase,
    state.headroom.utilization,
    state.headroom.routing,
    state.headroom.timing,
    state.router.sharePct,
    state.router.passRatePct,
    state.router.costLarge,
    state.router.costSmall,
    state.stageGates.utilHurdle,
    state.stageGates.paybackHurdle,
    state.cashBridge.operatingCashFlowB,
    state.roiCalc.utilizationPct,
    state.roiCalc.revPerComputeUnit,
    ...state.stageGates.projects.map((p) => `${p.utilization}:${p.payback}`),
  ].join('|');
  try {
    return btoa(compact);
  } catch {
    return '';
  }
}

export function decodeStateFromSearchParam(
  encoded: string,
  baseTemplate: OptimoraState,
): OptimoraState | null {
  try {
    const raw = atob(encoded);
    const parts = raw.split('|');
    if (parts.length < 14) return null;

    const next: OptimoraState = JSON.parse(JSON.stringify(baseTemplate)) as OptimoraState;
    const presetVal = parts[0];
    next.preset =
      presetVal === 'low' || presetVal === 'base' || presetVal === 'high' || presetVal === 'custom'
        ? presetVal
        : 'custom';

    next.headroom.capexBase = clamp(Number(parts[1]), 135, 145, baseTemplate.headroom.capexBase);
    next.headroom.utilization = clamp(Number(parts[2]), 0, 10, baseTemplate.headroom.utilization);
    next.headroom.routing = clamp(Number(parts[3]), 0, 4, baseTemplate.headroom.routing);
    next.headroom.timing = clamp(Number(parts[4]), 0, 4, baseTemplate.headroom.timing);

    next.router.sharePct = clamp(Number(parts[5]), 0, 100, baseTemplate.router.sharePct);
    next.router.passRatePct = clamp(Number(parts[6]), 10, 100, baseTemplate.router.passRatePct);
    next.router.costLarge = clamp(Number(parts[7]), 0.001, 0.1, baseTemplate.router.costLarge);
    next.router.costSmall = clamp(Number(parts[8]), 0.0002, 0.05, baseTemplate.router.costSmall);

    next.stageGates.utilHurdle = clamp(Number(parts[9]), 50, 90, baseTemplate.stageGates.utilHurdle);
    next.stageGates.paybackHurdle = clamp(Number(parts[10]), 2, 8, baseTemplate.stageGates.paybackHurdle);

    next.cashBridge.operatingCashFlowB = clamp(
      Number(parts[11]),
      80,
      180,
      baseTemplate.cashBridge.operatingCashFlowB,
    );
    next.roiCalc.capexB = next.headroom.capexBase;
    next.roiCalc.utilizationPct = clamp(Number(parts[12]), 30, 100, baseTemplate.roiCalc.utilizationPct);
    next.roiCalc.revPerComputeUnit = clamp(
      Number(parts[13]),
      0.2,
      1.2,
      baseTemplate.roiCalc.revPerComputeUnit,
    );

    next.stageGates.projects = next.stageGates.projects.map((p, idx) => {
      const token = parts[14 + idx];
      if (!token) return p;
      const [u, pb] = token.split(':').map(Number);
      return {
        ...p,
        utilization: clamp(u, 30, 100, p.utilization),
        payback: clamp(pb, 0.5, 20, p.payback),
      };
    });

    return next;
  } catch {
    return null;
  }
}
