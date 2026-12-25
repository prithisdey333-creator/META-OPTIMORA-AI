import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ConcretePresetKey,
  HeadroomInput,
  OptimoraResults,
  OptimoraState,
  OptimizationRecommendation,
  ProjectStatus,
  RevenueStreamId,
  RoiPaybackInput,
  RouterInput,
  StreamInput,
  computeAll,
  decodeStateFromSearchParam,
  encodeStateToSearchParam,
  findBestOptimizationMove,
  formatBillions,
  formatDollars,
  formatPct,
  recommendedActionForStatus,
} from './calc';
import { CriterionKey, DEFAULT_WEIGHTS, WeightsConfig } from './reportCard';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type ViewMode = 'simple' | 'analyst';

export const DISCLAIMER_TEXT =
  'Meta Optimora is an independent concept prototype, not an official Meta product.';

export const DEFAULT_STATE: OptimoraState = {
  preset: 'base',
  headroom: {
    capexBase: 140,
    utilization: 3.0,
    routing: 1.5,
    timing: 1.5,
  },
  router: {
    sharePct: 60,
    passRatePct: 85,
    costLarge: 0.02,
    costSmall: 0.004,
  },
  stageGates: {
    utilHurdle: 70,
    paybackHurdle: 4.5,
    projects: [
      { id: 'training-gpu', name: 'Training GPU clusters', capital: 52, utilization: 78, payback: 4.0 },
      { id: 'inference-fleet', name: 'Inference fleet', capital: 38, utilization: 66, payback: 3.0 },
      { id: 'dc-shells', name: 'Data-centre shells and power', capital: 30, utilization: 74, payback: 6.5 },
      { id: 'networking', name: 'Networking and interconnect', capital: 12, utilization: 58, payback: 5.5 },
      { id: 'edge-business', name: 'Edge and business AI services', capital: 8, utilization: 82, payback: 2.5 },
    ],
  },
  revenue: {
    upliftPct: 10,
    baseRevenueB: 50,
  },
  revenueStreams: {
    ads: { adoptionPct: 65, pricePerUnit: 120, volumeM: 800 },
    whatsapp: { adoptionPct: 35, pricePerUnit: 95, volumeM: 250 },
    premium: { adoptionPct: 20, pricePerUnit: 240, volumeM: 60 },
  },
  cashBridge: {
    operatingCashFlowB: 130,
  },
  roiCalc: {
    capexB: 140,
    utilizationPct: 74,
    revPerComputeUnit: 0.55,
  },
};

function cloneState(s: OptimoraState): OptimoraState {
  return JSON.parse(JSON.stringify(s)) as OptimoraState;
}

