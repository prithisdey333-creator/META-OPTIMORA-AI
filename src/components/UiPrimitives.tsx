import React, { useState } from 'react';
import { CheckCircle2, PauseCircle, SlidersHorizontal, Columns3, ArrowRightLeft } from 'lucide-react';
import {
  CashBridgeResult,
  OptimoraResults,
  ProjectStatus,
  RevenueStreamsResult,
  RoiPaybackResult,
  RouterResult,
  StageGatesResult,
  formatBillions,
  formatDollars,
  formatPct,
} from '../engine/calc';
import { useOptimora } from '../engine/state';
import { FigureInfo } from './InfoAndModals';

export const StatusIcon: React.FC<{ status: ProjectStatus }> = ({ status }) => {
  if (status === 'Scale') return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  if (status === 'Optimize') return <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  if (status === 'Partner/Lease') return <Columns3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  return <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
};

export const StatusBadge: React.FC<{ status: ProjectStatus }> = ({ status }) => {
  const toneStyles: Record<ProjectStatus, string> = {
    Scale: 'bg-[var(--positive-soft)] text-[var(--positive)] border-[var(--positive)]',
    Optimize: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]',
    'Partner/Lease': 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]',
    Pause: 'bg-[var(--negative-soft)] text-[var(--negative)] border-[var(--negative)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${toneStyles[status]}`}
    >
      <StatusIcon status={status} />
      <span>{status}</span>
    </span>
  );
};

interface SliderControlProps {
  id: string;
  label: string;
  simpleLabel?: string;
  unitHint?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
  highlighted?: boolean;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  simpleLabel,
  unitHint,
  min,
  max,
  step,
  value,
  display,
  onChange,
  highlighted = false,
}) => {
  const { viewMode } = useOptimora();
  const activeLabel = viewMode === 'simple' && simpleLabel ? simpleLabel : label;

  return (
    <div
      className={`mb-4 last:mb-0 rounded-lg transition-all duration-200 ${
        highlighted ? 'p-2.5 -mx-2.5 bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]' : ''
      }`}
    >
      <div className="flex justify-between items-baseline gap-2 mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-[var(--text)]">
          <span>{activeLabel}</span>
          {viewMode === 'analyst' && unitHint && (
            <span className="ml-1.5 text-xs text-[var(--text-muted)] font-mono-data">({unitHint})</span>
          )}
        </label>
        <output htmlFor={id} className="text-sm font-semibold text-[var(--text)] num whitespace-nowrap">
          {display}
        </output>
      </div>
      <div className="flex items-center min-h-[44px]">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={display}
          onChange={(e) => onChange(Number(e.target.value))}
          className="opt-range"
        />
      </div>
    </div>
  );
};

export const SkeletonModelCard: React.FC = () => (
  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 animate-pulse" aria-hidden="true">
    <div className="h-3 w-28 rounded bg-[var(--surface-2)] mb-3" />
    <div className="h-6 w-48 rounded bg-[var(--surface-2)] mb-6" />
    <div className="space-y-4">
      <div className="h-8 w-full rounded bg-[var(--surface-2)]" />
      <div className="h-8 w-full rounded bg-[var(--surface-2)]" />
      <div className="h-24 w-full rounded bg-[var(--surface-2)]" />
    </div>
  </div>
);

