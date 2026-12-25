import {
  OptimoraResults,
  OptimoraState,
  findBestOptimizationMove,
  formatBillions,
  formatDollars,
  formatPct,
  formatYears,
} from './calc';
import {
  DEFAULT_WEIGHTS,
  EvaluatedProduct,
  REPORT_CARD_DATA,
  WeightsConfig,
  evaluateProducts,
  summarizePortfolio,
} from './reportCard';

export const OFF_TOPIC_REFUSAL =
  'I can only help with Meta Optimora. Try asking how the cash headroom calculator works.';

export interface GuideTourStop {
  index: number;
  id: string;
  label: string;
  targetId: string;
  buildText: (state: OptimoraState, results: OptimoraResults) => string;
}

export const GUIDE_TOUR_STOPS: GuideTourStop[] = [
  {
    index: 0,
    id: 'problem',
    label: '1. Problem',
    targetId: 'overview',
    buildText: (state, results) =>
      `Stop 1, the problem. Meta Optimora shows how ${formatBillions(results.headroom.capexBase, 0)} in annual AI capex can avoid squeezing free cash flow. You're looking at the ${state.preset} scenario right now.`,
  },
  {
    index: 1,
    id: 'cash-headroom',
    label: '2. Cash headroom',
    targetId: 'cash-headroom',
    buildText: (_state, results) =>
      `Stop 2, Cash headroom. Moving utilization, routing, and build-timing sliders unlocks ${formatBillions(results.headroom.headroomUSD, 1)}, or ${formatPct(results.headroom.headroomPct, 1)} of capex. That sits ${results.headroom.band.toLowerCase()} against the 5-8% target.`,
  },
  {
    index: 2,
    id: 'workload-router',
    label: '3. Workload router',
    targetId: 'unit-economics',
    buildText: (_state, results) =>
      results.router.falseEconomy
        ? `Stop 3, Workload router. Right now a ${results.router.passRatePct}% pass rate causes a False economy warning because retries erase savings. Raise pass rate above ${formatPct(results.router.breakEvenPassPct, 0)} to save money.`
        : `Stop 3, Workload router. Sending ${results.router.sharePct}% of tasks to the small model at ${results.router.passRatePct}% accuracy cuts cost to ${formatDollars(results.router.routedPer1k)} per 1k tasks. That saves ${formatPct(results.router.savingPct, 0)}.`,
  },
  {
    index: 3,
    id: 'capital-gates',
    label: '4. Capital gates',
    targetId: 'capital-gate-board',
    buildText: (_state, results) =>
      `Stop 4, Capital gates. Five projects totaling ${formatBillions(results.stageGates.totalCapital, 0)} sort into Scale, Optimize, Partner or Lease, and Pause. Right now ${formatBillions(results.stageGates.capitalReleasedNow, 0)} qualifies to Scale.`,
  },
  {
    index: 4,
    id: 'cash-flow-bridge',
    label: '5. Cash-flow bridge',
    targetId: 'cash-flow-bridge',
    buildText: (_state, results) =>
      `Stop 5, Cash-flow bridge. Starting from ${formatBillions(results.cashBridge.operatingCashFlowB, 0)} in operating cash flow, net FCF reaches ${formatBillions(results.cashBridge.netFcfB, 1)}. Projected payback is ${formatYears(results.roiPayback.paybackYears)}.`,
  },
  {
    index: 5,
    id: 'scorecard',
    label: '6. Scorecard',
    targetId: 'board-scorecard',
    buildText: (_state, results) =>
      `Stop 6, Board scorecard. Your plan passes ${results.scorecard.passCount} of 3 checks for a ${results.scorecard.verdictLabel} verdict. ${results.scorecard.verdictReason}`,
  },
];