export const PRESETS: Record<ConcretePresetKey, OptimoraState> = {
  low: {
    preset: 'low',
    headroom: { capexBase: 135, utilization: 2.0, routing: 1.0, timing: 1.0 },
    router: { sharePct: 45, passRatePct: 76, costLarge: 0.02, costSmall: 0.004 },
    stageGates: {
      utilHurdle: 75,
      paybackHurdle: 4.0,
      projects: [
        { id: 'training-gpu', name: 'Training GPU clusters', capital: 52, utilization: 70, payback: 4.0 },
        { id: 'inference-fleet', name: 'Inference fleet', capital: 38, utilization: 60, payback: 3.0 },
        { id: 'dc-shells', name: 'Data-centre shells and power', capital: 30, utilization: 68, payback: 6.5 },
        { id: 'networking', name: 'Networking and interconnect', capital: 12, utilization: 52, payback: 5.5 },
        { id: 'edge-business', name: 'Edge and business AI services', capital: 8, utilization: 76, payback: 2.5 },
      ],
    },
    revenue: { upliftPct: 5, baseRevenueB: 50 },
    revenueStreams: {
      ads: { adoptionPct: 45, pricePerUnit: 100, volumeM: 700 },
      whatsapp: { adoptionPct: 20, pricePerUnit: 75, volumeM: 200 },
      premium: { adoptionPct: 12, pricePerUnit: 180, volumeM: 45 },
    },
    cashBridge: { operatingCashFlowB: 122 },
    roiCalc: { capexB: 135, utilizationPct: 62, revPerComputeUnit: 0.42 },
  },
  base: cloneState(DEFAULT_STATE),
  high: {
    preset: 'high',
    headroom: { capexBase: 145, utilization: 4.5, routing: 2.0, timing: 1.5 },
    router: { sharePct: 70, passRatePct: 90, costLarge: 0.02, costSmall: 0.004 },
    stageGates: {
      utilHurdle: 68,
      paybackHurdle: 5.0,
      projects: [
        { id: 'training-gpu', name: 'Training GPU clusters', capital: 52, utilization: 84, payback: 4.0 },
        { id: 'inference-fleet', name: 'Inference fleet', capital: 38, utilization: 74, payback: 3.0 },
        { id: 'dc-shells', name: 'Data-centre shells and power', capital: 30, utilization: 78, payback: 6.5 },
        { id: 'networking', name: 'Networking and interconnect', capital: 12, utilization: 68, payback: 5.5 },
        { id: 'edge-business', name: 'Edge and business AI services', capital: 8, utilization: 88, payback: 2.5 },
      ],
    },
    revenue: { upliftPct: 16, baseRevenueB: 50 },
    revenueStreams: {
      ads: { adoptionPct: 82, pricePerUnit: 145, volumeM: 920 },
      whatsapp: { adoptionPct: 52, pricePerUnit: 120, volumeM: 320 },
      premium: { adoptionPct: 32, pricePerUnit: 290, volumeM: 80 },
    },
    cashBridge: { operatingCashFlowB: 142 },
    roiCalc: { capexB: 145, utilizationPct: 84, revPerComputeUnit: 0.68 },
  },
};

export interface BmcBlock {
  id: string;
  title: string;
  summary: string;
  detail: string;
}

export const BMC_BLOCKS: BmcBlock[] = [
  {
    id: 'partners',
    title: 'Key Partners',
    summary: 'Silicon foundries, power utilities, build-to-suit JV developers.',
    detail:
      'Joint-venture data-centre developers and long-term energy PPA partners absorb shell construction risk until lease commencement, deferring upfront capex.',
  },
  {
    id: 'activities',
    title: 'Key Activities',
    summary: 'Workload routing, cluster scheduling, quarterly stage-gate audits.',
    detail:
      'Continuous model-tier routing, GPU utilization telemetry, and quarterly ROI gate reviews across every $1B+ infrastructure tranche.',
  },
  {
    id: 'resources',
    title: 'Key Resources',
    summary: '~$135B–$145B AI capex, custom MTIA silicon, 3.3B+ daily users.',
    detail:
      'Multi-gigawatt training clusters, custom inference accelerators, and massive consumer distribution surfaces across Family of Apps.',
  },
  {
    id: 'value',
    title: 'Value Proposition',
    summary: 'Scale AI infrastructure without sacrificing margin or free cash flow.',
    detail:
      'Connects engineering efficiency directly to CFO capital allocation so every compute watt generates measurable business value.',
  },
  {
    id: 'relationships',
    title: 'Customer Relationships',
    summary: 'Automated ad performance, WhatsApp business agents, enterprise SLAs.',
    detail:
      'Self-serve AI ad optimization for SMBs, conversational commerce agents on WhatsApp, and governed enterprise AI workspaces.',
  },
  {
    id: 'channels',
    title: 'Channels',
    summary: 'Family of Apps, Reels, WhatsApp Business, Meta AI surfaces.',
    detail:
      'Zero-CAC distribution across Facebook, Instagram, WhatsApp, and Ray-Ban Meta hardware—monetizing AI without building an external IaaS salesforce.',
  },
  {
    id: 'segments',
    title: 'Customer Segments',
    summary: 'Performance advertisers, messaging merchants, enterprise teams.',
    detail:
      'Millions of global advertisers, commerce merchants on WhatsApp, and mid-market/enterprise teams adopting managed AI workflows.',
  },
  {
    id: 'costs',
    title: 'Cost Structure',
    summary: 'Server depreciation, power/cooling opex, inference compute per 1k tasks.',
    detail:
      'Managed via utilization gains, workload routing (reducing cost per 1k tasks), and milestone-gated lease structures.',
  },
  {
    id: 'revenues',
    title: 'Revenue Streams',
    summary: 'Smarter advertising, WhatsApp Business AI, premium AI services.',
    detail:
      'Three compounding monetization engines tracked live in the Revenue Model below (all stream projections are Illustrative).',
  },
];