export const HeroDiagramSvg: React.FC = () => (
  <figure className="m-0">
    <svg
      viewBox="0 0 460 230"
      className="w-full h-auto block"
      role="img"
      aria-label="Diagram showing $135 billion AI infrastructure spend splitting into Compute, Facilities, and Network bands"
    >
      <rect
        x="10"
        y="75"
        width="110"
        height="80"
        rx="10"
        fill="var(--surface-2)"
        stroke="var(--border)"
        strokeWidth="1.5"
      />
      <text
        x="65"
        y="109"
        textAnchor="middle"
        fontFamily="var(--font-serif)"
        fontSize="22"
        fontWeight="600"
        fill="var(--text)"
      >
        $135B
      </text>
      <text
        x="65"
        y="131"
        textAnchor="middle"
        fontFamily="var(--font-sans)"
        fontSize="11"
        fontWeight="600"
        fill="var(--text-muted)"
      >
        AI CAPEX
      </text>
      <path className="hero-flow-line" d="M120 100 C165 100, 175 42, 225 42" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      <path className="hero-flow-line" d="M120 115 C165 115, 175 115, 225 115" fill="none" stroke="var(--positive)" strokeWidth="2.5" />
      <path className="hero-flow-line" d="M120 130 C165 130, 175 188, 225 188" fill="none" stroke="var(--warning)" strokeWidth="2.5" />
      <rect x="225" y="18" width="225" height="48" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" />
      <text x="242" y="40" fontFamily="var(--font-sans)" fontSize="13" fontWeight="600" fill="var(--text)">
        Compute
      </text>
      <text x="242" y="56" fontFamily="var(--font-sans)" fontSize="11" fill="var(--text-muted)">
        GPUs, custom silicon, training
      </text>
      <rect x="225" y="91" width="225" height="48" rx="8" fill="var(--positive-soft)" stroke="var(--positive)" strokeWidth="1.2" />
      <text x="242" y="113" fontFamily="var(--font-sans)" fontSize="13" fontWeight="600" fill="var(--text)">
        Facilities
      </text>
      <text x="242" y="129" fontFamily="var(--font-sans)" fontSize="11" fill="var(--text-muted)">
        Data-centre shells, power, cooling
      </text>
      <rect x="225" y="164" width="225" height="48" rx="8" fill="var(--warning-soft)" stroke="var(--warning)" strokeWidth="1.2" />
      <text x="242" y="186" fontFamily="var(--font-sans)" fontSize="13" fontWeight="600" fill="var(--text)">
        Network
      </text>
      <text x="242" y="202" fontFamily="var(--font-sans)" fontSize="11" fill="var(--text-muted)">
        Interconnects, fabric, edge links
      </text>
    </svg>
    <figcaption className="sr-only">
      Annual AI capital expenditure (~$135B) splits across three infrastructure layers: Compute, Facilities, and Network.
    </figcaption>
  </figure>
);

export const RevenueBars: React.FC<{ revStreams: RevenueStreamsResult }> = ({ revStreams }) => {
  const items = [revStreams.items.ads, revStreams.items.whatsapp, revStreams.items.premium];
  const maxVal = Math.max(items[0].revenueB, items[1].revenueB, items[2].revenueB, 1);

  return (
    <div className="space-y-4">
      {items.map((it) => {
        const w = Math.min(100, (it.revenueB / maxVal) * 100);
        return (
          <div key={it.id}>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-[var(--text)] font-medium">{it.label}</span>
              <strong className="num text-[var(--text)]">{formatBillions(it.revenueB, 1)}</strong>
            </div>
            <div className="flex h-7 w-full rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
              <div
                className="h-full bg-[var(--positive-soft)] border-r border-[var(--border)] transition-all duration-200 flex items-center px-2 text-[11px] font-semibold text-[var(--positive)] num"
                style={{ width: `${w.toFixed(1)}%` }}
              >
                {w > 22 ? formatBillions(it.revenueB, 1) : ''}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const RouterBars: React.FC<{ rt: RouterResult }> = ({ rt }) => {
  const maxCost = Math.max(rt.baselinePer1k, rt.routedPer1k, 0.01);
  const baseWidth = (rt.baselinePer1k / maxCost) * 100;
  const largeW = (rt.largeDirectPer1k / maxCost) * 100;
  const smallW = (rt.smallTierPer1k / maxCost) * 100;
  const escW = (rt.escalationPer1k / maxCost) * 100;

  return (
    <div className="space-y-3">
      <div>
        <div className="flex justify-between text-sm mb-1.5">
          <span>Before (100% large model)</span>
          <strong className="num">{formatDollars(rt.baselinePer1k)} / 1k</strong>
        </div>
        <div className="flex h-7 w-full rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
          <div
            className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--surface-2)] text-[var(--text)] transition-all duration-200"
            style={{ width: `${baseWidth.toFixed(1)}%` }}
          >
            Large model ({formatDollars(rt.baselinePer1k)})
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-sm mb-1.5">
          <span>After (small + escalations)</span>
          <strong className="num">{formatDollars(rt.routedPer1k)} / 1k</strong>
        </div>
        <div className="flex h-7 w-full rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
          <div
            className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--surface-2)] text-[var(--text)] overflow-hidden whitespace-nowrap transition-all duration-200"
            style={{ width: `${largeW.toFixed(1)}%` }}
          >
            {largeW > 14 ? 'Large' : ''}
          </div>
          <div
            className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--positive-soft)] text-[var(--positive)] border-x border-[var(--border)] overflow-hidden whitespace-nowrap transition-all duration-200"
            style={{ width: `${smallW.toFixed(1)}%` }}
          >
            {smallW > 12 ? 'Small' : ''}
          </div>
          <div
            className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--warning-soft)] text-[var(--warning)] overflow-hidden whitespace-nowrap transition-all duration-200"
            style={{ width: `${escW.toFixed(1)}%` }}
          >
            {escW > 12 ? 'Esc.' : ''}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mt-2 text-xs text-[var(--text-muted)] num">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--surface-2)]" />
            Large: {formatDollars(rt.largeDirectPer1k)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--positive-soft)]" />
            Small: {formatDollars(rt.smallTierPer1k)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--warning-soft)]" />
            Escalation: {formatDollars(rt.escalationPer1k)}
          </span>
        </div>
      </div>
    </div>
  );
};

