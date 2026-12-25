import React, { useState } from 'react';
import { ChevronDown, Play, Sliders, BookOpen, X } from 'lucide-react';
import {
  RevenueStreamId,
  THIN_SPACE,
  formatBillions,
  formatDollars,
  formatPct,
  formatYears,
} from '../engine/calc';
import { FAQ_ITEMS } from '../engine/glossary';
import { BMC_BLOCKS, buildBoardBriefMarkdown, useOptimora } from '../engine/state';
import { RouteHash } from '../components/Layout';
import { FigureInfo } from '../components/InfoAndModals';
import { CompareAndDecide } from '../components/CompareAndDecide';
import { ProductReportCardSection } from '../components/ProductReportCardSection';
import {
  HeroDiagramSvg,
  KanbanCapitalBoard,
  RevenueBars,
  RoiCurveChart,
  RouterBanners,
  RouterBars,
  RouterSensitivityChart,
  ScorecardBlock,
  SkeletonModelCard,
  SliderControl,
  StageCapitalBar,
  StatusIcon,
  WaterfallChart,
} from '../components/UiPrimitives';

interface HomePageProps {
  onNavigate: (route: RouteHash) => void;
  onJumpToSection: (sectionId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onJumpToSection }) => {
  const {
    state,
    results,
    viewMode,
    setViewMode,
    welcomeVisible,
    dismissWelcome,
    startTour,
    tourCompleted,
    isHydrating,
    urlDecodeError,
    dismissUrlError,
    activeRecommendation,
    setHeadroomField,
    setRouterField,
    setHurdleField,
    setProjectUtilization,
    setStreamField,
    setCashBridgeField,
    setRoiField,
    activeRevTab,
    setActiveRevTab,
    reportWeights,
    setReportWeight,
    resetReportWeights,
  } = useOptimora();

  const [activeBmc, setActiveBmc] = useState<string>('value');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    headroom: hr,
    router: rt,
    stageGates: sg,
    revenueStreams: rs,
    cashBridge: cb,
    roiPayback: roi,
  } = results;

  const activeStream = rs.items[activeRevTab] || rs.items.ads;
  const selectedBmc = BMC_BLOCKS.find((b) => b.id === activeBmc) || BMC_BLOCKS[3];

  const gaugePct = Math.min(100, Math.max(0, (hr.headroomPct / 18) * 100));
  const targetStart = (5 / 18) * 100;
  const targetWidth = ((8 - 5) / 18) * 100;

  const bmcMetric = (() => {
    if (selectedBmc.id === 'costs') {
      return `Current routed cost: ${formatDollars(rt.routedPer1k)} per 1k tasks (${formatPct(rt.savingPct, 0)} saved, Illustrative).`;
    }
    if (selectedBmc.id === 'revenues') {
      return `Current 3-stream illustrative total: ${formatBillions(rs.totalB, 1)} / yr.`;
    }
    if (selectedBmc.id === 'resources') {
      return `Capital released in Scale: ${formatBillions(sg.capitalReleasedNow, 0)} of ${formatBillions(sg.totalCapital, 0)} (Illustrative).`;
    }
    return `Target cash headroom: ${formatBillions(hr.headroomUSD, 1)} (${hr.band}, Illustrative).`;
  })();

  const revTabs: Array<{ id: RevenueStreamId; label: string }> = [
    { id: 'ads', label: 'Smarter advertising' },
    { id: 'whatsapp', label: 'WhatsApp business AI' },
    { id: 'premium', label: 'Premium AI services' },
  ];

  const handleDownloadSummary = () => {
    const md = buildBoardBriefMarkdown(results);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).catch(() => {});
    }
    onNavigate('#/export');
  };

  return (
    <div className="no-print-wrap">
      {urlDecodeError && (
        <div className="container-opt pt-4 no-print">
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--warning)] bg-[var(--warning-soft)] px-4 py-3 text-sm text-[var(--warning)]"
          >
            <span>{urlDecodeError}</span>
            <button
              type="button"
              onClick={dismissUrlError}
              aria-label="Dismiss error"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg cursor-pointer bg-transparent border-0 text-[var(--warning)]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* 1. First-Time Welcome Panel */}
      {welcomeVisible && (
        <section className="pt-6 pb-2 no-print" aria-label="Welcome orientation">
          <div className="container-opt">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-1">
                  <span>Start here · Under 2 minutes</span>
                </div>
                <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--text)] mb-1">
                  New to AI infrastructure finance? Pick how you want to explore.
                </h2>
                <p className="text-sm text-[var(--text-muted)] m-0">
                  Switch between plain-English takeaways and full analyst formulas at any time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('simple');
                    dismissWelcome();
                    onJumpToSection('overview');
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Explain it simply</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('analyst');
                    dismissWelcome();
                    onJumpToSection('cash-headroom');
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show me the numbers</span>
                </button>
                <button
                  type="button"
                  onClick={startTour}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Take the 60-second tour</span>
                </button>
                <button
                  type="button"
                  onClick={dismissWelcome}
                  aria-label="Close welcome panel"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Overview / Hero */}
      <section id="overview" className="py-12 lg:py-16 no-print">
        <div className="container-opt grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              AI infrastructure &amp; financial optimization
            </span>
            <h1
              tabIndex={-1}
              className="font-serif-display font-semibold text-[clamp(2.35rem,4.2vw,4rem)] leading-[1.08] tracking-tight text-[var(--text)] mb-4 text-balance focus:outline-none"
            >
              Scale AI without scaling the risk.
            </h1>
            <p className="text-lg text-[var(--text-muted)] leading-relaxed max-w-[58ch] mb-6">
              {viewMode === 'simple'
                ? 'See how running data centers smarter, routing easy tasks to smaller models, and gating budgets protects free cash flow during a ~$135B+ AI buildout.'
                : 'How can Meta deploy $135B–$145B in annual AI capex while preserving operating margins, unit economics, and free cash flow?'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startTour}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {tourCompleted ? 'Replay 60-second tour' : 'Take the 60-second tour'}
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('cash-headroom')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-sm font-semibold hover:bg-[var(--surface-2)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Jump to calculators
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-6 border-t border-[var(--border)]" aria-live="polite">
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  <span>{viewMode === 'simple' ? 'Cash freed · Illustrative' : 'Cash headroom · Illustrative'}</span>
                  <FigureInfo figureKey="cashHeadroom" />
                </div>
                <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--accent)] num">
                  {formatBillions(hr.headroomUSD, 1)}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  <span>{viewMode === 'simple' ? 'Task saving · Illustrative' : 'Routing saving · Illustrative'}</span>
                  <FigureInfo figureKey="routingSaving" />
                </div>
                <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--text)] num">
                  {rt.falseEconomy ? 'False economy' : `${formatPct(rt.savingPct, 0)} saved`}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  <span>{viewMode === 'simple' ? 'Cleared capex · Illustrative' : 'Scale capex · Illustrative'}</span>
                  <FigureInfo figureKey="capitalReleased" align="right" />
                </div>
                <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--text)] num">
                  {formatBillions(sg.capitalReleasedNow, 0)}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Capex allocation · Guidance
                </span>
                <FigureInfo figureKey="capexGuidance" align="right" />
              </div>
              <HeroDiagramSvg />
              <div
                className="flex flex-nowrap justify-between items-end gap-4 pt-4 mt-4 border-t border-[var(--border)]"
                aria-live="polite"
              >
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                    Estimated cash headroom · Illustrative
                  </div>
                  <span className="text-sm text-[var(--text-muted)]">{hr.band}</span>
                </div>
                <div className="text-right whitespace-nowrap shrink-0">
                  <div className="font-serif-display text-3xl font-semibold text-[var(--accent)] num leading-none">
                    {formatBillions(hr.headroomUSD, 1)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] num mt-1">
                    {formatPct(hr.headroomPct, 1)} of capex
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Model: Cash Headroom & Workload Router */}
      <section className="py-14 lg:py-20 border-t border-[var(--border)] bg-[var(--surface-2)] no-print">
        <div className="container-opt grid grid-cols-1 lg:grid-cols-12 gap-6">
          {isHydrating ? (
            <>
              <div className="lg:col-span-6"><SkeletonModelCard /></div>
              <div className="lg:col-span-6"><SkeletonModelCard /></div>
            </>
          ) : (
            <>
              {/* Module 1: Cash Headroom */}
              <article
                id="cash-headroom"
                className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
              >
                <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      <span>Module 1 · Illustrative</span>
                      <FigureInfo figureKey="cashHeadroom" />
                    </div>
                    <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                      {viewMode === 'simple' ? 'How much money can we free up?' : 'Cash headroom'}
                    </h2>
                  </div>
                  <div className="text-right" aria-live="polite">
                    <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--accent)] num leading-none">
                      {formatBillions(hr.headroomUSD, 1)}
                    </div>
                    <div className="text-sm text-[var(--text-muted)] num mt-1">
                      {formatPct(hr.headroomPct, 1)} · {hr.band}
                    </div>
                  </div>
                </div>

                <SliderControl
                  id="m-hr-capex"
                  label="Capex base"
                  simpleLabel="Yearly AI infrastructure budget"
                  unitHint="$B"
                  min={135}
                  max={145}
                  step={1}
                  value={state.headroom.capexBase}
                  display={formatBillions(hr.capexBase, 0)}
                  onChange={(v) => setHeadroomField('capexBase', v)}
                />
                <SliderControl
                  id="m-hr-util"
                  label="Utilization gain"
                  simpleLabel="Keep chips busier (% saved)"
                  unitHint="% of capex"
                  min={0}
                  max={10}
                  step={0.5}
                  value={state.headroom.utilization}
                  display={formatPct(hr.utilization, 1)}
                  onChange={(v) => setHeadroomField('utilization', v)}
                  highlighted={activeRecommendation?.domain === 'headroom' && activeRecommendation.field === 'utilization'}
                />
                <SliderControl
                  id="m-hr-route"
                  label="Routing gain"
                  simpleLabel="Use smaller models (% saved)"
                  unitHint="% of capex"
                  min={0}
                  max={4}
                  step={0.5}
                  value={state.headroom.routing}
                  display={formatPct(hr.routing, 1)}
                  onChange={(v) => setHeadroomField('routing', v)}
                />
                <SliderControl
                  id="m-hr-timing"
                  label="Build timing & flexibility"
                  simpleLabel="Pace data-center builds (% saved)"
                  unitHint="% of capex"
                  min={0}
                  max={4}
                  step={0.5}
                  value={state.headroom.timing}
                  display={formatPct(hr.timing, 1)}
                  onChange={(v) => setHeadroomField('timing', v)}
                />

                {/* Gauge vs 5-8% illustrative range */}
                <div className="mt-5">
                  <div className="flex justify-between text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    <span>Efficiency vs. 5–8% illustrative target</span>
                    <span className="num font-semibold text-[var(--text)]">{formatPct(hr.headroomPct, 1)}</span>
                  </div>
                  <div
                    className="relative h-3.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)]"
                    role="img"
                    aria-label={`Headroom gauge at ${formatPct(hr.headroomPct, 1)} against 5 to 8 percent target range`}
                  >
                    <div
                      className="absolute top-0 bottom-0 bg-[var(--positive-soft)] border-x border-dashed border-[var(--positive)]"
                      style={{ left: `${targetStart.toFixed(1)}%`, width: `${targetWidth.toFixed(1)}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 left-0 rounded-full bg-[var(--accent)] opacity-25 transition-all duration-150"
                      style={{ width: `${gaugePct.toFixed(1)}%` }}
                    />
                    <div
                      className="absolute -top-1 w-1 h-5 rounded-xs bg-[var(--accent)] -translate-x-1/2 transition-all duration-150"
                      style={{ left: `${gaugePct.toFixed(1)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-[var(--text-muted)] mt-1.5 num">
                    <span>0%</span>
                    <span>5–8% target</span>
                    <span>18%</span>
                  </div>
                </div>

                <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs">
                  {viewMode === 'simple' ? (
                    <span className="text-[var(--text)]">
                      <strong>Takeaway:</strong> Getting {formatPct(hr.headroomPct, 1)} more out of your{' '}
                      {formatBillions(hr.capexBase, 0)} spend frees{' '}
                      <strong className="text-[var(--accent)] num">{formatBillions(hr.headroomUSD, 1)}</strong> without
                      cutting product launches.
                    </span>
                  ) : (
                    <span className="font-mono-data text-[var(--text-muted)]">
                      Formula: {formatBillions(hr.capexBase, 0)} × ({hr.utilization}% + {hr.routing}% + {hr.timing}%) ={' '}
                      {formatBillions(hr.headroomUSD, 1)} · Source: Guidance ($135B–$145B) + Illustrative levers
                    </span>
                  )}
                </div>
              </article>

              {/* Module 2: Workload Router */}
              <article
                id="unit-economics"
                className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
              >
                <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      <span>Module 2 · Illustrative</span>
                      <FigureInfo figureKey="routingSaving" />
                    </div>
                    <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                      {viewMode === 'simple' ? 'When do smaller AI models save money?' : 'Workload router'}
                    </h2>
                  </div>
                  <div className="text-right" aria-live="polite">
                    <div
                      className={`font-serif-display text-3xl sm:text-4xl font-semibold num leading-none ${
                        rt.falseEconomy ? 'text-[var(--negative)]' : 'text-[var(--text)]'
                      }`}
                    >
                      {formatDollars(rt.savingPer1k)}
                    </div>
                    <div className="text-sm text-[var(--text-muted)] num mt-1">
                      {rt.falseEconomy ? 'Losing money per 1k' : `Saved per 1k tasks (${formatPct(rt.savingPct, 0)})`}
                    </div>
                  </div>
                </div>

                <SliderControl
                  id="m-rt-share"
                  label="Share to small model"
                  simpleLabel="Tasks sent to cheaper small model"
                  unitHint="%"
                  min={0}
                  max={100}
                  step={1}
                  value={state.router.sharePct}
                  display={formatPct(rt.sharePct, 0)}
                  onChange={(v) => setRouterField('sharePct', v)}
                  highlighted={activeRecommendation?.domain === 'router' && activeRecommendation.field === 'sharePct'}
                />
                <SliderControl
                  id="m-rt-pass"
                  label="Small-model quality pass rate"
                  simpleLabel="How often the small model gets it right"
                  unitHint="%"
                  min={10}
                  max={100}
                  step={1}
                  value={state.router.passRatePct}
                  display={formatPct(rt.passRatePct, 0)}
                  onChange={(v) => setRouterField('passRatePct', v)}
                  highlighted={activeRecommendation?.domain === 'router' && activeRecommendation.field === 'passRatePct'}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SliderControl
                    id="m-rt-large"
                    label="Large-model cost"
                    simpleLabel="Big model cost / task"
                    unitHint="$/task"
                    min={0.001}
                    max={0.1}
                    step={0.001}
                    value={state.router.costLarge}
                    display={formatDollars(rt.costLarge, 3)}
                    onChange={(v) => setRouterField('costLarge', v)}
                  />
                  <SliderControl
                    id="m-rt-small"
                    label="Small-model cost"
                    simpleLabel="Small model cost / task"
                    unitHint="$/task"
                    min={0.0002}
                    max={0.05}
                    step={0.0002}
                    value={state.router.costSmall}
                    display={formatDollars(rt.costSmall, 4)}
                    onChange={(v) => setRouterField('costSmall', v)}
                  />
                </div>

                <div className="mt-4">
                  <RouterBars rt={rt} />
                </div>

                <div className="mt-4">
                  <RouterSensitivityChart rt={rt} />
                </div>

                <div className="flex items-center gap-1.5 text-sm text-[var(--text-muted)] mt-2">
                  <span>Break-even pass rate:</span>
                  <strong className="num text-[var(--text)]">{formatPct(rt.breakEvenPassPct, 0)}</strong>
                  <FigureInfo figureKey="breakEvenPass" />
                </div>

                <RouterBanners rt={rt} />

                <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs">
                  {viewMode === 'simple' ? (
                    <span className="text-[var(--text)]">
                      <strong>Takeaway:</strong>{' '}
                      {rt.falseEconomy
                        ? 'Too many retries on the big model wipe out your savings. Raise quality above break-even.'
                        : `Routing ${rt.sharePct}% of queries cuts unit cost by ${formatPct(rt.savingPct, 0)} while staying safely above the ${Math.round(rt.breakEvenPassPct)}% break-even line.`}
                    </span>
                  ) : (
                    <span className="font-mono-data text-[var(--text-muted)]">
                      Formula: 1000 × [Cost_L − ((1−s)Cost_L + s·Cost_S + s(1−p)Cost_L)] · Break-even p* = Cost_S / Cost_L
                    </span>
                  )}
                </div>
              </article>
            </>
          )}
        </div>
      </section>

      {/* 4. Module 3: Stage-Gated Capital Board */}
      <section id="capital-gate-board" className="py-14 lg:py-20 no-print">
        <div className="container-opt">
          <div className="mb-6 max-w-[68ch]">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              <span>Module 3 · Stage-gated capital · Illustrative</span>
              <FigureInfo figureKey="capitalReleased" />
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text)] mb-2">
              {viewMode === 'simple'
                ? 'Which $140B projects get greenlit right now?'
                : 'Stage-gated capital portfolio ($140B)'}
            </h2>
            <p className="text-[var(--text-muted)] m-0">
              Drag the 5 project cards between columns (or use each card&apos;s dropdown) and tune hurdles to re-sort
              capital automatically.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 mb-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
              <SliderControl
                id="m-sg-util"
                label="Minimum utilization hurdle"
                simpleLabel="Minimum chip busyness required"
                unitHint="%"
                min={50}
                max={90}
                step={1}
                value={state.stageGates.utilHurdle}
                display={formatPct(sg.utilHurdle, 0)}
                onChange={(v) => setHurdleField('utilHurdle', v)}
                highlighted={activeRecommendation?.domain === 'stageGates' && activeRecommendation.field === 'utilHurdle'}
              />
              <SliderControl
                id="m-sg-pay"
                label="Maximum payback hurdle"
                simpleLabel="Longest payback allowed"
                unitHint="years"
                min={2}
                max={8}
                step={0.5}
                value={state.stageGates.paybackHurdle}
                display={formatYears(sg.paybackHurdle)}
                onChange={(v) => setHurdleField('paybackHurdle', v)}
              />
            </div>

            <StageCapitalBar sg={sg} />
          </div>

          <KanbanCapitalBoard sg={sg} />

          {/* Compact editable project utilization table in Analyst mode */}
          {viewMode === 'analyst' && (
            <div className="mt-6 w-full overflow-x-auto border border-[var(--border)] rounded-xl bg-[var(--surface)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Project</th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Capital</th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Adjust Utilization</th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Payback</th>
                  </tr>
                </thead>
                <tbody>
                  {sg.projects.map((proj) => (
                    <tr key={proj.id} className="border-b border-[var(--border)] last:border-b-0">
                      <td className="px-4 py-3 font-semibold text-[var(--text)]">{proj.name}</td>
                      <td className="px-4 py-3 num text-[var(--text)]">{formatBillions(proj.capital, 0)}</td>
                      <td className="px-4 py-3 min-w-[200px]">
                        <div className="flex items-center gap-3">
                          <input
                            id={`sg-inline-${proj.id}`}
                            type="range"
                            min={30}
                            max={100}
                            step={1}
                            value={proj.utilization}
                            aria-label={`${proj.name} utilization`}
                            onChange={(e) => setProjectUtilization(proj.id, Number(e.target.value))}
                            className="opt-range"
                          />
                          <span className="text-xs font-semibold num w-10 text-right">{proj.utilization}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 num text-[var(--text)]">{formatYears(proj.payback)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* 5. Cash-Flow Bridge, ROI Payback & Board Scorecard */}
      <section id="cash-flow-bridge" className="py-14 lg:py-20 border-t border-[var(--border)] bg-[var(--surface-2)] no-print">
        <div className="container-opt">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
            <article className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
              <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    <span>Module 4 · Cash-flow bridge · Illustrative</span>
                    <FigureInfo figureKey="netFcf" />
                  </div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                    {viewMode === 'simple' ? 'Cash left over after AI spend' : 'Operating cash to Free Cash Flow'}
                  </h2>
                </div>
                <div className="text-right" aria-live="polite">
                  <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--accent)] num leading-none">
                    {formatBillions(cb.netFcfB, 1)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Projected Net FCF</div>
                </div>
              </div>
              <WaterfallChart cb={cb} />
              <SliderControl
                id="m-cb-ocf"
                label="Operating cash flow"
                simpleLabel="Yearly cash earned by core business"
                unitHint="$B"
                min={80}
                max={180}
                step={2}
                value={cb.operatingCashFlowB}
                display={formatBillions(cb.operatingCashFlowB, 0)}
                onChange={(v) => setCashBridgeField('operatingCashFlowB', v)}
              />
              <SliderControl
                id="m-cb-capex"
                label="Gross capex"
                simpleLabel="Yearly AI infrastructure spend"
                unitHint="$B"
                min={135}
                max={145}
                step={1}
                value={state.headroom.capexBase}
                display={formatBillions(hr.capexBase, 0)}
                onChange={(v) => setHeadroomField('capexBase', v)}
              />
            </article>

            <article className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
              <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    <span>Module 5 · ROI &amp; payback · Estimate</span>
                    <FigureInfo figureKey="roiPayback" />
                  </div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                    {viewMode === 'simple' ? 'When does the spend pay back?' : '5-year cumulative cash curve'}
                  </h2>
                </div>
                <div className="text-right" aria-live="polite">
                  <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)] num leading-none">
                    {formatYears(roi.paybackYears)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">
                    {roi.breakEvenYear ? `Break-even Yr ${roi.breakEvenYear.toFixed(1)}` : 'Beyond 5-yr horizon'}
                  </div>
                </div>
              </div>
              <RoiCurveChart roi={roi} />
              <SliderControl
                id="m-roi-util"
                label="Fleet utilization"
                simpleLabel="Average GPU fleet utilization"
                unitHint="%"
                min={30}
                max={100}
                step={1}
                value={roi.utilizationPct}
                display={formatPct(roi.utilizationPct, 0)}
                onChange={(v) => setRoiField('utilizationPct', v)}
                highlighted={activeRecommendation?.domain === 'roiCalc' && activeRecommendation.field === 'utilizationPct'}
              />
              <SliderControl
                id="m-roi-rev"
                label="Revenue per compute unit"
                simpleLabel="Money earned per unit of compute"
                unitHint="index"
                min={0.2}
                max={1.2}
                step={0.05}
                value={roi.revPerComputeUnit}
                display={`${roi.revPerComputeUnit.toFixed(2)}x`}
                onChange={(v) => setRoiField('revPerComputeUnit', v)}
              />
            </article>
          </div>

          <div id="board-scorecard">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Executive roll-up · Illustrative
                </div>
                <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[var(--text)] m-0">
                  Board scorecard
                </h2>
              </div>
            </div>
            <ScorecardBlock results={results} showDownloadBtn onDownloadSummary={handleDownloadSummary} />
          </div>
        </div>
      </section>

      {/* 6. Compare & Decide + Print Sheet */}
      <CompareAndDecide />

      {/* 7. Revenue Streams & 9-Block Operating Canvas */}
      <section id="revenue-canvas" className="py-16 lg:py-20 no-print">
        <div className="container-opt space-y-14">
          {/* 3 AI Revenue Streams */}
          <div>
            <div className="flex flex-wrap justify-between items-end gap-4 mb-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  <span>Revenue model · Illustrative</span>
                  <FigureInfo figureKey="revenueStreams" />
                </div>
                <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[var(--text)] m-0">
                  Three AI monetization engines
                </h2>
              </div>
              <div className="text-right" aria-live="polite">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                  Combined annual total · Illustrative
                </div>
                <div className="font-serif-display text-3xl font-semibold text-[var(--accent)] num">
                  {formatBillions(rs.totalB, 1)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="Revenue streams">
              {revTabs.map((t) => {
                const active = activeRevTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveRevTab(t.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                        : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  {activeStream.label} · Illustrative
                </div>
                <div className="font-serif-display text-3xl font-semibold text-[var(--accent)] num mb-4">
                  {formatBillions(activeStream.revenueB, 1)}
                </div>
                <SliderControl
                  id="home-rs-adopt"
                  label="Adoption rate"
                  simpleLabel="Customer adoption"
                  unitHint="%"
                  min={0}
                  max={100}
                  step={1}
                  value={activeStream.adoptionPct}
                  display={formatPct(activeStream.adoptionPct, 0)}
                  onChange={(v) => setStreamField(activeRevTab, 'adoptionPct', v)}
                />
                <SliderControl
                  id="home-rs-price"
                  label="Annual price per unit"
                  simpleLabel="Yearly price per account"
                  unitHint="$"
                  min={10}
                  max={500}
                  step={5}
                  value={activeStream.pricePerUnit}
                  display={formatDollars(activeStream.pricePerUnit, 0)}
                  onChange={(v) => setStreamField(activeRevTab, 'pricePerUnit', v)}
                />
                <SliderControl
                  id="home-rs-vol"
                  label={`Addressable volume (${activeStream.unitLabel})`}
                  simpleLabel={`Eligible base (${activeStream.unitLabel})`}
                  min={10}
                  max={1200}
                  step={10}
                  value={activeStream.volumeM}
                  display={`${activeStream.volumeM}M`}
                  onChange={(v) => setStreamField(activeRevTab, 'volumeM', v)}
                />
              </div>
              <div className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6" aria-live="polite">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Stream comparison · Illustrative
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-5">
                  Annual revenue by stream
                </h3>
                <RevenueBars revStreams={rs} />
              </div>
            </div>
          </div>

          {/* 9-Block BMC */}
          <div>
            <div className="mb-6 max-w-[65ch]">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Operating architecture · Illustrative
              </span>
              <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[var(--text)] mb-2">
                Nine-block business model canvas
              </h2>
              <p className="text-[var(--text-muted)] m-0">
                Click any block to inspect how engineering discipline connects to commercial returns.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BMC_BLOCKS.map((b) => {
                  const active = activeBmc === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveBmc(b.id)}
                      aria-pressed={active}
                      className={`text-left rounded-xl border p-4 min-h-[115px] flex flex-col justify-between transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] ring-1 ring-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <span className="font-serif-display text-base font-semibold text-[var(--text)] mb-1">
                        {b.title}
                      </span>
                      <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">{b.summary}</p>
                    </button>
                  );
                })}
              </div>

              <aside
                className="lg:col-span-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
                aria-live="polite"
              >
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Selected block · Illustrative
                </span>
                <h3 className="font-serif-display text-2xl font-semibold text-[var(--text)] mb-3">
                  {selectedBmc.title}
                </h3>
                <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">{selectedBmc.detail}</p>
                <div className="flex items-start gap-2.5 p-3 rounded-lg border border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)] text-xs font-semibold mt-4">
                  <StatusIcon status="Scale" />
                  <span className="num">{bmcMetric}</span>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* Product Report Card Section */}
      <ProductReportCardSection
        weights={reportWeights}
        onChangeWeight={setReportWeight}
        onResetWeights={resetReportWeights}
        onJumpToSection={onJumpToSection}
        onOpenFullPage={() => onNavigate('#/report-card')}
      />

      {/* 8. Plain-Language FAQ Accordion (8 questions) */}
      <section id="faq-section" className="py-16 lg:py-20 border-t border-[var(--border)] bg-[var(--surface-2)] no-print">
        <div className="container-opt max-w-4xl">
          <div className="mb-8">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Questions &amp; clarity
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text)] m-0">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[var(--text)]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-sm text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