export function buildCsvExport(results: OptimoraResults): string {
  const sg = results.stageGates;
  const lines = [
    'Project,Capital ($B),Share (%),Utilization (%),Utilization Hurdle (%),Payback (yrs),Payback Hurdle (yrs),Status,Recommended Action',
  ];
  for (const p of sg.projects) {
    const share = sg.totalCapital > 0 ? ((p.capital / sg.totalCapital) * 100).toFixed(1) : '0.0';
    lines.push(
      [
        `"${p.name}"`,
        p.capital,
        share,
        p.utilization,
        sg.utilHurdle,
        p.payback.toFixed(1),
        sg.paybackHurdle.toFixed(1),
        p.status,
        `"${recommendedActionForStatus(p.status)}"`,
      ].join(','),
    );
  }
  return lines.join('\n');
}

export function buildBoardBriefMarkdown(results: OptimoraResults): string {
  const { headroom: hr, router: rt, stageGates: sg, revenueStreams: rs, scorecard: sc } = results;
  return [
    '# Meta Optimora — Board & Capital Allocation Brief',
    '',
    '**Question:** How can Meta scale its AI infrastructure without sacrificing profitability and financial stability?',
    `**Board verdict (Illustrative):** ${sc.verdict} — ${sc.verdictReason}`,
    '',
    '## Key Model Outputs (Illustrative except ~$135B investment & 5–8% headroom range)',
    `- **Cash headroom:** ${formatBillions(hr.headroomUSD, 1)} (${formatPct(hr.headroomPct, 1)} of ${formatBillions(hr.capexBase, 0)} capex; ${hr.band})`,
    `- **Workload router:** ${formatDollars(rt.baselinePer1k)} baseline vs. ${formatDollars(rt.routedPer1k)} routed per 1k tasks (${rt.falseEconomy ? 'False economy' : `${formatPct(rt.savingPct, 0)} saving`})`,
    `- **AI revenue streams (combined):** ${formatBillions(rs.totalB, 1)} / yr`,
    `- **Capital released (Scale):** ${formatBillions(sg.capitalReleasedNow, 0)} (${sg.counts.Scale} projects)`,
    `- **Capital paused or deferred:** ${formatBillions(sg.capitalDeferred, 0)} (${sg.counts.Pause + sg.counts['Partner/Lease']} projects)`,
    '',
    '## Capital Allocation Schedule',
    ...sg.projects.map(
      (p) => `- **${p.name}** (${formatBillions(p.capital, 0)}): ${p.status} — ${recommendedActionForStatus(p.status)}`,
    ),
    '',
    '---',
    DISCLAIMER_TEXT,
  ].join('\n');
}

const THEME_KEY = 'optimora-theme';
const MAX_HISTORY = 40;

function readStoredThemeMode(): ThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (val === 'system' || val === 'light' || val === 'dark') return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function resolveThemeMode(mode: ThemeMode): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getEncodedParamFromLocation(): string | null {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const fromSearch = urlParams.get('s');
    if (fromSearch) return fromSearch;

    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
      return hashParams.get('s');
    }
  } catch {
    return null;
  }
  return null;
}