export const RouterSensitivityChart: React.FC<{ rt: RouterResult }> = ({ rt }) => {
  const share = rt.sharePct / 100;
  const maxCost = Math.max(rt.baselinePer1k * 1.4, 1);
  const xPos = (passPct: number) => 40 + ((passPct - 10) / 90) * 410;
  const yPos = (cost: number) => 140 - (Math.min(maxCost, Math.max(0, cost)) / maxCost) * 110;

  const baseY = yPos(rt.baselinePer1k);
  const p10 = 1000 * ((1 - share) * rt.costLarge + share * (rt.costSmall + 0.9 * rt.costLarge));
  const p100 = 1000 * ((1 - share) * rt.costLarge + share * rt.costSmall);
  const curX = xPos(rt.passRatePct);
  const curY = yPos(rt.routedPer1k);
  const beX = xPos(Math.min(100, Math.max(10, rt.breakEvenPassPct)));
  const dotColor = rt.falseEconomy ? 'var(--negative)' : 'var(--positive)';

  return (
    <figure className="m-0">
      <svg
        viewBox="0 0 480 165"
        className="w-full h-auto block"
        role="img"
        aria-label={`Unit economics chart: routed cost is ${formatDollars(rt.routedPer1k)} vs baseline ${formatDollars(rt.baselinePer1k)}. Break-even pass rate is ${Math.round(rt.breakEvenPassPct)}%.`}
      >
        <rect x="40" y="25" width={Math.max(0, beX - 40)} height="115" fill="var(--negative-soft)" opacity="0.6" />
        <line x1="40" y1={baseY} x2="450" y2={baseY} stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x="448" y={baseY - 6} textAnchor="end" fontFamily="var(--font-sans)" fontSize="10" fill="var(--text-muted)">
          Baseline {formatDollars(rt.baselinePer1k)}
        </text>
        <line x1="40" y1={yPos(p10)} x2="450" y2={yPos(p100)} stroke="var(--accent)" strokeWidth="2.5" />
        <circle cx={curX} cy={curY} r="5.5" fill={dotColor} stroke="var(--surface)" strokeWidth="2" />
        <text
          x={Math.min(410, Math.max(60, curX))}
          y={Math.max(38, curY - 10)}
          textAnchor="middle"
          fontFamily="var(--font-sans)"
          fontSize="10"
          fontWeight="600"
          fill={dotColor}
        >
          Now {formatDollars(rt.routedPer1k)}
        </text>
        <text x="40" y="156" fontFamily="var(--font-sans)" fontSize="10" fill="var(--text-muted)">
          10% pass
        </text>
        <text
          x={Math.max(44, beX)}
          y="16"
          textAnchor="start"
          fontFamily="var(--font-sans)"
          fontSize="10"
          fontWeight="600"
          fill="var(--negative)"
        >
          Break-even {Math.round(rt.breakEvenPassPct)}%
        </text>
        <text x="450" y="156" textAnchor="end" fontFamily="var(--font-sans)" fontSize="10" fill="var(--text-muted)">
          100% pass
        </text>
      </svg>
      <figcaption className="sr-only">
        Chart comparing routed inference cost against small-model quality pass rate. Below {Math.round(rt.breakEvenPassPct)}% pass rate enters the false-economy zone.
      </figcaption>
    </figure>
  );
};

export const RouterBanners: React.FC<{ rt: RouterResult }> = ({ rt }) => (
  <div className="space-y-2 mt-3" aria-live="polite">
    {rt.falseEconomy && (
      <div
        role="alert"
        className="flex items-start gap-2.5 p-3 rounded-lg border border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--negative)] text-sm font-medium"
      >
        <StatusIcon status="Pause" />
        <span>False economy: escalations cost more than routing saves. Raise pass rate above {Math.ceil(rt.breakEvenPassPct)}%.</span>
      </div>
    )}
    {rt.qualityWarning && !rt.falseEconomy && (
      <div className="flex items-start gap-2.5 p-3 rounded-lg border border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)] text-sm font-medium">
        <StatusIcon status="Optimize" />
        <span>Quality warning: pass rate is below 80%.</span>
      </div>
    )}
  </div>
);