export interface LiveModelSummary {
  preset: string;
  capexBaseB: number;
  headroomPct: number;
  headroomUSD: number;
  headroomBand: string;
  utilizationGainPct: number;
  routingGainPct: number;
  timingGainPct: number;
  routerSharePct: number;
  routerPassRatePct: number;
  costLarge: number;
  costSmall: number;
  baselinePer1k: number;
  routedPer1k: number;
  routerSavingPct: number;
  breakEvenPassPct: number;
  falseEconomy: boolean;
  utilHurdle: number;
  paybackHurdle: number;
  totalCapitalB: number;
  scaleCapexB: number;
  deferredCapexB: number;
  pausedSharePct: number;
  ocfB: number;
  netFcfB: number;
  paybackYears: number;
  revenueStreamsTotalB: number;
  verdictLabel: string;
  passCount: number;
  verdictReason: string;
  topRecommendation: string;
  reportCardAsOf: string;
  portfolioGrade: string;
  portfolioScore: number;
  top3Products: string[];
  bottom3Products: string[];
  topFixProduct: string;
  weights: WeightsConfig;
  productGrades: Array<{
    product: string;
    grade: string;
    score: number;
    capability: number;
    fixPriority: number;
    gate: string;
  }>;
}

export function buildLiveModelSummary(
  state: OptimoraState,
  results: OptimoraResults,
  reportWeights: WeightsConfig = DEFAULT_WEIGHTS,
): LiveModelSummary {
  const rec = findBestOptimizationMove(state, results);
  const evaluated = evaluateProducts(reportWeights);
  const portfolio = summarizePortfolio(evaluated);

  return {
    preset: state.preset,
    capexBaseB: results.headroom.capexBase,
    headroomPct: results.headroom.headroomPct,
    headroomUSD: Number(results.headroom.headroomUSD.toFixed(1)),
    headroomBand: results.headroom.band,
    utilizationGainPct: results.headroom.utilization,
    routingGainPct: results.headroom.routing,
    timingGainPct: results.headroom.timing,
    routerSharePct: results.router.sharePct,
    routerPassRatePct: results.router.passRatePct,
    costLarge: results.router.costLarge,
    costSmall: results.router.costSmall,
    baselinePer1k: Number(results.router.baselinePer1k.toFixed(2)),
    routedPer1k: Number(results.router.routedPer1k.toFixed(2)),
    routerSavingPct: Number(results.router.savingPct.toFixed(1)),
    breakEvenPassPct: Number(results.router.breakEvenPassPct.toFixed(0)),
    falseEconomy: results.router.falseEconomy,
    utilHurdle: results.stageGates.utilHurdle,
    paybackHurdle: results.stageGates.paybackHurdle,
    totalCapitalB: results.stageGates.totalCapital,
    scaleCapexB: results.stageGates.capitalReleasedNow,
    deferredCapexB: results.stageGates.capitalDeferred,
    pausedSharePct: Number((results.stageGates.pausedShare * 100).toFixed(0)),
    ocfB: results.cashBridge.operatingCashFlowB,
    netFcfB: Number(results.cashBridge.netFcfB.toFixed(1)),
    paybackYears: Number(results.roiPayback.paybackYears.toFixed(1)),
    revenueStreamsTotalB: Number(results.revenueStreams.totalB.toFixed(1)),
    verdictLabel: results.scorecard.verdictLabel,
    passCount: results.scorecard.passCount,
    verdictReason: results.scorecard.verdictReason,
    topRecommendation: rec.headline,
    reportCardAsOf: REPORT_CARD_DATA.as_of,
    portfolioGrade: portfolio.portfolioGrade,
    portfolioScore: portfolio.avgScore,
    top3Products: portfolio.top3.map((p) => `${p.short_name} (${p.grade}, ${p.compositeScore})`),
    bottom3Products: portfolio.bottom3.map((p) => `${p.short_name} (${p.grade}, ${p.compositeScore})`),
    topFixProduct: portfolio.topFix ? `${portfolio.topFix.short_name} (${portfolio.topFix.fixPriorityScore})` : 'Meta AI',
    weights: reportWeights,
    productGrades: evaluated.map((p) => ({
      product: p.short_name,
      grade: p.grade,
      score: p.compositeScore,
      capability: p.capability.score,
      fixPriority: p.fixPriorityScore,
      gate: p.model_link.recommended_gate,
    })),
  };
}

