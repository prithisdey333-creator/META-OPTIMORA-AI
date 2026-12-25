import React from 'react';
import {
  ConcretePresetKey,
  RevenueStreamId,
  THIN_SPACE,
  formatBillions,
  formatDollars,
  formatPct,
  formatYears,
} from '../engine/calc';
import { buildBoardBriefMarkdown, useOptimora } from '../engine/state';
import { RouteHash } from '../components/Layout';
import {
  RevenueBars,
  RouterBanners,
  RouterBars,
  RouterSensitivityChart,
  ScorecardBlock,
  SliderControl,
  StageCapitalBar,
  StatusBadge,
} from '../components/UiPrimitives';

interface ModelPageProps {
  onNavigate: (route: RouteHash) => void;
}

export const ModelPage: React.FC<ModelPageProps> = ({ onNavigate }) => {
  const {
    state,
    results,
    setHeadroomField,
    setRouterField,
    setHurdleField,
    setProjectUtilization,
    setStreamField,
    applyPreset,
    resetState,
    activeRevTab,
    setActiveRevTab,
  } = useOptimora();

  const { headroom: hr, router: rt, stageGates: sg, revenueStreams: rs } = results;
  const activeStream = rs.items[activeRevTab] || rs.items.ads;

  const gaugePct = Math.min(100, Math.max(0, (hr.headroomPct / 18) * 100));
  const targetStart = (5 / 18) * 100;
  const targetWidth = ((8 - 5) / 18) * 100;

  const presets: Array<{ id: ConcretePresetKey; label: string }> = [
    { id: 'low', label: 'Low' },
    { id: 'base', label: 'Base' },
    { id: 'high', label: 'High' },
  ];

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
    <section className="py-16 lg:py-24">
      <div className="container-opt">
        <div className="mb-8 max-w-[68ch]">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Interactive financial model
          </span>
          <h1
            tabIndex={-1}
            className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight text-[var(--text)] mb-4 focus:outline-none text-balance"
          >
            Test the levers in real time.
          </h1>
          <p className="text-lg text-[var(--text-muted)] m-0">
            All defaults are illustrative except the $135{THIN_SPACE}B–$145{THIN_SPACE}B capex range and 5–8% headroom
            target.
          </p>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-4 px-5 py-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] mb-8">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Demand presets">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-2">
              Demand preset
            </span>
            {presets.map((p) => {
              const active = state.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                      : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#/export"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/export');
              }}
              className="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-semibold no-underline hover:bg-[var(--surface-2)] whitespace-nowrap"
            >
              Board &amp; capital export
            </a>
            <button
              type="button"
              onClick={resetState}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[var(--border)] bg-transparent text-[var(--text)] text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              Reset to defaults
            </button>
          </div>
        </div>

        {/* Module 1 & Module 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          <article className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Module 1 · Illustrative
                </div>
                <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">Cash headroom</h2>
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
              id="mod-hr-capex"
              label="Capex base ($B)"
              min={135}
              max={145}
              step={1}
              value={state.headroom.capexBase}
              display={formatBillions(hr.capexBase, 0)}
              onChange={(v) => setHeadroomField('capexBase', v)}
            />
            <SliderControl
              id="mod-hr-util"
              label="Utilization gain (% of base)"
              min={0}
              max={10}
              step={0.5}
              value={state.headroom.utilization}
              display={formatPct(hr.utilization, 1)}
              onChange={(v) => setHeadroomField('utilization', v)}
            />
            <SliderControl
              id="mod-hr-route"
              label="Model routing gain (% of base)"
              min={0}
              max={4}
              step={0.5}
              value={state.headroom.routing}
              display={formatPct(hr.routing, 1)}
              onChange={(v) => setHeadroomField('routing', v)}
            />
            <SliderControl
              id="mod-hr-timing"
              label="Build timing & vendor flexibility (% of base)"
              min={0}
              max={4}
              step={0.5}
              value={state.headroom.timing}
              display={formatPct(hr.timing, 1)}
              onChange={(v) => setHeadroomField('timing', v)}
            />

            <div className="mt-5">
              <div className="relative h-3.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)]">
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
          </article>

          <article className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  Module 2 · Illustrative
                </div>
                <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">Workload router</h2>
              </div>
              <div className="text-right" aria-live="polite">
                <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)] num leading-none">
                  {formatDollars(rt.savingPer1k)}
                </div>
                <div className="text-sm text-[var(--text-muted)] num mt-1">
                  Saved per 1k tasks ({formatPct(rt.savingPct, 0)})
                </div>
              </div>
            </div>

            <SliderControl
              id="mod-rt-share"
              label="Share routed to small model (%)"
              min={0}
              max={100}
              step={1}
              value={state.router.sharePct}
              display={formatPct(rt.sharePct, 0)}
              onChange={(v) => setRouterField('sharePct', v)}
            />
            <SliderControl
              id="mod-rt-pass"
              label="Small-model quality pass rate (%)"
              min={10}
              max={100}
              step={1}
              value={state.router.passRatePct}
              display={formatPct(rt.passRatePct, 0)}
              onChange={(v) => setRouterField('passRatePct', v)}
            />
            <SliderControl
              id="mod-rt-large"
              label="Large-model cost per task ($)"
              min={0.001}
              max={0.1}
              step={0.001}
              value={state.router.costLarge}
              display={formatDollars(rt.costLarge, 3)}
              onChange={(v) => setRouterField('costLarge', v)}
            />
            <SliderControl
              id="mod-rt-small"
              label="Small-model cost per task ($)"
              min={0.0002}
              max={0.05}
              step={0.0002}
              value={state.router.costSmall}
              display={formatDollars(rt.costSmall, 4)}
              onChange={(v) => setRouterField('costSmall', v)}
            />

            <div className="mt-5">
              <RouterBars rt={rt} />
            </div>
            <div className="mt-5">
              <RouterSensitivityChart rt={rt} />
            </div>
            <div className="text-sm text-[var(--text-muted)] mt-3">
              Break-even pass rate: <strong className="num text-[var(--text)]">{formatPct(rt.breakEvenPassPct, 0)}</strong>
            </div>
            <RouterBanners rt={rt} />
          </article>
        </div>

        {/* Revenue Model */}
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 mb-6">
          <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Revenue model · Illustrative
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                Three AI monetization streams
              </h2>
            </div>
            <div className="text-right" aria-live="polite">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Combined annual total · Illustrative
              </div>
              <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--accent)] num leading-none">
                {formatBillions(rs.totalB, 1)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="Revenue streams in model">
            {revTabs.map((t) => {
              const active = activeRevTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveRevTab(t.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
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
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                {activeStream.label} · Illustrative
              </div>
              <div className="font-serif-display text-4xl font-semibold text-[var(--accent)] num mb-4">
                {formatBillions(activeStream.revenueB, 1)}
              </div>
              <SliderControl
                id="mod-rs-adopt"
                label="Adoption rate (%)"
                min={0}
                max={100}
                step={1}
                value={activeStream.adoptionPct}
                display={formatPct(activeStream.adoptionPct, 0)}
                onChange={(v) => setStreamField(activeRevTab, 'adoptionPct', v)}
              />
              <SliderControl
                id="mod-rs-price"
                label="Annual price per unit ($)"
                min={10}
                max={500}
                step={5}
                value={activeStream.pricePerUnit}
                display={formatDollars(activeStream.pricePerUnit, 0)}
                onChange={(v) => setStreamField(activeRevTab, 'pricePerUnit', v)}
              />
              <SliderControl
                id="mod-rs-vol"
                label={`Addressable volume (${activeStream.unitLabel})`}
                min={10}
                max={1200}
                step={10}
                value={activeStream.volumeM}
                display={`${activeStream.volumeM}M`}
                onChange={(v) => setStreamField(activeRevTab, 'volumeM', v)}
              />
            </div>
            <div className="lg:col-span-6" aria-live="polite">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Stream comparison · Illustrative
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-4">
                Annual revenue by stream
              </h3>
              <RevenueBars revStreams={rs} />
            </div>
          </div>
        </article>

        {/* Module 3: Stage-gated capital */}
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 mb-8">
          <div className="mb-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
              Module 3 · Illustrative
            </div>
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
              Stage-gated capital ($140{THIN_SPACE}B)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
            <SliderControl
              id="mod-sg-util"
              label="Minimum utilization hurdle (%)"
              min={50}
              max={90}
              step={1}
              value={state.stageGates.utilHurdle}
              display={formatPct(sg.utilHurdle, 0)}
              onChange={(v) => setHurdleField('utilHurdle', v)}
            />
            <SliderControl
              id="mod-sg-payback"
              label="Maximum payback hurdle (years)"
              min={2}
              max={8}
              step={0.5}
              value={state.stageGates.paybackHurdle}
              display={formatYears(sg.paybackHurdle)}
              onChange={(v) => setHurdleField('paybackHurdle', v)}
            />
          </div>

          <div className="mb-6">
            <StageCapitalBar sg={sg} />
          </div>

          <div className="w-full overflow-x-auto border border-[var(--border)] rounded-xl bg-[var(--surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Project
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Capital
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Forecast utilization
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Payback
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {sg.projects.map((proj) => (
                  <tr key={proj.id} className="border-b border-[var(--border)] last:border-b-0">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text)]">{proj.name}</td>
                    <td className="px-4 py-3.5 num text-[var(--text)]">{formatBillions(proj.capital, 0)}</td>
                    <td className="px-4 py-3.5 min-w-[210px]">
                      <div className="flex justify-between items-center mb-1">
                        <label htmlFor={`proj-util-${proj.id}`} className="sr-only">
                          {proj.name} utilization
                        </label>
                        <output htmlFor={`proj-util-${proj.id}`} className="text-xs font-semibold num text-[var(--text)]">
                          {formatPct(proj.utilization, 0)}
                        </output>
                      </div>
                      <input
                        id={`proj-util-${proj.id}`}
                        type="range"
                        min={30}
                        max={100}
                        step={1}
                        value={proj.utilization}
                        aria-valuetext={formatPct(proj.utilization, 0)}
                        onChange={(e) => setProjectUtilization(proj.id, Number(e.target.value))}
                        className="opt-range"
                      />
                    </td>
                    <td className="px-4 py-3.5 num text-[var(--text)]">{formatYears(proj.payback)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={proj.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* Module 4 */}
        <div>
          <div className="mb-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
              Module 4 · Illustrative
            </div>
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">Board scorecard</h2>
          </div>
          <ScorecardBlock results={results} showDownloadBtn onDownloadSummary={handleDownloadSummary} />
        </div>
      </div>
    </section>
  );
};