interface OptimoraContextValue {
  state: OptimoraState;
  results: OptimoraResults;
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  welcomeVisible: boolean;
  dismissWelcome: () => void;
  tourActive: boolean;
  tourStep: number;
  tourCompleted: boolean;
  startTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  skipTour: () => void;
  glossaryOpen: boolean;
  setGlossaryOpen: (open: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  isHydrating: boolean;
  urlDecodeError: string | null;
  dismissUrlError: () => void;
  activeRecommendation: OptimizationRecommendation | null;
  clearRecommendation: () => void;
  runBestOptimization: () => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  setHeadroomField: (key: keyof HeadroomInput, value: number) => void;
  setRouterField: (key: keyof RouterInput, value: number) => void;
  setHurdleField: (key: 'utilHurdle' | 'paybackHurdle', value: number) => void;
  setProjectUtilization: (projectId: string, value: number) => void;
  moveProjectToStatus: (projectId: string, targetStatus: ProjectStatus) => void;
  setStreamField: (streamId: RevenueStreamId, key: keyof StreamInput, value: number) => void;
  setCashBridgeField: (key: 'operatingCashFlowB', value: number) => void;
  setRoiField: (key: keyof RoiPaybackInput, value: number) => void;
  applyPreset: (name: ConcretePresetKey) => void;
  resetState: () => void;
  activeRevTab: RevenueStreamId;
  setActiveRevTab: (tab: RevenueStreamId) => void;
  buildShareUrl: () => string;
  reportWeights: WeightsConfig;
  setReportWeight: (key: CriterionKey, value: number) => void;
  resetReportWeights: () => void;
}

const OptimoraContext = createContext<OptimoraContextValue | null>(null);

export const OptimoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParam = getEncodedParamFromLocation();
  const decodedInitial = initialParam ? decodeStateFromSearchParam(initialParam, DEFAULT_STATE) : null;

  const [state, setState] = useState<OptimoraState>(() =>
    decodedInitial ? decodedInitial : cloneState(DEFAULT_STATE),
  );
  const [past, setPast] = useState<OptimoraState[]>([]);
  const [future, setFuture] = useState<OptimoraState[]>([]);