interface KbEntry {
  id: string;
  keywords: string[];
  phrases: string[];
  shortAnswer: (
    s: OptimoraState,
    r: OptimoraResults,
    live: LiveModelSummary,
    evaluated: EvaluatedProduct[],
  ) => string;
  detailedAnswer?: (
    s: OptimoraState,
    r: OptimoraResults,
    live: LiveModelSummary,
    evaluated: EvaluatedProduct[],
  ) => string;
}

const PRODUCT_MATCHERS: Array<{ id: string; terms: string[] }> = [
  { id: 'advantage-plus', terms: ['advantage', 'advantage+', 'advertising', 'ads tool', 'ad suite'] },
  { id: 'instagram', terms: ['instagram', 'ig', 'reels'] },
  { id: 'facebook', terms: ['facebook', 'fb', 'marketplace', 'groups'] },
  { id: 'whatsapp', terms: ['whatsapp', 'wa', 'business agent'] },
  { id: 'messenger', terms: ['messenger'] },
  { id: 'threads', terms: ['threads'] },
  { id: 'meta-ai', terms: ['meta ai', 'assistant', 'muse'] },
  { id: 'llama-models', terms: ['llama', 'open model', 'open weights'] },
  { id: 'reality-labs', terms: ['reality labs', 'ray-ban', 'ray ban', 'glasses', 'quest', 'vr', 'wearables'] },
  { id: 'ai-infrastructure', terms: ['infrastructure', 'data centre', 'data center', 'chips', 'mtia', 'custom silicon'] },
];

