import React, { useState } from 'react';
import {
  THIN_SPACE,
  formatBillions,
  formatDollars,
  formatPct,
  formatYears,
  recommendedActionForStatus,
} from '../engine/calc';
import { DISCLAIMER_TEXT, buildBoardBriefMarkdown, buildCsvExport, useOptimora } from '../engine/state';
import { RouteHash } from '../components/Layout';
import { ScorecardBlock, StageCapitalBar, StatusBadge } from '../components/UiPrimitives';

interface ExportPageProps {
  onNavigate: (route: RouteHash) => void;
}

type SlideTab = '1' | '2' | '3' | '4' | 'all';

export const ExportPage: React.FC<ExportPageProps> = ({ onNavigate }) => {
  const { results, buildShareUrl } = useOptimora();
  const [activeSlide, setActiveSlide] = useState<SlideTab>('1');
  const [copyStatus, setCopyStatus] = useState<string>('');

  const { headroom: hr, router: rt, stageGates: sg, revenueStreams: rs } = results;
  const total = sg.totalCapital || 1;

  const handleCopy = async (mode: 'brief' | 'csv' | 'link') => {
    const text =
      mode === 'csv'
        ? buildCsvExport(results)
        : mode === 'link'
          ? buildShareUrl()
          : buildBoardBriefMarkdown(results);
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(
        mode === 'csv'
          ? 'Copied capital allocation CSV to clipboard.'
          : mode === 'link'
            ? 'Copied shareable scenario link to clipboard.'
            : 'Copied board brief Markdown to clipboard.',
      );
    } catch {
      setCopyStatus('Clipboard unavailable in this browser context. Use Download instead.');
    }
  };

  const handleDownload = (mode: 'brief' | 'csv') => {
    const content = mode === 'csv' ? buildCsvExport(results) : buildBoardBriefMarkdown(results);
    const filename = mode === 'csv' ? 'meta-optimora-capital-schedule.csv' : 'meta-optimora-board-brief.md';
    const mime = mode === 'csv' ? 'text/csv;charset=utf-8' : 'text/markdown;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCopyStatus(`Downloaded ${filename}.`);
  };

  const showAll = activeSlide === 'all';

  return (
    <section className="py-16 lg:py-24">
      <div className="container-opt">
        <div className="flex flex-wrap justify-between items-end gap-6 mb-4 no-print">
          <div className="max-w-[65ch]">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Board &amp; capital export · Illustrative
            </span>
            <h1
              tabIndex={-1}
              className="font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight leading-tight text-[var(--text)] mb-3 focus:outline-none text-balance"
            >
              Capital allocation &amp; board deck.
            </h1>
            <p className="text-lg text-[var(--text-muted)] m-0">
              Live executive summary and four-slide board presentation built from your current model settings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCopy('link')}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer whitespace-nowrap"
            >
              Copy shareable link
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              Print 1-page PDF
            </button>
            <button
              type="button"
              onClick={() => handleCopy('brief')}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              Copy brief (Markdown)
            </button>
            <button
              type="button"
              onClick={() => handleDownload('csv')}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-semibold hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              Download CSV
            </button>
            <a
              href="#/model"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/model');
              }}
              className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-lg border border-[var(--border)] bg-transparent text-[var(--text)] text-xs font-semibold no-underline hover:bg-[var(--surface-2)] whitespace-nowrap"
            >
              Edit model inputs
            </a>
          </div>
        </div>

        <p className="text-sm font-medium text-[var(--positive)] min-h-[24px] mb-4" aria-live="polite">
          {copyStatus}
        </p>

        {/* Schedule 01 */}
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 mb-10">
          <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Schedule 01 · Illustrative
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                Capital allocation by stage gate
              </h2>
            </div>
            <div className="text-sm text-[var(--text-muted)] num">
              Hurdles: &ge;{sg.utilHurdle}% utilization · &le;{sg.paybackHurdle.toFixed(1)} yrs payback
            </div>
          </div>

          <div className="mb-6">
            <StageCapitalBar sg={sg} />
          </div>

          <div className="w-full overflow-x-auto border border-[var(--border)] rounded-xl bg-[var(--surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Project</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Capital</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Share</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Utilization</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Payback</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Governance action
                  </th>
                </tr>
              </thead>
              <tbody>
                {sg.projects.map((p) => {
                  const share = (p.capital / total) * 100;
                  return (
                    <tr key={p.id} className="border-b border-[var(--border)] last:border-b-0">
                      <td className="px-4 py-3.5 font-semibold text-[var(--text)]">{p.name}</td>
                      <td className="px-4 py-3.5 num text-[var(--text)]">{formatBillions(p.capital, 0)}</td>
                      <td className="px-4 py-3.5 num text-[var(--text)]">{formatPct(share, 1)}</td>
                      <td className="px-4 py-3.5 num text-[var(--text)]">
                        {formatPct(p.utilization, 0)} <span className="text-[var(--text-muted)]">(&ge;{sg.utilHurdle}%)</span>
                      </td>
                      <td className="px-4 py-3.5 num text-[var(--text)]">
                        {formatYears(p.payback)}{' '}
                        <span className="text-[var(--text-muted)]">(&le;{sg.paybackHurdle.toFixed(1)})</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">{recommendedActionForStatus(p.status)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>

        {/* Presentation Deck */}
        <div>
          <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Presentation deck · Illustrative
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] m-0">
                Board presentation preview (4 slides)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Board presentation slides">
              {(['1', '2', '3', '4', 'all'] as SlideTab[]).map((tab) => {
                const active = activeSlide === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveSlide(tab)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                        : tab === 'all'
                          ? 'bg-transparent text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]'
                          : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {tab === 'all' ? 'All slides' : `Slide ${tab}`}
                  </button>
                );
              })}
            </div>
          </div>

          {(showAll || activeSlide === '1') && (
            <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 mb-5 flex flex-col justify-between gap-6 min-h-[380px]">
              <div className="flex justify-between items-center pb-4 border-b border-[var(--border)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Slide 01 / 04 · Executive Thesis
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)]">Meta Optimora</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7">
                  <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--text)] mb-3">
                    Scale AI without scaling the risk.
                  </h3>
                  <p className="text-lg text-[var(--text-muted)] mb-3">
                    How can Meta scale its AI infrastructure without sacrificing profitability and financial stability?
                  </p>
                  <p className="text-[var(--text-muted)] m-0">
                    Meta is deploying ~${135}
                    {THIN_SPACE}B in AI infrastructure. Optimora links GPU utilization, workload routing, and
                    stage-gated capital directly to free cash flow.
                  </p>
                </div>
                <div className="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Target cash headroom · Illustrative
                  </div>
                  <div className="font-serif-display text-4xl font-semibold text-[var(--accent)] num mb-1">
                    {formatBillions(hr.headroomUSD, 1)}
                  </div>
                  <div className="text-sm text-[var(--text-muted)] num">
                    {formatPct(hr.headroomPct, 1)} · {hr.band}
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
                <span>Source brief: ~$135B investment &amp; 5–8% headroom target</span>
                <span>1</span>
              </div>
            </article>
          )}

          {(showAll || activeSlide === '2') && (
            <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 mb-5 flex flex-col justify-between gap-6 min-h-[380px]">
              <div className="flex justify-between items-center pb-4 border-b border-[var(--border)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Slide 02 / 04 · Operating Model
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)]">Prove → Scale → Optimize</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">1. Reduce cost</h3>
                  <p className="text-sm text-[var(--text-muted)] m-0">
                    Raise cluster utilization, route routine inference to smaller models, and time builds to demand.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">2. Increase revenue</h3>
                  <p className="text-sm text-[var(--text-muted)] m-0">
                    Monetize AI earlier via smarter ads, WhatsApp business assistants, and premium AI services.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">3. Protect cash flow</h3>
                  <p className="text-sm text-[var(--text-muted)] m-0">
                    Gate every capital tranche on utilization and payback hurdles before releasing funds.
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
                <span>Every computing resource creates measurable business value.</span>
                <span>2</span>
              </div>
            </article>
          )}

          {(showAll || activeSlide === '3') && (
            <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 mb-5 flex flex-col justify-between gap-6 min-h-[380px]">
              <div className="flex justify-between items-center pb-4 border-b border-[var(--border)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Slide 03 / 04 · Efficiency &amp; Capital Mix
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)]">Illustrative</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Workload router
                  </div>
                  <div className="font-serif-display text-3xl font-semibold text-[var(--text)] num mb-1">
                    {rt.falseEconomy ? 'False economy' : `${formatPct(rt.savingPct, 0)} lower cost`}
                  </div>
                  <div className="text-sm text-[var(--text-muted)] num">
                    {formatDollars(rt.baselinePer1k)} → {formatDollars(rt.routedPer1k)} per 1k tasks
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    3-Stream AI Revenue
                  </div>
                  <div className="font-serif-display text-3xl font-semibold text-[var(--accent)] num mb-1">
                    {formatBillions(rs.totalB, 1)}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Combined annual illustrative total</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Capital released now
                  </div>
                  <div className="font-serif-display text-3xl font-semibold text-[var(--text)] num mb-1">
                    {formatBillions(sg.capitalReleasedNow, 0)}
                  </div>
                  <div className="text-sm text-[var(--text-muted)] num">
                    Deferred/Paused: {formatBillions(sg.capitalDeferred, 0)}
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
                <span>All figures other than the stated $135B investment are illustrative.</span>
                <span>3</span>
              </div>
            </article>
          )}

          {(showAll || activeSlide === '4') && (
            <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 mb-5 flex flex-col justify-between gap-6 min-h-[380px]">
              <div className="flex justify-between items-center pb-4 border-b border-[var(--border)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Slide 04 / 04 · Board Scorecard &amp; Decision
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)]">Illustrative</span>
              </div>
              <div>
                <ScorecardBlock results={results} />
                <p className="text-sm text-[var(--text-muted)] mt-5 mb-0">{DISCLAIMER_TEXT}</p>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
                <span>Meta Optimora Concept Prototype · 2026</span>
                <span>4</span>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
};