  const [themeMode, setThemeModeState] = useState<ThemeMode>(readStoredThemeMode);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveThemeMode(readStoredThemeMode()));
  const [viewMode, setViewMode] = useState<ViewMode>('simple');

  // First-time experience & tour kept strictly in memory (never browser storage)
  const [welcomeVisible, setWelcomeVisible] = useState<boolean>(true);
  const [tourActive, setTourActive] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(1);
  const [tourCompleted, setTourCompleted] = useState<boolean>(false);

  const [glossaryOpen, setGlossaryOpen] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  const [isHydrating, setIsHydrating] = useState<boolean>(Boolean(initialParam));
  const [urlDecodeError, setUrlDecodeError] = useState<string | null>(
    initialParam && !decodedInitial ? 'Shared scenario link was invalid; loaded Base defaults instead.' : null,
  );

  const [activeRecommendation, setActiveRecommendation] = useState<OptimizationRecommendation | null>(null);
  const [activeRevTab, setActiveRevTab] = useState<RevenueStreamId>('ads');
  const [reportWeights, setReportWeights] = useState<WeightsConfig>(() => ({ ...DEFAULT_WEIGHTS }));

  const setReportWeight = useCallback((key: CriterionKey, value: number) => {
    setReportWeights((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(60, Math.round(Number(value) || 0))),
    }));
  }, []);

  const resetReportWeights = useCallback(() => {
    setReportWeights({ ...DEFAULT_WEIGHTS });
  }, []);

  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!initialParam) return;
    const timer = window.setTimeout(() => setIsHydrating(false), 260);
    return () => window.clearTimeout(timer);
  }, [initialParam]);

  const syncDomTheme = useCallback((mode: ThemeMode) => {
    const resolved = resolveThemeMode(mode);
    setResolvedTheme(resolved);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-mode', mode);
    if (resolved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#0E1116' : '#FAFAF7');
    }
  }, []);

  useEffect(() => {
    syncDomTheme(themeMode);
  }, [themeMode, syncDomTheme]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (themeMode === 'system') syncDomTheme('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [themeMode, syncDomTheme]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      window.localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, []);

  const commitState = useCallback((updater: (prev: OptimoraState) => OptimoraState) => {
    setState((prev) => {
      const next = updater(prev);
      if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneState(prev)]);
      setFuture([]);
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setState((current) => {
        setFuture((f) => [cloneState(current), ...f]);
        return previous;
      });
      return prevPast.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setState((current) => {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneState(current)]);
        return next;
      });
      return prevFuture.slice(1);
    });
  }, []);

  const setHeadroomField = useCallback(
    (key: keyof HeadroomInput, value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        headroom: { ...prev.headroom, [key]: Number(value) },
        roiCalc: key === 'capexBase' ? { ...prev.roiCalc, capexB: Number(value) } : prev.roiCalc,
      }));
    },
    [commitState],
  );

  const setRouterField = useCallback(
    (key: keyof RouterInput, value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        router: { ...prev.router, [key]: Number(value) },
      }));
    },
    [commitState],
  );

  const setHurdleField = useCallback(
    (key: 'utilHurdle' | 'paybackHurdle', value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        stageGates: { ...prev.stageGates, [key]: Number(value) },
      }));
    },
    [commitState],
  );

  const setProjectUtilization = useCallback(
    (projectId: string, value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        stageGates: {
          ...prev.stageGates,
          projects: prev.stageGates.projects.map((p) =>
            p.id === projectId ? { ...p, utilization: Number(value) } : p,
          ),
        },
      }));
    },
    [commitState],
  );

  const moveProjectToStatus = useCallback(
    (projectId: string, targetStatus: ProjectStatus) => {
      commitState((prev) => {
        const utilH = prev.stageGates.utilHurdle;
        const payH = prev.stageGates.paybackHurdle;
        return {
          ...prev,
          preset: 'custom',
          stageGates: {
            ...prev.stageGates,
            projects: prev.stageGates.projects.map((p) => {
              if (p.id !== projectId) return p;
              let nextUtil = p.utilization;
              let nextPay = p.payback;
              if (targetStatus === 'Scale') {
                nextUtil = Math.max(p.utilization, utilH + 4);
                nextPay = Math.min(p.payback, payH);
              } else if (targetStatus === 'Optimize') {
                nextUtil = Math.max(35, utilH - 6);
                nextPay = Math.min(p.payback, payH);
              } else if (targetStatus === 'Partner/Lease') {
                nextUtil = Math.max(p.utilization, utilH + 4);
                nextPay = Math.max(p.payback, payH + 1);
              } else if (targetStatus === 'Pause') {
                nextUtil = Math.max(35, utilH - 10);
                nextPay = Math.max(p.payback, payH + 1);
              }
              return {
                ...p,
                utilization: Math.min(100, Math.round(nextUtil)),
                payback: Number(nextPay.toFixed(1)),
              };
            }),
          },
        };
      });
    },
    [commitState],
  );

  const setStreamField = useCallback(
    (streamId: RevenueStreamId, key: keyof StreamInput, value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        revenueStreams: {
          ...prev.revenueStreams,
          [streamId]: {
            ...prev.revenueStreams[streamId],
            [key]: Number(value),
          },
        },
      }));
    },
    [commitState],
  );

  const setCashBridgeField = useCallback(
    (key: 'operatingCashFlowB', value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        cashBridge: { ...prev.cashBridge, [key]: Number(value) },
      }));
    },
    [commitState],
  );

  const setRoiField = useCallback(
    (key: keyof RoiPaybackInput, value: number) => {
      commitState((prev) => ({
        ...prev,
        preset: 'custom',
        roiCalc: { ...prev.roiCalc, [key]: Number(value) },
      }));
    },
    [commitState],
  );

  const applyPreset = useCallback(
    (name: ConcretePresetKey) => {
      commitState(() => cloneState(PRESETS[name]));
    },
    [commitState],
  );

  const resetState = useCallback(() => {
    setActiveRecommendation(null);
    commitState(() => cloneState(DEFAULT_STATE));
  }, [commitState]);

  const results = useMemo(() => computeAll(state), [state]);

  const runBestOptimization = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    const rec = findBestOptimizationMove(state, results);
    setActiveRecommendation(rec);

    // Push current state once into undo history before animating
    const snapshot = cloneState(state);
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), snapshot]);
    setFuture([]);

    const targetEl = document.getElementById(rec.sectionId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const applyFieldValue = (val: number) => {
      setState((prev) => {
        if (rec.domain === 'router') {
          return {
            ...prev,
            preset: 'custom',
            router: { ...prev.router, [rec.field]: val },
          };
        }
        if (rec.domain === 'headroom') {
          return {
            ...prev,
            preset: 'custom',
            headroom: { ...prev.headroom, [rec.field]: val },
          };
        }
        if (rec.domain === 'stageGates') {
          return {
            ...prev,
            preset: 'custom',
            stageGates: { ...prev.stageGates, [rec.field]: val },
          };
        }
        return {
          ...prev,
          preset: 'custom',
          roiCalc: { ...prev.roiCalc, [rec.field]: val },
        };
      });
    };

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      applyFieldValue(rec.toValue);
      return;
    }

    const start = performance.now();
    const duration = 420;
    const isFloat = rec.domain === 'headroom';

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const raw = rec.fromValue + (rec.toValue - rec.fromValue) * eased;
      const stepped = isFloat ? Math.round(raw * 2) / 2 : Math.round(raw);
      applyFieldValue(progress >= 1 ? rec.toValue : stepped);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  }, [state, results]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Global keyboard shortcuts: "/" for Command Search, Cmd/Ctrl+Z for Undo/Redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;

      if (e.key === '/' && !isEditable && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isEditable) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  const startTour = useCallback(() => {
    setWelcomeVisible(false);
    setTourStep(1);
    setTourActive(true);
  }, []);

  const nextTourStep = useCallback(() => {
    setTourStep((s) => {
      if (s >= 5) {
        setTourActive(false);
        setTourCompleted(true);
        return 5;
      }
      return s + 1;
    });
  }, []);

  const prevTourStep = useCallback(() => {
    setTourStep((s) => Math.max(1, s - 1));
  }, []);

  const skipTour = useCallback(() => {
    setTourActive(false);
    setTourCompleted(true);
  }, []);

  const buildShareUrl = useCallback(() => {
    const encoded = encodeStateToSearchParam(state);
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?s=${encodeURIComponent(encoded)}#/`;
  }, [state]);

  const value = useMemo<OptimoraContextValue>(
    () => ({
      state,
      results,
      themeMode,
      resolvedTheme,
      setThemeMode,
      viewMode,
      setViewMode,
      welcomeVisible,
      dismissWelcome: () => setWelcomeVisible(false),
      tourActive,
      tourStep,
      tourCompleted,
      startTour,
      nextTourStep,
      prevTourStep,
      skipTour,
      glossaryOpen,
      setGlossaryOpen,
      commandOpen,
      setCommandOpen,
      isHydrating,
      urlDecodeError,
      dismissUrlError: () => setUrlDecodeError(null),
      activeRecommendation,
      clearRecommendation: () => setActiveRecommendation(null),
      runBestOptimization,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      undo,
      redo,
      setHeadroomField,
      setRouterField,
      setHurdleField,
      setProjectUtilization,
      moveProjectToStatus,
      setStreamField,
      setCashBridgeField,
      setRoiField,
      applyPreset,
      resetState,
      activeRevTab,
      setActiveRevTab,
      buildShareUrl,
      reportWeights,
      setReportWeight,
      resetReportWeights,
    }),
    [
      state,
      results,
      themeMode,
      resolvedTheme,
      setThemeMode,
      viewMode,
      welcomeVisible,
      tourActive,
      tourStep,
      tourCompleted,
      startTour,
      nextTourStep,
      prevTourStep,
      skipTour,
      glossaryOpen,
      commandOpen,
      isHydrating,
      urlDecodeError,
      activeRecommendation,
      runBestOptimization,
      past.length,
      future.length,
      undo,
      redo,
      setHeadroomField,
      setRouterField,
      setHurdleField,
      setProjectUtilization,
      moveProjectToStatus,
      setStreamField,
      setCashBridgeField,
      setRoiField,
      applyPreset,
      resetState,
      activeRevTab,
      buildShareUrl,
      reportWeights,
      setReportWeight,
      resetReportWeights,
    ],
  );

  return <OptimoraContext.Provider value={value}>{children}</OptimoraContext.Provider>;
};

export function useOptimora(): OptimoraContextValue {
  const ctx = useContext(OptimoraContext);
  if (!ctx) throw new Error('useOptimora must be used inside OptimoraProvider');
  return ctx;
}