const KB_ENTRIES: KbEntry[] = [
  {
    id: 'what-is-app',
    keywords: ['app', 'site', 'website', 'optimora', 'meta', 'purpose', 'overview', 'about', 'tool'],
    phrases: ['what is this app', 'what does this app do', 'what is meta optimora', 'how does this site work'],
    shortAnswer: (_s, r, live) =>
      `Meta Optimora is a prototype showing how ${formatBillions(live.capexBaseB, 0)} in AI capex can protect cash flow. In your ${live.preset} view, headroom is ${formatBillions(r.headroom.headroomUSD, 1)} (${formatPct(live.headroomPct, 1)}), with a ${live.verdictLabel} verdict. Figures marked Illustrative are examples.`,
  },
  {
    id: 'cash-headroom',
    keywords: ['headroom', 'utilization', 'timing', 'gauge', 'range', '5-8', 'efficiency'],
    phrases: ['cash headroom', 'explain cash headroom', 'headroom calculator', 'what is cash headroom'],
    shortAnswer: (_s, r, live) =>
      `Cash headroom is money freed inside your ${formatBillions(live.capexBaseB, 0)} capex budget using utilization (${live.utilizationGainPct}%), routing (${live.routingGainPct}%), and timing (${live.timingGainPct}%). Right now you unlock ${formatBillions(r.headroom.headroomUSD, 1)}, or ${formatPct(live.headroomPct, 1)}. That sits ${live.headroomBand.toLowerCase()} versus the 5-8% target.`,
  },
  {
    id: 'workload-router',
    keywords: ['router', 'routing', 'workload', 'small', 'large', 'cost', '1k', 'tasks', 'unit'],
    phrases: ['workload router', 'explain the workload router', 'unit economics', 'model routing', 'per 1k tasks'],
    shortAnswer: (_s, r, live) =>
      `The workload router sends simple prompts to a cheap small model instead of a costly large model. At ${live.routerSharePct}% small-model share and ${live.routerPassRatePct}% pass rate, your cost is ${formatDollars(r.router.routedPer1k)} per 1k tasks. That saves ${formatPct(live.routerSavingPct, 0)}.`,
  },
  {
    id: 'false-economy',
    keywords: ['false', 'economy', 'escalation', 'retry', 'retries', 'break-even', 'breakeven', 'pass'],
    phrases: ['false economy', 'break even pass', 'why routing loses money'],
    shortAnswer: (_s, r, live) =>
      `False economy happens when a small model fails often and retries on the large model erase your savings. Break-even accuracy is ${live.breakEvenPassPct}%. Your pass rate is ${live.routerPassRatePct}%, so false economy is ${r.router.falseEconomy ? 'active' : 'off'}.`,
  },
  {
    id: 'status-scale',
    keywords: ['scale', 'release', 'tranche', 'qualify'],
    phrases: ['what does scale mean', 'scale mean', 'scale column', 'scale capex'],
    shortAnswer: (_s, r, live) => {
      const n = r.stageGates.counts.Scale;
      return `Scale means a project beats both hurdles: utilization at least ${live.utilHurdle}% and payback within ${live.paybackHurdle} years. It clears the next funding tranche. Right now ${n} ${n === 1 ? 'project' : 'projects'} totaling ${formatBillions(live.scaleCapexB, 0)} ${n === 1 ? 'is' : 'are'} in Scale.`;
    },
  },
  {
    id: 'status-optimize',
    keywords: ['optimize', 'lift', 'underutilized', 'idle'],
    phrases: ['what does optimize mean', 'optimize mean', 'optimize column'],
    shortAnswer: (_s, r, live) => {
      const n = r.stageGates.counts.Optimize;
      return `Optimize means fast payback under ${live.paybackHurdle} years, but utilization sits below ${live.utilHurdle}%. Meta lifts chip usage before adding budget. Currently ${n} ${n === 1 ? 'project' : 'projects'} (${formatBillions(r.stageGates.totals.Optimize, 0)}) ${n === 1 ? 'sits' : 'sit'} in Optimize.`;
    },
  },
  {
    id: 'status-partner',
    keywords: ['partner', 'lease', 'jv', 'defer', 'shells'],
    phrases: ['partner/lease', 'partner lease', 'what does partner', 'lease mean'],
    shortAnswer: (_s, r, live) => {
      const n = r.stageGates.counts['Partner/Lease'];
      return `Partner/Lease means strong usage above ${live.utilHurdle}%, but payback takes longer than ${live.paybackHurdle} years. Meta shifts shells into build-to-suit leases. Right now ${n} ${n === 1 ? 'project' : 'projects'} (${formatBillions(r.stageGates.totals['Partner/Lease'], 0)}) ${n === 1 ? 'uses' : 'use'} Partner/Lease.`;
    },
  },
  {
    id: 'status-pause',
    keywords: ['pause', 'paused', 'hold', 'stop', 'blocked'],
    phrases: ['what does pause mean', 'pause mean', 'pause column', 'paused capital'],
    shortAnswer: (_s, r, live) => {
      const n = r.stageGates.counts.Pause;
      return `Pause means a project misses both hurdles: utilization under ${live.utilHurdle}% and payback over ${live.paybackHurdle} years. Meta holds cash until hurdles clear. Right now ${n} ${n === 1 ? 'project' : 'projects'} (${formatBillions(r.stageGates.totals.Pause, 0)}, or ${live.pausedSharePct}% of capital) ${n === 1 ? 'is' : 'are'} paused.`;
    },
  },
  {
    id: 'capital-gates',
    keywords: ['gate', 'gates', 'kanban', 'hurdle', 'hurdles', 'project', 'projects', 'drag'],
    phrases: ['capital gates', 'stage gated', 'stage-gated', 'four columns'],
    shortAnswer: (_s, r, live) =>
      `Capital gates sort 5 illustrative projects (${formatBillions(live.totalCapitalB, 0)} total) into Scale, Optimize, Partner/Lease, or Pause using your ${live.utilHurdle}% utilization and ${live.paybackHurdle}-year hurdles. Right now ${formatBillions(r.stageGates.capitalReleasedNow, 0)} clears for Scale.`,
  },
  {
    id: 'cash-flow-bridge',
    keywords: ['bridge', 'waterfall', 'fcf', 'free', 'operating', 'ocf', 'cash'],
    phrases: ['cash-flow bridge', 'cash flow bridge', 'free cash flow', 'waterfall chart'],
    shortAnswer: (_s, r, live) =>
      `The Cash-flow bridge starts with ${formatBillions(live.ocfB, 0)} in operating cash flow, subtracts ${formatBillions(live.capexBaseB, 0)} capex, and adds ${formatBillions(r.cashBridge.efficiencySavedB, 1)} saved plus ${formatBillions(r.cashBridge.aiRevenueB, 1)} AI revenue. Net FCF is ${formatBillions(live.netFcfB, 1)}.`,
  },
  {
    id: 'roi-payback',
    keywords: ['roi', 'payback', 'curve', '5-year', 'years', 'return'],
    phrases: ['payback calculator', 'roi and payback', 'break-even year'],
    shortAnswer: (_s, r, live) =>
      `The ROI calculator divides capex by annual cash return. At ${r.roiPayback.utilizationPct}% fleet utilization, payback takes ${formatYears(live.paybackYears)}, returning ${formatBillions(r.roiPayback.annualReturnB, 1)} per year.`,
  },
  {
    id: 'scorecard',
    keywords: ['scorecard', 'verdict', 'healthy', 'watch', 'risk', 'board', 'checks'],
    phrases: ['board scorecard', 'what is my verdict', 'scorecard verdict'],
    shortAnswer: (_s, _r, live) =>
      `The Board scorecard checks headroom at least 5%, positive routing savings, and paused capital under 15%. You pass ${live.passCount} of 3 checks for a ${live.verdictLabel} verdict. ${live.verdictReason}`,
  },
  {
    id: 'scenarios-compare',
    keywords: ['scenario', 'scenarios', 'compare', 'preset', 'low', 'base', 'high', 'custom', 'difference'],
    phrases: ['compare scenarios', 'scenario presets', 'what should i change'],
    shortAnswer: (_s, _r, live) =>
      `You can switch between Low, Base, High, and Custom presets, or compare any two scenarios in Compare & Decide. You're in the ${live.preset} view now. Top recommended move: ${live.topRecommendation}.`,
  },
  {
    id: 'report-card-overview',
    keywords: ['report', 'card', 'grade', 'grades', 'ranking', 'leaderboard', 'matrix', 'performers', 'weak', 'top', 'bottom', 'weight', 'weights', 'capability', 'fix', 'priority'],
    phrases: ['product report card', 'report card', 'overall grade', 'top 3 performers', 'bottom 3', 'fix priority', 'what should meta fix first'],
    shortAnswer: (_s, _r, live) =>
      `The Product Report Card grades 10 Meta products 0 to 100 as of ${live.reportCardAsOf}. Overall portfolio grade is ${live.portfolioGrade} (${live.portfolioScore}). Top fix priority is ${live.topFixProduct}, which combines high improvement upside with strong capability.`,
  },
  {
    id: 'not-disclosed-rule',
    keywords: ['disclose', 'disclosed', 'disclosure', 'profit', 'missing', 'proxy', 'proxies'],
    phrases: ['not disclosed', 'product revenue', 'product profit'],
    shortAnswer: () =>
      `Meta does not break out standalone revenue or profit for apps like Facebook or Threads, so those cards read "Not disclosed". We score them honestly using disclosed segment results, user counts, engagement, and capex guidance.`,
  },
  {
    id: 'data-labels',
    keywords: ['label', 'labels', 'reported', 'guidance', 'estimate', 'illustrative', 'analyst', 'real', 'source'],
    phrases: ['data labels', 'reported guidance', 'what does illustrative mean', 'which numbers are real'],
    shortAnswer: () =>
      `Tags show each figure's source: Reported is published Meta results like $64.6B Q3 revenue; Guidance is forecasts like $135B–$145B capex; Estimate and Analyst view are model proxies; Illustrative marks example figures.`,
  },
  {
    id: 'glossary-depreciation',
    keywords: ['depreciation', 'accounting', 'lifespan'],
    phrases: ['what is depreciation', 'depreciation mean'],
    shortAnswer: () =>
      `Depreciation spreads the upfront cost of AI servers and buildings over 4 to 6 years. That lowers reported profit each year after the cash is spent.`,
  },
  {
    id: 'features-modes-export',
    keywords: ['simple', 'analyst', 'pdf', 'csv', 'export', 'share', 'link', 'undo', 'redo', 'reset', 'glossary'],
    phrases: ['simple mode', 'analyst mode', 'export pdf', 'shareable link'],
    shortAnswer: () =>
      `Use the top bar to switch between Simple mode and Analyst mode, undo or redo edits, copy a shareable URL link, or export a one-page PDF brief and CSV.`,
  },
];

