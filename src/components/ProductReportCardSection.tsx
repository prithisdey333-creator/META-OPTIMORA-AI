import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Compass,
  ExternalLink,
  Info,
  RotateCcw,
  Sparkles,
  Table2,
  Wrench,
} from 'lucide-react';
import {
  CRITERION_META,
  CriterionKey,
  DEFAULT_WEIGHTS,
  EvaluatedProduct,
  EvidenceType,
  REPORT_CARD_DATA,
  ReportSortMetric,
  WeightsConfig,
  evaluateProducts,
  gradeLabel,
  sortEvaluatedProducts,
  summarizePortfolio,
} from '../engine/reportCard';
import { useOptimora } from '../engine/state';
import { GradeBadge, GrowthMonetizationMatrix, ProductBarChart } from './ReportCardCharts';

const EVIDENCE_BADGE_STYLES: Record<EvidenceType, string> = {
  Reported: 'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]',
  Guidance: 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]',
  Estimate: 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]',
  'Analyst view': 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]',
  Illustrative: 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]',
};

type ProductTab = 'state' | 'improve' | 'capability' | 'actions';

export interface ProductReportCardSectionProps {
  weights: WeightsConfig;
  onChangeWeight: (key: CriterionKey, value: number) => void;
  onResetWeights: () => void;
  onJumpToSection?: (sectionId: string) => void;
  onOpenFullPage?: () => void;
  isStandalonePage?: boolean;
}