export const StageCapitalBar: React.FC<{ sg: StageGatesResult }> = ({ sg }) => {
  const total = sg.totalCapital || 1;
  const sW = (sg.totals.Scale / total) * 100;
  const oW = (sg.totals.Optimize / total) * 100;
  const pW = (sg.totals['Partner/Lease'] / total) * 100;
  const xW = (sg.totals.Pause / total) * 100;

  return (
    <div>
      <div className="flex h-8.5 w-full rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
        <div
          className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--positive-soft)] text-[var(--positive)] border-r border-[var(--border)] overflow-hidden whitespace-nowrap transition-all duration-200"
          style={{ width: `${sW.toFixed(1)}%` }}
        >
          {sW > 10 ? `Scale ${formatBillions(sg.totals.Scale, 0)}` : ''}
        </div>
        <div
          className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--warning-soft)] text-[var(--warning)] border-r border-[var(--border)] overflow-hidden whitespace-nowrap transition-all duration-200"
          style={{ width: `${oW.toFixed(1)}%` }}
        >
          {oW > 10 ? `Optimize ${formatBillions(sg.totals.Optimize, 0)}` : ''}
        </div>
        <div
          className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border-r border-[var(--border)] overflow-hidden whitespace-nowrap transition-all duration-200"
          style={{ width: `${pW.toFixed(1)}%` }}
        >
          {pW > 10 ? `Partner ${formatBillions(sg.totals['Partner/Lease'], 0)}` : ''}
        </div>
        <div
          className="h-full flex items-center justify-center text-xs font-semibold bg-[var(--negative-soft)] text-[var(--negative)] overflow-hidden whitespace-nowrap transition-all duration-200"
          style={{ width: `${xW.toFixed(1)}%` }}
        >
          {xW > 10 ? `Pause ${formatBillions(sg.totals.Pause, 0)}` : ''}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-2.5 text-xs text-[var(--text-muted)] num">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--positive-soft)]" />
          Scale: {formatBillions(sg.totals.Scale, 0)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--warning-soft)]" />
          Optimize: {formatBillions(sg.totals.Optimize, 0)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--accent-soft)]" />
          Partner/Lease: {formatBillions(sg.totals['Partner/Lease'], 0)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-[var(--border)] bg-[var(--negative-soft)]" />
          Pause: {formatBillions(sg.totals.Pause, 0)}
        </span>
      </div>
    </div>
  );
};