const APP_DOMAIN_TERMS = new Set([
  'optimora', 'meta', 'ai', 'app', 'site', 'website', 'page', 'section', 'tour', 'guide',
  'cash', 'headroom', 'capex', 'utilization', 'routing', 'router', 'workload', 'timing',
  'build', 'gauge', 'slider', 'sliders', 'scenario', 'scenarios', 'preset', 'low', 'base',
  'high', 'custom', 'compare', 'delta', 'scale', 'optimize', 'partner', 'lease', 'pause',
  'paused', 'gate', 'gates', 'hurdle', 'hurdles', 'kanban', 'project', 'projects', 'bridge',
  'waterfall', 'fcf', 'ocf', 'free', 'flow', 'roi', 'payback', 'curve', 'scorecard',
  'verdict', 'healthy', 'watch', 'risk', 'board', 'depreciation', 'reported', 'guidance',
  'estimate', 'illustrative', 'analyst', 'glossary', 'formula', 'simple', 'export', 'pdf',
  'csv', 'share', 'undo', 'redo', 'reset', 'revenue', 'ads', 'whatsapp', 'premium',
  'canvas', 'false', 'economy', 'pass', 'rate', 'cost', 'saving', 'savings', 'numbers',
  'data', 'change', 'recommend', 'report', 'card', 'grade', 'grades', 'score', 'scores',
  'weight', 'weights', 'facebook', 'instagram', 'messenger', 'threads', 'llama', 'advantage',
  'ray-ban', 'glasses', 'quest', 'reality', 'labs', 'infrastructure', 'chips', 'mtia',
  'capability', 'fix', 'priority', 'matrix', 'disclosed', 'sources', 'muse',
]);

