import React, { useState } from 'react';
import { Sparkles, Link2, Printer, FileSpreadsheet, Undo2, Redo2, RotateCcw } from 'lucide-react';
import {
  OptimoraResults,
  PresetKey,
  computeAll,
  formatBillions,
  formatPct,
  formatYears,
  recommendedActionForStatus,
} from '../engine/calc';
import { DISCLAIMER_TEXT, PRESETS, useOptimora } from '../engine/state';

type ScenarioChoice = 'low' | 'base' | 'high' | 'current';

interface DeltaMetric {
  label: string;
  valA: string;
  valB: string;
  deltaLabel: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export const CompareAndDecide: React.FC = () => {
  const {
    state,
    results,
    canUndo,
    canRedo,
    undo,
    redo,
    resetState,
    runBestOptimization,
    activeRecommendation,
    clearRecommendation,
    buildShareUrl,
  } = useOptimora();

  const [scenarioA, setScenarioA] = useState<ScenarioChoice>('low');
  const [scenarioB, setScenarioB] = useState<ScenarioChoice>('current');
  const [feedback, setFeedback] = useState<string>('');

  const getResultsFor = (choice: ScenarioChoice): OptimoraResults => {
    if (choice === 'current') return results;
    return computeAll(PRESETS[choice]);
  };

  const labelFor = (choice: ScenarioChoice, preset: PresetKey) => {
    if (choice === 'current') return `Current (${preset === 'custom' ? 'Custom' : preset.toUpperCase()})`;
    if (choice === 'low') return 'Low demand';
    if (choice === 'base') return 'Base demand';
    return 'High demand';
  };

  const resA = getResultsFor(scenarioA);
  const resB = getResultsFor(scenarioB);

  const formatDeltaB = (diff: number, higherIsBetter = true): { text: string; tone: DeltaMetric['tone'] } => {
    if (Math.abs(diff) < 0.05) return { text: 'No change', tone: 'neutral' };
    const sign = diff > 0 ? '+' : '-';
    const text = `${sign}$${Math.abs(diff).toFixed(1)} B`;
    const isGood = higherIsBetter ? diff > 0 : diff < 0;
    return { text, tone: isGood ? 'positive' : 'negative' };
  };

  const formatDeltaPct = (diff: number, higherIsBetter = true): { text: string; tone: DeltaMetric['tone'] } => {
    if (Math.abs(diff) < 0.4) return { text: 'No change', tone: 'neutral' };
    const sign = diff > 0 ? '+' : '-';
    const text = `${sign}${Math.abs(diff).toFixed(1)} pts`;
    const isGood = higherIsBetter ? diff > 0 : diff < 0;
    return { text, tone: isGood ? 'positive' : 'negative' };
  };

  const formatDeltaYrs = (diff: number): { text: string; tone: DeltaMetric['tone'] } => {
    if (Math.abs(diff) < 0.05) return { text: 'No change', tone: 'neutral' };
    const sign = diff > 0 ? '+' : '-';
    const text = `${sign}${Math.abs(diff).toFixed(1)} yrs`;
    // Shorter payback is better
    return { text, tone: diff < 0 ? 'positive' : 'negative' };
  };

  const hrDiff = formatDeltaB(resB.headroom.headroomUSD - resA.headroom.headroomUSD, true);
  const rtSavingDiff = formatDeltaPct(
    (resB.router.falseEconomy ? -10 : resB.router.savingPct) -
      (resA.router.falseEconomy ? -10 : resA.router.savingPct),
    true,
  );
  const scaleDiff = formatDeltaB(resB.stageGates.capitalReleasedNow - resA.stageGates.capitalReleasedNow, true);
  const fcfDiff = formatDeltaB(resB.cashBridge.netFcfB - resA.cashBridge.netFcfB, true);
  const revDiff = formatDeltaB(resB.revenueStreams.totalB - resA.revenueStreams.totalB, true);
  const paybackDiff = formatDeltaYrs(resB.roiPayback.paybackYears - resA.roiPayback.paybackYears);

  const deltaMetrics: DeltaMetric[] = [
    {
      label: 'Cash headroom (Illustrative)',
      valA: `${formatBillions(resA.headroom.headroomUSD, 1)} (${formatPct(resA.headroom.headroomPct, 1)})`,
      valB: `${formatBillions(resB.headroom.headroomUSD, 1)} (${formatPct(resB.headroom.headroomPct, 1)})`,
      deltaLabel: hrDiff.text,
      tone: hrDiff.tone,
    },
    {
      label: 'Workload routing saving (Illustrative)',
      valA: resA.router.falseEconomy ? 'False economy' : `${formatPct(resA.router.savingPct, 0)} saved`,
      valB: resB.router.falseEconomy ? 'False economy' : `${formatPct(resB.router.savingPct, 0)} saved`,
      deltaLabel: rtSavingDiff.text,
      tone: rtSavingDiff.tone,
    },
    {
      label: 'Capital cleared for Scale (Illustrative)',
      valA: formatBillions(resA.stageGates.capitalReleasedNow, 0),
      valB: formatBillions(resB.stageGates.capitalReleasedNow, 0),
      deltaLabel: scaleDiff.text,
      tone: scaleDiff.tone,
    },
    {
      label: 'Projected Net Free Cash Flow (Illustrative)',
      valA: formatBillions(resA.cashBridge.netFcfB, 1),
      valB: formatBillions(resB.cashBridge.netFcfB, 1),
      deltaLabel: fcfDiff.text,
      tone: fcfDiff.tone,
    },
    {
      label: '3-Stream AI Revenue (Illustrative)',
      valA: formatBillions(resA.revenueStreams.totalB, 1),
      valB: formatBillions(resB.revenueStreams.totalB, 1),
      deltaLabel: revDiff.text,
      tone: revDiff.tone,
    },
    {
      label: 'ROI payback period (Estimate)',
      valA: formatYears(resA.roiPayback.paybackYears),
      valB: formatYears(resB.roiPayback.paybackYears),
      deltaLabel: paybackDiff.text,
      tone: paybackDiff.tone,
    },
    {
      label: 'Board verdict (Illustrative)',
      valA: resA.scorecard.verdictLabel,
      valB: resB.scorecard.verdictLabel,
      deltaLabel:
        resB.scorecard.passCount === resA.scorecard.passCount
          ? 'Same tier'
          : resB.scorecard.passCount > resA.scorecard.passCount
            ? `+${resB.scorecard.passCount - resA.scorecard.passCount} check`
            : `${resB.scorecard.passCount - resA.scorecard.passCount} check`,
      tone:
        resB.scorecard.passCount === resA.scorecard.passCount
          ? 'neutral'
          : resB.scorecard.passCount > resA.scorecard.passCount
            ? 'positive'
            : 'negative',
    },
  ];

  const handleCopyLink = async () => {
    const shareUrl = buildShareUrl();
    try {
      window.history.replaceState(null, '', shareUrl);
    } catch {
      // ignore if restricted
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback('Shareable link copied to clipboard with your current slider inputs.');
    } catch {
      setFeedback(`Share link updated in address bar: ${shareUrl}`);
    }
  };

  const handleDownloadCsv = () => {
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
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meta-optimora-scenario.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback('Downloaded meta-optimora-scenario.csv.');
  };

  const handlePrintPdf = () => {
    setFeedback('Opening print dialog for 1-page PDF summary.');
    window.print();
  };

  return (
    <section id="compare-decide" className="py-16 lg:py-20 border-t border-[var(--border)] bg-[var(--surface-2)]">
      <div className="container-opt">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
          <div className="max-w-[65ch]">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Compare &amp; decide · Illustrative
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text)] mb-2">
              Compare two scenarios &amp; export
            </h2>
            <p className="text-[var(--text-muted)] m-0">
              Inspect gains and risks side by side, ask for the highest-leverage next move, or share your model.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={runBestOptimization}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>What should I change?</span>
            </button>
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Redo</span>
            </button>
            <button
              type="button"
              onClick={resetState}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {activeRecommendation && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-4 flex flex-wrap items-center justify-between gap-3 no-print"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-0.5">
                Suggested highest-impact move applied
              </div>
              <strong className="text-sm font-semibold text-[var(--text)] block">
                {activeRecommendation.headline}
              </strong>
              <span className="text-xs text-[var(--text-muted)]">{activeRecommendation.impactText}</span>
            </div>
            <div className="flex items-center gap-2">
              {canUndo && (
                <button
                  type="button"
                  onClick={() => {
                    undo();
                    clearRecommendation();
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] cursor-pointer"
                >
                  Revert move
                </button>
              )}
              <button
                type="button"
                onClick={clearRecommendation}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Split Scenario Selector + Table */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <label htmlFor="cmp-select-a" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                  Scenario A (Baseline)
                </label>
                <select
                  id="cmp-select-a"
                  value={scenarioA}
                  onChange={(e) => setScenarioA(e.target.value as ScenarioChoice)}
                  className="min-h-[44px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--text)]"
                >
                  <option value="low">Low demand</option>
                  <option value="base">Base demand</option>
                  <option value="high">High demand</option>
                  <option value="current">Current ({state.preset})</option>
                </select>
              </div>
              <div className="text-right">
                <div className="text-xs text-[var(--text-muted)]">Verdict</div>
                <div className="font-serif-display text-lg font-semibold text-[var(--text)]">
                  {resA.scorecard.verdictLabel}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <label htmlFor="cmp-select-b" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                  Scenario B (Target)
                </label>
                <select
                  id="cmp-select-b"
                  value={scenarioB}
                  onChange={(e) => setScenarioB(e.target.value as ScenarioChoice)}
                  className="min-h-[44px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--text)]"
                >
                  <option value="current">Current ({state.preset})</option>
                  <option value="low">Low demand</option>
                  <option value="base">Base demand</option>
                  <option value="high">High demand</option>
                </select>
              </div>
              <div className="text-right">
                <div className="text-xs text-[var(--text-muted)]">Verdict</div>
                <div className="font-serif-display text-lg font-semibold text-[var(--accent)]">
                  {resB.scorecard.verdictLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="w-full overflow-x-auto border border-[var(--border)] rounded-xl">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Metric
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {labelFor(scenarioA, state.preset)}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {labelFor(scenarioB, state.preset)}
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] text-right">
                    Difference (B vs A)
                  </th>
                </tr>
              </thead>
              <tbody>
                {deltaMetrics.map((m) => {
                  const deltaClass =
                    m.tone === 'positive'
                      ? 'text-[var(--positive)] bg-[var(--positive-soft)] border-[var(--positive)]'
                      : m.tone === 'negative'
                        ? 'text-[var(--negative)] bg-[var(--negative-soft)] border-[var(--negative)]'
                        : 'text-[var(--text-muted)] bg-[var(--surface-2)] border-[var(--border)]';

                  return (
                    <tr key={m.label} className="border-b border-[var(--border)] last:border-b-0">
                      <td className="px-4 py-3 font-medium text-[var(--text)]">{m.label}</td>
                      <td className="px-4 py-3 num text-[var(--text-muted)]">{m.valA}</td>
                      <td className="px-4 py-3 num font-semibold text-[var(--text)]">{m.valB}</td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded border text-xs font-semibold num whitespace-nowrap ${deltaClass}`}
                        >
                          {m.deltaLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Share & Export Bar */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <strong className="text-sm font-semibold text-[var(--text)] block">Share or export this model</strong>
            <span className="text-xs text-[var(--text-muted)]">
              Links preserve every slider and project gate position in the URL.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Copy shareable link</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download 1-page PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        {feedback && (
          <p className="text-sm font-medium text-[var(--positive)] mt-3 mb-0 no-print" aria-live="polite">
            {feedback}
          </p>
        )}

        {/* Print-only 1-page executive summary sheet */}
        <div className="hidden print-only-sheet mt-6 p-6 border border-[#DCDCD4] bg-white text-[#14181F]">
          <h1 className="font-serif-display text-2xl font-semibold m-0 mb-1">
            Meta Optimora — One-Page Executive Brief
          </h1>
          <p className="text-xs text-[#5B6472] mb-4">
            Scenario: {state.preset.toUpperCase()} · Verdict: {results.scorecard.verdict} — {results.scorecard.verdictReason}
          </p>
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="border border-[#DCDCD4] p-2.5">
              <div className="text-[10px] uppercase text-[#5B6472]">Cash Headroom (Illustrative)</div>
              <div className="text-lg font-bold">{formatBillions(results.headroom.headroomUSD, 1)}</div>
            </div>
            <div className="border border-[#DCDCD4] p-2.5">
              <div className="text-[10px] uppercase text-[#5B6472]">Routing Saving (Illustrative)</div>
              <div className="text-lg font-bold">
                {results.router.falseEconomy ? 'False economy' : `${formatPct(results.router.savingPct, 0)}`}
              </div>
            </div>
            <div className="border border-[#DCDCD4] p-2.5">
              <div className="text-[10px] uppercase text-[#5B6472]">Scale Capex (Illustrative)</div>
              <div className="text-lg font-bold">{formatBillions(results.stageGates.capitalReleasedNow, 0)}</div>
            </div>
            <div className="border border-[#DCDCD4] p-2.5">
              <div className="text-[10px] uppercase text-[#5B6472]">Projected Net FCF (Illustrative)</div>
              <div className="text-lg font-bold">{formatBillions(results.cashBridge.netFcfB, 1)}</div>
            </div>
          </div>
          <table className="w-full border-collapse text-xs mb-4">
            <thead>
              <tr className="border-b border-[#DCDCD4] bg-[#F1F1EC]">
                <th className="p-2 text-left">Project</th>
                <th className="p-2 text-left">Capital</th>
                <th className="p-2 text-left">Utilization</th>
                <th className="p-2 text-left">Payback</th>
                <th className="p-2 text-left">Gate Status</th>
                <th className="p-2 text-left">Governance Action</th>
              </tr>
            </thead>
            <tbody>
              {results.stageGates.projects.map((p) => (
                <tr key={p.id} className="border-b border-[#DCDCD4]">
                  <td className="p-2 font-semibold">{p.name}</td>
                  <td className="p-2">{formatBillions(p.capital, 0)}</td>
                  <td className="p-2">{formatPct(p.utilization, 0)}</td>
                  <td className="p-2">{formatYears(p.payback)}</td>
                  <td className="p-2 font-semibold">{p.status}</td>
                  <td className="p-2">{recommendedActionForStatus(p.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[10px] text-[#5B6472] m-0">
            {DISCLAIMER_TEXT} All figures other than the ~$135B investment range are illustrative.
          </p>
        </div>
      </div>
    </section>
  );
};