export const KanbanCapitalBoard: React.FC<{ sg: StageGatesResult }> = ({ sg }) => {
  const { moveProjectToStatus } = useOptimora();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ProjectStatus | null>(null);

  const statuses: ProjectStatus[] = ['Scale', 'Optimize', 'Partner/Lease', 'Pause'];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statuses.map((st) => {
        const cards = sg.projects.filter((p) => p.status === st);
        const isOver = dragOverCol === st;

        return (
          <div
            key={st}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(st);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverCol(null);
              const projId = draggedId || e.dataTransfer.getData('text/plain');
              if (projId) moveProjectToStatus(projId, st);
              setDraggedId(null);
            }}
            className={`rounded-xl border p-4 min-h-[210px] flex flex-col gap-2.5 transition-colors ${
              isOver
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--surface-2)]'
            }`}
          >
            <div className="flex justify-between items-center pb-2.5 border-b border-[var(--border)]">
              <StatusBadge status={st} />
              <span className="text-sm text-[var(--text-muted)] font-semibold num">
                {formatBillions(sg.totals[st], 0)}
              </span>
            </div>

            {cards.length > 0 ? (
              cards.map((c) => (
                <div
                  key={c.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggedId(c.id);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', c.id);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverCol(null);
                  }}
                  tabIndex={0}
                  aria-label={`${c.name}, ${formatBillions(c.capital, 0)}, status ${c.status}`}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 cursor-grab active:cursor-grabbing hover:border-[var(--accent)] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <strong className="text-sm font-semibold text-[var(--text)]">{c.name}</strong>
                    <div className="shrink-0">
                      <label htmlFor={`move-${c.id}`} className="sr-only">
                        Move {c.name} to status
                      </label>
                      <select
                        id={`move-${c.id}`}
                        value={c.status}
                        onChange={(e) => moveProjectToStatus(c.id, e.target.value as ProjectStatus)}
                        title="Move column"
                        className="min-h-[30px] text-[11px] font-medium px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        {statuses.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-[var(--text-muted)] mt-2 num">
                    <span>{formatBillions(c.capital, 0)}</span>
                    <span>
                      {c.utilization}% util · {c.payback.toFixed(1)} yrs
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 py-6 text-center text-xs text-[var(--text-muted)]">
                <ArrowRightLeft className="w-4 h-4 mb-1 opacity-60" aria-hidden="true" />
                <span>No projects in {st}. Drag a card here.</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const WaterfallChart: React.FC<{ cb: CashBridgeResult }> = ({ cb }) => {
  const vals = [
    { label: 'Op. Cash', val: cb.operatingCashFlowB, start: 0, end: cb.operatingCashFlowB, color: 'var(--accent)' },
    { label: 'Capex', val: -cb.capexB, start: cb.operatingCashFlowB, end: cb.operatingCashFlowB - cb.capexB, color: 'var(--negative)' },
    {
      label: 'Efficiency',
      val: cb.efficiencySavedB,
      start: cb.operatingCashFlowB - cb.capexB,
      end: cb.operatingCashFlowB - cb.capexB + cb.efficiencySavedB,
      color: 'var(--positive)',
    },
    {
      label: 'AI Rev',
      val: cb.aiRevenueB,
      start: cb.operatingCashFlowB - cb.capexB + cb.efficiencySavedB,
      end: cb.netFcfB,
      color: 'var(--positive)',
    },
    { label: 'Net FCF', val: cb.netFcfB, start: 0, end: cb.netFcfB, color: cb.netFcfB >= 0 ? 'var(--positive)' : 'var(--negative)' },
  ];

  const minY = Math.min(0, cb.operatingCashFlowB - cb.capexB, cb.netFcfB) - 15;
  const maxY = Math.max(cb.operatingCashFlowB, cb.netFcfB, 20) + 15;
  const span = maxY - minY || 1;
  const yPos = (v: number) => 190 - ((v - minY) / span) * 160;
  const zeroY = yPos(0);

  return (
    <figure className="m-0 mb-4">
      <svg
        viewBox="0 0 490 225"
        className="w-full h-auto block"
        role="img"
        aria-label={`Cash flow waterfall: Operating Cash ${formatBillions(cb.operatingCashFlowB, 0)} minus Capex ${formatBillions(cb.capexB, 0)} plus Efficiency ${formatBillions(cb.efficiencySavedB, 1)} plus AI Revenue ${formatBillions(cb.aiRevenueB, 1)} equals Net Free Cash Flow ${formatBillions(cb.netFcfB, 1)}.`}
      >
        <line x1="12" y1={zeroY} x2="478" y2={zeroY} stroke="var(--border)" strokeDasharray="4 4" />
        {vals.map((b, idx) => {
          const x = 24 + idx * 92;
          const yTop = Math.min(yPos(b.start), yPos(b.end));
          const h = Math.max(4, Math.abs(yPos(b.start) - yPos(b.end)));
          const txt = `${b.val >= 0 && idx > 0 && idx < 4 ? '+' : ''}${b.val.toFixed(1)}B`;
          return (
            <g key={b.label}>
              <rect x={x} y={yTop} width="56" height={h} rx="4" fill={b.color} opacity="0.85" />
              <text
                x={x + 28}
                y={yTop - 6}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="11"
                fontWeight="600"
                fill="var(--text)"
              >
                {txt}
              </text>
              <text x={x + 28} y="212" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--text-muted)">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        Waterfall showing Operating Cash Flow minus Capex, plus Efficiency and AI Revenue contributions, yielding Net Free Cash Flow of {formatBillions(cb.netFcfB, 1)}.
      </figcaption>
    </figure>
  );
};

export const RoiCurveChart: React.FC<{ roi: RoiPaybackResult }> = ({ roi }) => {
  const minY = -roi.capexB - 10;
  const maxY = Math.max(40, roi.curve[5].cumulativeB + 20);
  const span = maxY - minY || 1;
  const xPos = (yr: number) => 40 + (yr / 5) * 410;
  const yPos = (v: number) => 185 - ((v - minY) / span) * 155;
  const zeroY = yPos(0);
  const pts = roi.curve.map((pt) => `${xPos(pt.year).toFixed(1)},${yPos(pt.cumulativeB).toFixed(1)}`).join(' ');

  return (
    <figure className="m-0 mb-4">
      <svg
        viewBox="0 0 490 222"
        className="w-full h-auto block"
        role="img"
        aria-label={`5-year cumulative cash curve starting at -${formatBillions(roi.capexB, 0)} with payback in ${roi.paybackYears.toFixed(1)} years.`}
      >
        <line x1="40" y1={zeroY} x2="450" y2={zeroY} stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x="34" y={zeroY + 4} textAnchor="end" fontFamily="var(--font-sans)" fontSize="10" fill="var(--text-muted)">
          $0
        </text>
        <polyline fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={pts} />
        {roi.curve.map((pt) => (
          <g key={pt.year}>
            <circle cx={xPos(pt.year)} cy={yPos(pt.cumulativeB)} r="3.5" fill="var(--accent)" />
            <text
              x={xPos(pt.year)}
              y="210"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fill="var(--text-muted)"
            >
              Yr {pt.year}
            </text>
          </g>
        ))}
        {roi.breakEvenYear !== null && (
          <g>
            <circle cx={xPos(roi.breakEvenYear)} cy={zeroY} r="6" fill="var(--positive)" stroke="var(--surface)" strokeWidth="2" />
            <text
              x={xPos(roi.breakEvenYear)}
              y={zeroY - 12}
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="600"
              fill="var(--positive)"
            >
              Break-even Yr {roi.breakEvenYear.toFixed(1)}
            </text>
          </g>
        )}
      </svg>
      <figcaption className="sr-only">
        Cumulative cash flow starts at {formatBillions(-roi.capexB, 0)} in Year 0 and reaches {formatBillions(roi.curve[5].cumulativeB, 1)} by Year 5.
      </figcaption>
    </figure>
  );
};

export const ScorecardBlock: React.FC<{
  results: OptimoraResults;
  showDownloadBtn?: boolean;
  onDownloadSummary?: () => void;
}> = ({ results, showDownloadBtn = false, onDownloadSummary }) => {
  const { viewMode } = useOptimora();
  const { headroom: hr, router: rt, stageGates: sg, scorecard: sc } = results;
  const routingText = rt.falseEconomy ? 'False economy' : `${formatPct(rt.savingPct, 0)} saved`;
  const verdictStatus: ProjectStatus =
    sc.verdictTone === 'positive' ? 'Scale' : sc.verdictTone === 'warning' ? 'Optimize' : 'Pause';

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" aria-live="polite">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            <span>{viewMode === 'simple' ? 'Money freed · Illustrative' : 'Cash headroom · Illustrative'}</span>
            <FigureInfo figureKey="cashHeadroom" />
          </div>
          <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--accent)] num mb-1">
            {formatBillions(hr.headroomUSD, 1)}
          </div>
          <div className="text-sm text-[var(--text-muted)]">{hr.band}</div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            <span>{viewMode === 'simple' ? 'Task savings · Illustrative' : 'Routing saving · Illustrative'}</span>
            <FigureInfo figureKey="routingSaving" />
          </div>
          <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)] num mb-1">
            {routingText}
          </div>
          <div className="text-sm text-[var(--text-muted)]">Per 1,000 inference tasks</div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            <span>{viewMode === 'simple' ? 'Cleared to grow · Illustrative' : 'Capital released · Illustrative'}</span>
            <FigureInfo figureKey="capitalReleased" />
          </div>
          <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)] num mb-1">
            {formatBillions(sg.capitalReleasedNow, 0)}
          </div>
          <div className="text-sm text-[var(--text-muted)] num">{sg.counts.Scale} projects in Scale</div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            <span>{viewMode === 'simple' ? 'Held back · Illustrative' : 'Paused or deferred · Illustrative'}</span>
            <FigureInfo figureKey="capitalDeferred" align="right" />
          </div>
          <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)] num mb-1">
            {formatBillions(sg.capitalDeferred, 0)}
          </div>
          <div className="text-sm text-[var(--text-muted)] num">
            {sg.counts.Pause + sg.counts['Partner/Lease']} projects gated
          </div>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-4 p-5 mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
        aria-live="polite"
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
            <span>Board verdict · Illustrative</span>
            <FigureInfo figureKey="scorecardVerdict" />
          </div>
          <strong className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--text)] block">
            {sc.verdict}
          </strong>
          <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">{sc.verdictReason}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={verdictStatus} />
          {showDownloadBtn && onDownloadSummary && (
            <button
              type="button"
              onClick={onDownloadSummary}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
            >
              Open board export
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