const OFF_TOPIC_PHRASES = [
  'buy stock', 'sell stock', 'stock price', 'share price', 'meta stock', 'nasdaq',
  'market cap', 'dividend', 'buy shares', 'invest in', 'investment advice',
  'financial advice', 'should i buy', 'should i invest', 'price target', 'crypto',
  'bitcoin', 'weather', 'forecast', 'recipe', 'cook', 'joke', 'poem', 'song',
  'movie', 'sport', 'football', 'soccer', 'cricket', 'election', 'president',
  'write code', 'python', 'javascript', 'translate', 'capital of', 'who won',
];

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9/\-\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function fuzzyTokenMatches(token: string, target: string): boolean {
  if (token === target) return true;
  if (token.length >= 4 && target.length >= 4) {
    if (target.includes(token) || token.includes(target)) return true;
    const maxDist = token.length >= 7 ? 2 : 1;
    return levenshtein(token, target) <= maxDist;
  }
  return false;
}

export function isLongAnswerRequested(question: string): boolean {
  return /\b(detail|detailed|longer|elaborate|more detail|in depth|full explanation)\b/i.test(question);
}

export function enforceWordLimit(text: string, allowLong: boolean, maxWords = 68): string {
  if (allowLong) return text.trim();
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  const sliced = words.slice(0, maxWords).join(' ').replace(/[,:;—-]+$/, '');
  return /[.!?]$/.test(sliced) ? sliced : `${sliced}.`;
}

export function isTourTrigger(question: string): boolean {
  const q = question.toLowerCase().trim();
  if (q === 'tour' || q === 'start tour' || q === 'take the tour' || q === 'take tour') return true;
  return /\b(take the tour|start the tour|guided tour|walk me through|walkthrough|show me around)\b/.test(q);
}