export const ProductReportCardSection: React.FC<ProductReportCardSectionProps> = ({
  weights,
  onChangeWeight,
  onResetWeights,
  onJumpToSection,
  onOpenFullPage,
  isStandalonePage = false,
}) => {
  const { viewMode } = useOptimora();

  const evaluated = useMemo(() => evaluateProducts(weights), [weights]);
  const summary = useMemo(() => summarizePortfolio(evaluated), [evaluated]);

  const [segmentFilter, setSegmentFilter] = useState<string>('All');
  const [sortMetric, setSortMetric] = useState<ReportSortMetric>('grade');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [chartView, setChartView] = useState<'table' | 'bars'>('table');

  const [selectedId, setSelectedId] = useState<string>(summary.top3[0]?.id || 'advantage-plus');
  const [activeTab, setActiveTab] = useState<ProductTab>('state');
  const [inspectedCriterion, setInspectedCriterion] = useState<CriterionKey | null>('growth');
  const [fixHighlightActive, setFixHighlightActive] = useState<boolean>(false);

  const [compareLeftId, setCompareLeftId] = useState<string>('advantage-plus');
  const [compareRightId, setCompareRightId] = useState<string>('meta-ai');

  const totalWeight =
    weights.growth + weights.monetization + weights.ai_fit + weights.cost_capital + weights.competitive;

  const segments = ['All', 'Family of Apps', 'AI / Models', 'Reality Labs', 'Infrastructure'];

  const filteredProducts = useMemo(() => {
    const base =
      segmentFilter === 'All'
        ? evaluated
        : evaluated.filter((p) => p.segment === segmentFilter);
    return sortEvaluatedProducts(base, sortMetric, sortAsc);
  }, [evaluated, segmentFilter, sortMetric, sortAsc]);

  const selectedProduct: EvaluatedProduct =
    evaluated.find((p) => p.id === selectedId) || summary.top3[0];

  const compareLeft = evaluated.find((p) => p.id === compareLeftId) || evaluated[0];
  const compareRight = evaluated.find((p) => p.id === compareRightId) || evaluated[1];

  const handleSortClick = (metric: ReportSortMetric) => {
    if (sortMetric === metric) {
      setSortAsc((prev) => !prev);
    } else {
      setSortMetric(metric);
      setSortAsc(false);
    }
  };

  const handleFixFirstClick = () => {
    const topFix = summary.topFix;
    if (!topFix) return;
    setSelectedId(topFix.id);
    setActiveTab('improve');
    setFixHighlightActive(true);
    const el = document.getElementById('report-card-detail');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const topFix = summary.topFix;
  const activeEvidence =
    selectedProduct?.evidence.find((e) => e.criterion === inspectedCriterion) ||
    selectedProduct?.evidence[0];

  return (
    <section
      id="product-report-card"
      className={`${isStandalonePage ? 'py-10 lg:py-14' : 'py-16 lg:py-20 border-t border-[var(--border)] bg-[var(--bg)]'} no-print`}
    >
      <div className="container-opt">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Product Report Card
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] num">
                As of {REPORT_CARD_DATA.as_of}
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text)] mb-2">
              Which Meta products win—and where work is needed.
            </h2>
            <p className="text-base text-[var(--text-muted)] m-0 leading-relaxed">
              {viewMode === 'simple'
                ? 'Transparent 0–100 grades across all 10 Meta products. Where Meta does not disclose single-app revenue, it reads "Not disclosed" and uses public user and segment proxies.'
                : 'Weighted composite model across 5 criteria using reported Q3 2026 segment data, FY26 capex guidance ($135B–$145B), proxy disclosures, and Illustrative benchmarks.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleFixFirstClick}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>What should Meta fix first?</span>
            </button>
            {!isStandalonePage && onOpenFullPage && (
              <button
                type="button"
                onClick={onOpenFullPage}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
              >
                <span>Open dedicated page</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Hero Summary 3-Card Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8" aria-live="polite">
          {/* Top 3 Performers */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--positive)] mb-2">
              Top 3 performers
            </div>
            <div className="space-y-2 mb-3">
              {summary.top3.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setActiveTab('state');
                  }}
                  className="w-full flex items-center justify-between gap-2 text-left bg-transparent border-0 p-0 cursor-pointer hover:underline"
                >
                  <span className="text-sm font-semibold text-[var(--text)] truncate">
                    {idx + 1}. {p.short_name}
                  </span>
                  <GradeBadge grade={p.grade} score={p.compositeScore} size="sm" />
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">
              Core advertising and AI targeting fund nearly all operating profits and growth today.
            </p>
          </div>

          {/* Bottom 3 / Needs Work */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--negative)] mb-2">
              Bottom 3 / needs work
            </div>
            <div className="space-y-2 mb-3">
              {summary.bottom3.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setActiveTab('improve');
                  }}
                  className="w-full flex items-center justify-between gap-2 text-left bg-transparent border-0 p-0 cursor-pointer hover:underline"
                >
                  <span className="text-sm font-semibold text-[var(--text)] truncate">
                    {p.short_name}
                  </span>
                  <GradeBadge grade={p.grade} score={p.compositeScore} size="sm" />
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">
              Hardware losses (-$4.13B Q3 RL loss) and unmonetized AI workloads weigh on scores.
            </p>
          </div>

          {/* Overall Portfolio Grade */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Overall portfolio grade
              </div>
              <div className="flex items-center gap-3 mb-3">
                <GradeBadge grade={summary.portfolioGrade} score={summary.avgScore} size="lg" />
                <span className="text-sm font-semibold text-[var(--text)]">
                  {gradeLabel(summary.portfolioGrade)}
                </span>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">
              Strong core cash engines give Meta room to invest—provided AI inference costs and capex stay gated.
            </p>
          </div>
        </div>

        {/* Interactive Scoring Weights + "What should Meta fix first?" Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] m-0">
                  Interactive Scoring Weights
                </h3>
                <p className="text-xs text-[var(--text-muted)] m-0 mt-0.5">
                  Adjust importance sliders to re-sort grades live (auto-normalized across active weights; sum: {totalWeight}%).
                </p>
              </div>
              <button
                type="button"
                onClick={onResetWeights}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset to default weights</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              {CRITERION_META.map((crit) => {
                const val = weights[crit.key];
                const defaultVal = DEFAULT_WEIGHTS[crit.key];
                const id = `weight-slider-${crit.key}`;
                return (
                  <div key={crit.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={id} className="text-xs font-semibold text-[var(--text)]">
                        {crit.label}
                      </label>
                      <span className="text-xs font-mono-data num font-bold text-[var(--accent)]">
                        {val}% <span className="text-[var(--text-muted)] font-normal">(def {defaultVal}%)</span>
                      </span>
                    </div>
                    <input
                      id={id}
                      type="range"
                      min={0}
                      max={60}
                      step={5}
                      value={val}
                      onChange={(e) => onChangeWeight(crit.key, Number(e.target.value))}
                      className="opt-range"
                    />
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {viewMode === 'simple' ? crit.simpleHint : crit.analystHint}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fix Priority Leaderboard */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] m-0">
                  Fix Priority Ranking
                </h3>
                <span className="text-[11px] font-mono-data text-[var(--text-muted)]">
                  Upside × Capability
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Ranks products where Meta gains the most per unit of execution strength.
              </p>

              <div className="space-y-2">
                {summary.sortedByFixPriority.slice(0, 5).map((p, idx) => {
                  const isTop = idx === 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(p.id);
                        setActiveTab('improve');
                        setFixHighlightActive(isTop);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isTop && fixHighlightActive
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-mono-data font-bold text-[var(--accent)] w-4 shrink-0">
                          #{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-[var(--text)] truncate">
                          {p.short_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono-data num text-[var(--text-muted)]">
                        <span>Up {p.improvement_upside} · Cap {p.capability.score}</span>
                        <strong className="text-[var(--text)]">{p.fixPriorityScore.toFixed(1)}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {topFix && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  fixHighlightActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]'
                }`}
                aria-live="polite"
              >
                <div className="font-semibold text-[var(--text)] mb-1 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Top Fix First: {topFix.short_name} (Priority {topFix.fixPriorityScore.toFixed(1)})</span>
                </div>
                <p className="m-0">
                  {topFix.product} offers the largest fix payoff (upside {topFix.improvement_upside}/100) paired with strong execution capability ({topFix.capability.score}/100). Cutting unit inference costs via routing and monetizing commercial prompts turns high free demand into cash flow.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Leaderboard + 2x2 Matrix Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left: Leaderboard Table or Bar Chart */}
          <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] m-0">
                  Product Leaderboard
                </h3>
                <p className="text-xs text-[var(--text-muted)] m-0">
                  Click any row to inspect full evidence, capability, and current actions below.
                </p>
              </div>

              {/* Table vs Bar Chart Toggle */}
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-0.5" role="group" aria-label="Leaderboard view mode">
                <button
                  type="button"
                  onClick={() => setChartView('table')}
                  aria-pressed={chartView === 'table'}
                  className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-md text-xs font-semibold cursor-pointer ${
                    chartView === 'table'
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('bars')}
                  aria-pressed={chartView === 'bars'}
                  className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-md text-xs font-semibold cursor-pointer ${
                    chartView === 'bars'
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bar chart</span>
                </button>
              </div>
            </div>

            {/* Segment Filters & Metric Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border)]">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by Meta segment">
                {segments.map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => setSegmentFilter(seg)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                      segmentFilter === seg
                        ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                        : 'bg-[var(--bg)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
                    }`}
                  >
                    {seg}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1" role="group" aria-label="Sort metric">
                {(
                  [
                    { id: 'grade', label: 'Grade' },
                    { id: 'growth', label: 'Growth' },
                    { id: 'monetization', label: 'Monetization' },
                    { id: 'capital_intensity', label: 'Cap intensity' },
                  ] as Array<{ id: ReportSortMetric; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSortClick(m.id)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      sortMetric === m.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {m.label} {sortMetric === m.id ? (sortAsc ? '↑' : '↓') : ''}
                  </button>
                ))}
              </div>
            </div>

            {chartView === 'bars' ? (
              <ProductBarChart
                products={filteredProducts}
                metric={sortMetric}
                selectedId={selectedProduct.id}
                onSelect={(id) => {
                  setSelectedId(id);
                  setFixHighlightActive(false);
                }}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3 font-semibold">Product</th>
                      <th className="py-2 px-2 font-semibold">Grade</th>
                      <th className="py-2 px-2 font-semibold text-right">Growth</th>
                      <th className="py-2 px-2 font-semibold text-right">Money</th>
                      <th className="py-2 px-2 font-semibold text-right">Cap Int.</th>
                      <th className="py-2 pl-2 font-semibold text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const selected = p.id === selectedProduct.id;
                      const isNotDisclosed = p.product_revenue_disclosure.startsWith('Not disclosed');
                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            setSelectedId(p.id);
                            setFixHighlightActive(false);
                          }}
                          className={`border-b border-[var(--border)] cursor-pointer transition-colors ${
                            selected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-2)]'
                          }`}
                        >
                          <td className="py-2.5 pr-3">
                            <div className="font-semibold text-[var(--text)] text-sm">{p.short_name}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {p.segment} ·{' '}
                              <span className={isNotDisclosed ? 'italic' : ''}>
                                {isNotDisclosed ? 'Product P&L: Not disclosed' : 'Segment/Suite proxy'}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2">
                            <GradeBadge grade={p.grade} score={p.compositeScore} size="sm" />
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-data num font-semibold text-[var(--text)]">
                            {p.scores.growth}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-data num font-semibold text-[var(--text)]">
                            {p.scores.monetization}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-data num text-[var(--text-muted)]">
                            {p.capitalIntensityIndex}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(p.id);
                                setFixHighlightActive(false);
                              }}
                              aria-label={`Inspect ${p.product}`}
                              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] cursor-pointer"
                            >
                              {selected ? (
                                <ChevronUp className="w-4 h-4" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right: 2x2 Matrix */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-1">
              2×2 Matrix: Monetization vs Growth
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Bubble size shows capital intensity (bigger bubble = heavier capex or loss burden). Hover or click any bubble.
            </p>
            <GrowthMonetizationMatrix
              products={evaluated}
              selectedId={selectedProduct.id}
              onSelect={(id) => {
                setSelectedId(id);
                setFixHighlightActive(false);
              }}
            />
          </div>
        </div>

        {/* Expandable Selected Product 4-Tab Card + Link to Model */}
        {selectedProduct && (
          <div
            id="report-card-detail"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8"
          >
            <div className="lg:col-span-8 rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 sm:p-6">
              {/* Product Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {selectedProduct.segment}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        EVIDENCE_BADGE_STYLES[selectedProduct.data_type]
                      }`}
                    >
                      {selectedProduct.data_type}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                    {selectedProduct.product}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] m-0 mt-1">
                    <strong>Revenue disclosure:</strong> {selectedProduct.product_revenue_disclosure}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <GradeBadge grade={selectedProduct.grade} score={selectedProduct.compositeScore} size="lg" />
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Fix priority: <strong className="text-[var(--text)] num">{selectedProduct.fixPriorityScore.toFixed(1)}</strong>
                  </span>
                </div>
              </div>

              {/* 4 Tabs */}
              <div
                className="flex flex-wrap gap-1.5 py-3 border-b border-[var(--border)]"
                role="tablist"
                aria-label="Product analysis tabs"
              >
                {(
                  [
                    { id: 'state', label: 'a) Current state & evidence' },
                    { id: 'improve', label: 'b) What can improve' },
                    { id: 'capability', label: 'c) Can Meta do it?' },
                    { id: 'actions', label: 'd) What Meta is doing now' },
                  ] as Array<{ id: ProductTab; label: string }>
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      activeTab === t.id
                        ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                        : 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="pt-4" aria-live="polite">
                {activeTab === 'state' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-[var(--positive)]/40 bg-[var(--positive-soft)] p-4">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--positive)] mb-1">
                          What is working
                        </div>
                        <p className="text-sm text-[var(--text)] m-0 leading-relaxed">
                          {selectedProduct.current_state.working}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[var(--negative)]/40 bg-[var(--negative-soft)] p-4">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--negative)] mb-1">
                          What is weak / constraint
                        </div>
                        <p className="text-sm text-[var(--text)] m-0 leading-relaxed">
                          {selectedProduct.current_state.not_working}
                        </p>
                      </div>
                    </div>

                    {/* Clickable Criterion Scores -> Reasoning & Source Evidence */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Click any criterion score to view source &amp; proxy reasoning
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
                        {CRITERION_META.map((crit) => {
                          const score = selectedProduct.scores[crit.key];
                          const active = inspectedCriterion === crit.key;
                          return (
                            <button
                              key={crit.key}
                              type="button"
                              onClick={() => setInspectedCriterion(crit.key)}
                              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-2)]'
                              }`}
                            >
                              <div className="text-[11px] text-[var(--text-muted)] truncate">
                                {crit.shortLabel} ({weights[crit.key]}%)
                              </div>
                              <div className="text-lg font-bold font-mono-data num text-[var(--text)] flex items-center justify-between">
                                <span>{score}</span>
                                <Info className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {activeEvidence && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-sm text-[var(--text)]">{activeEvidence.label}</strong>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                                EVIDENCE_BADGE_STYLES[activeEvidence.type]
                              }`}
                            >
                              {activeEvidence.type}
                            </span>
                          </div>
                          <p className="text-sm text-[var(--text)] m-0 font-medium">{activeEvidence.value}</p>
                          {activeEvidence.proxy_note && (
                            <p className="text-xs text-[var(--warning)] m-0 font-medium">
                              Proxy note: {activeEvidence.proxy_note}
                            </p>
                          )}
                          <div className="text-[11px] text-[var(--text-muted)]">
                            Source: {activeEvidence.source} · Date: {activeEvidence.date}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'improve' && (
                  <div className="space-y-3">
                    <div className="text-xs text-[var(--text-muted)] mb-1">
                      Three highest-leverage opportunities (Total upside rating: <strong className="text-[var(--text)] num">{selectedProduct.improvement_upside}/100</strong>):
                    </div>
                    {selectedProduct.improvements.map((imp, idx) => (
                      <div
                        key={imp.title}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--text)] mb-1">
                            {idx + 1}. {imp.title}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">{imp.detail}</p>
                        </div>
                        <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-mono-data font-semibold num">
                          +{imp.impact_upside_pts} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'capability' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-sm font-semibold text-[var(--text)]">
                          Meta capability to improve
                        </span>
                        <span className="text-xl font-bold font-mono-data num text-[var(--accent)]">
                          {selectedProduct.capability.score}/100
                        </span>
                      </div>
                      <div
                        className="h-3 w-full rounded-full bg-[var(--surface-2)] overflow-hidden"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={selectedProduct.capability.score}
                      >
                        <div
                          className="h-full bg-[var(--accent)] rounded-full transition-all duration-200"
                          style={{ width: `${selectedProduct.capability.score}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--positive)] mb-2">
                          Meta strengths
                        </div>
                        <ul className="m-0 pl-4 space-y-2 text-xs text-[var(--text-muted)]">
                          {selectedProduct.capability.strengths.map((s) => (
                            <li key={s.area}>
                              <strong className="uppercase text-[var(--text)]">{s.area}:</strong> {s.note}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--negative)] mb-2">
                          Key constraints
                        </div>
                        <ul className="m-0 pl-4 space-y-2 text-xs text-[var(--text-muted)]">
                          {selectedProduct.capability.constraints.map((c) => (
                            <li key={c.area}>
                              <strong className="uppercase text-[var(--text)]">{c.area}:</strong> {c.note}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'actions' && (
                  <div className="space-y-3">
                    {selectedProduct.current_actions.map((act) => (
                      <div
                        key={act.action}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-xs font-mono-data text-[var(--text-muted)] mb-1">
                            {act.date} · {act.source}
                          </div>
                          <p className="text-sm text-[var(--text)] m-0 leading-relaxed">{act.action}</p>
                        </div>
                        <a
                          href={act.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--accent)] no-underline hover:underline shrink-0"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Link to the Model Panel */}
            <aside className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-2">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Link to the Optimora model</span>
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-3">
                  {selectedProduct.short_name} in financial decisions
                </h3>

                <div className="space-y-3 mb-4">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Three Optimora pillars
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['Reduce cost', 'Increase revenue', 'Protect cash flow'] as const).map((pillar) => {
                        const hit = selectedProduct.model_link.pillars.includes(pillar);
                        return (
                          <span
                            key={pillar}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                              hit
                                ? 'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]'
                                : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] opacity-60'
                            }`}
                          >
                            {hit && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                            <span>{pillar}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Capital gate mapping
                    </div>
                    <div className="text-sm font-bold text-[var(--text)]">
                      Recommended Gate: <span className="text-[var(--accent)]">{selectedProduct.model_link.recommended_gate}</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] m-0 mt-1.5 leading-relaxed">
                      {selectedProduct.model_link.connection_summary}
                    </p>
                  </div>
                </div>
              </div>

              {onJumpToSection && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToSection('capital-gate-board')}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    Open Stage-Gated Capital Board
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToSection('unit-economics')}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    Open Workload Router &amp; Cash Bridge
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Compare Any Two Products Side by Side */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Columns2 className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
              <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] m-0">
                Compare any two products side by side
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="compare-product-a" className="text-xs font-semibold text-[var(--text-muted)]">
                Product A:
              </label>
              <select
                id="compare-product-a"
                value={compareLeft.id}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold text-[var(--text)]"
              >
                {evaluated.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_name} ({p.grade})
                  </option>
                ))}
              </select>

              <label htmlFor="compare-product-b" className="text-xs font-semibold text-[var(--text-muted)] ml-1">
                vs B:
              </label>
              <select
                id="compare-product-b"
                value={compareRight.id}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-semibold text-[var(--text)]"
              >
                {evaluated.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_name} ({p.grade})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-semibold">Dimension</th>
                  <th className="py-2 px-3 font-semibold">{compareLeft.short_name}</th>
                  <th className="py-2 px-3 font-semibold">{compareRight.short_name}</th>
                  <th className="py-2 pl-3 font-semibold text-right">Difference (A − B)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--border)]">
                  <td className="py-2.5 pr-3 font-semibold text-[var(--text)]">Overall Grade &amp; Score</td>
                  <td className="py-2.5 px-3"><GradeBadge grade={compareLeft.grade} score={compareLeft.compositeScore} size="sm" /></td>
                  <td className="py-2.5 px-3"><GradeBadge grade={compareRight.grade} score={compareRight.compositeScore} size="sm" /></td>
                  <td className={`py-2.5 pl-3 text-right font-mono-data num font-bold ${
                    compareLeft.compositeScore - compareRight.compositeScore >= 0
                      ? 'text-[var(--positive)]'
                      : 'text-[var(--negative)]'
                  }`}>
                    {(compareLeft.compositeScore - compareRight.compositeScore) >= 0 ? '+' : ''}
                    {(compareLeft.compositeScore - compareRight.compositeScore).toFixed(1)}
                  </td>
                </tr>
                {CRITERION_META.map((crit) => {
                  const aVal = compareLeft.scores[crit.key];
                  const bVal = compareRight.scores[crit.key];
                  const diff = aVal - bVal;
                  return (
                    <tr key={crit.key} className="border-b border-[var(--border)]">
                      <td className="py-2 pr-3 text-[var(--text)]">{crit.label}</td>
                      <td className="py-2 px-3 font-mono-data num">{aVal}</td>
                      <td className="py-2 px-3 font-mono-data num">{bVal}</td>
                      <td className={`py-2 pl-3 text-right font-mono-data num font-semibold ${
                        diff > 0 ? 'text-[var(--positive)]' : diff < 0 ? 'text-[var(--negative)]' : 'text-[var(--text-muted)]'
                      }`}>
                        {diff > 0 ? `+${diff}` : diff}
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-b border-[var(--border)]">
                  <td className="py-2 pr-3 text-[var(--text)]">Capability to improve</td>
                  <td className="py-2 px-3 font-mono-data num">{compareLeft.capability.score}/100</td>
                  <td className="py-2 px-3 font-mono-data num">{compareRight.capability.score}/100</td>
                  <td className="py-2 pl-3 text-right font-mono-data num font-semibold text-[var(--text)]">
                    {compareLeft.capability.score - compareRight.capability.score > 0
                      ? `+${compareLeft.capability.score - compareRight.capability.score}`
                      : compareLeft.capability.score - compareRight.capability.score}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-[var(--text)]">Recommended Capital Gate</td>
                  <td className="py-2 px-3 font-semibold text-[var(--accent)]">{compareLeft.model_link.recommended_gate}</td>
                  <td className="py-2 px-3 font-semibold text-[var(--accent)]">{compareRight.model_link.recommended_gate}</td>
                  <td className="py-2 pl-3 text-right text-[var(--text-muted)]">Model link</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Sources List & Independent Grading Disclaimer */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-serif-display text-lg font-semibold text-[var(--text)] m-0">
              Sources &amp; Disclosure Policy
            </h3>
            <span className="text-xs font-mono-data text-[var(--text-muted)]">As of {REPORT_CARD_DATA.as_of}</span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3 leading-relaxed">
            Where Meta does not report standalone product revenue or profit (marked <strong>Not disclosed</strong>), Optimora scores products using disclosed Family of Apps / Reality Labs segment figures, user counts, engagement commentary, capex guidance, and Illustrative benchmarks.
          </p>
          <ul className="list-none m-0 p-0 space-y-1.5 mb-4">
            {REPORT_CARD_DATA.sources_list.map((src) => (
              <li key={src.name} className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text)] py-1 border-b border-[var(--border)]/60 last:border-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${EVIDENCE_BADGE_STYLES[src.type]}`}>
                    {src.type}
                  </span>
                  <span className="truncate">{src.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono-data text-[var(--text-muted)]">
                  <span>{src.date}</span>
                  {src.url.startsWith('http') ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Link</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          <p className="text-xs font-medium text-[var(--text)] m-0 pt-2 border-t border-[var(--border)]">
            Grades are an independent analysis based on public information, not official Meta ratings or investment advice. Meta Optimora is an independent concept prototype.
          </p>
        </div>
      </div>
    </section>
  );
};