export function isLikelyInScope(question: string): boolean {
  const q = question.toLowerCase().trim();
  if (!q) return false;
  for (const blocked of OFF_TOPIC_PHRASES) {
    if (q.includes(blocked)) return false;
  }
  const tokens = tokenize(q);
  for (const t of tokens) {
    if (APP_DOMAIN_TERMS.has(t)) return true;
    for (const domainTerm of APP_DOMAIN_TERMS) {
      if (fuzzyTokenMatches(t, domainTerm)) return true;
    }
  }
  if (/^(hi|hello|hey|help|start|what can you do)\b/.test(q)) return true;
  return false;
}

export interface LocalKbResult {
  inScope: boolean;
  isTourRequest: boolean;
  answer: string;
  matchedId: string;
}

export function matchLocalKnowledgeBase(
  question: string,
  state: OptimoraState,
  results: OptimoraResults,
  reportWeights: WeightsConfig = DEFAULT_WEIGHTS,
): LocalKbResult {
  if (isTourTrigger(question)) {
    return {
      inScope: true,
      isTourRequest: true,
      answer: GUIDE_TOUR_STOPS[0].buildText(state, results),
      matchedId: 'tour-start',
    };
  }

  if (!isLikelyInScope(question)) {
    return {
      inScope: false,
      isTourRequest: false,
      answer: OFF_TOPIC_REFUSAL,
      matchedId: 'off-topic',
    };
  }

  const q = question.toLowerCase().trim();
  const tokens = tokenize(q);
  const evaluated = evaluateProducts(reportWeights);
  const live = buildLiveModelSummary(state, results, reportWeights);
  const allowLong = isLongAnswerRequested(question);

  // Check if user is asking specifically about one of the 10 Report Card products
  const matchedProductDef = PRODUCT_MATCHERS.find((pm) =>
    pm.terms.some((term) => q.includes(term)),
  );
  if (matchedProductDef && !q.includes('headroom') && !q.includes('router') && !q.includes('capex')) {
    const prod = evaluated.find((p) => p.id === matchedProductDef.id);
    if (prod) {
      const topImp = prod.improvements[0];
      const ans = `${prod.short_name} currently scores ${prod.compositeScore}/100 (Grade ${prod.grade}). Capability to improve is ${prod.capability.score}/100, and its recommended gate is ${prod.model_link.recommended_gate}. Top opportunity: ${topImp?.title || prod.current_state.working}.`;
      return {
        inScope: true,
        isTourRequest: false,
        answer: enforceWordLimit(ans, allowLong),
        matchedId: `product-${prod.id}`,
      };
    }
  }

  if (/^(hi|hello|hey|help|what can you do)[!?. ]*$/.test(q)) {
    return {
      inScope: true,
      isTourRequest: false,
      answer: enforceWordLimit(
        `Hi! I'm Optimora Guide. Ask me about any calculator, slider, Product Report Card grade, or your live ${live.preset} view (${formatBillions(results.headroom.headroomUSD, 1)} headroom), or click Take the tour.`,
        allowLong,
      ),
      matchedId: 'greeting',
    };
  }

  let bestEntry: KbEntry | null = null;
  let bestScore = 0;

  for (const entry of KB_ENTRIES) {
    let score = 0;
    for (const phrase of entry.phrases) {
      if (q.includes(phrase)) score += 10;
    }
    for (const kw of entry.keywords) {
      for (const tok of tokens) {
        if (tok === kw) score += 4;
        else if (fuzzyTokenMatches(tok, kw)) score += 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  const chosen = bestEntry && bestScore > 0 ? bestEntry : KB_ENTRIES[0];
  const raw =
    allowLong && chosen.detailedAnswer
      ? chosen.detailedAnswer(state, results, live, evaluated)
      : chosen.shortAnswer(state, results, live, evaluated);

  return {
    inScope: true,
    isTourRequest: false,
    answer: enforceWordLimit(raw, allowLong),
    matchedId: chosen.id,
  };
}
