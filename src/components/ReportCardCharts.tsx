import React, { useState } from 'react';
import { Award, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import {
  EvaluatedProduct,
  LetterGrade,
  ReportSortMetric,
  sortEvaluatedProducts,
} from '../engine/reportCard';

export const GradeBadge: React.FC<{ grade: LetterGrade; score?: number; size?: 'sm' | 'md' | 'lg' }> = ({
  grade,
  score,
  size = 'md',
}) => {
  const styles: Record<LetterGrade, string> = {
    A: 'border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]',
    B: 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]',
    C: 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]',
    D: 'border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--negative)]',
  };

  const Icon =
    grade === 'A'
      ? Award
      : grade === 'B'
        ? CheckCircle2
        : grade === 'C'
          ? AlertTriangle
          : AlertCircle;

  const sizeClass =
    size === 'lg'
      ? 'px-3 py-1.5 text-base gap-2'
      : size === 'sm'
        ? 'px-2 py-0.5 text-xs gap-1'
        : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-lg border font-semibold num whitespace-nowrap ${styles[grade]} ${sizeClass}`}
      aria-label={`Grade ${grade}${score !== undefined ? `, ${score} out of 100` : ''}`}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
      <span>{grade}</span>
      {score !== undefined && <span className="opacity-85 font-mono-data">({score.toFixed(0)})</span>}
    </span>
  );
};

const GRADE_FILL: Record<LetterGrade, string> = {
  A: 'var(--positive)',
  B: 'var(--accent)',
  C: 'var(--warning)',
  D: 'var(--negative)',
};

export const ProductBarChart: React.FC<{
  products: EvaluatedProduct[];
  metric: ReportSortMetric;
  selectedId: string;
  onSelect: (id: string) => void;
}> = ({ products, metric, selectedId, onSelect }) => {
  const ordered = sortEvaluatedProducts(products, metric, false);

  const getValue = (p: EvaluatedProduct) => {
    if (metric === 'grade') return p.compositeScore;
    if (metric === 'growth') return p.scores.growth;
    if (metric === 'monetization') return p.scores.monetization;
    return p.capitalIntensityIndex;
  };

  const metricLabel =
    metric === 'grade'
      ? 'Overall weighted score (0–100)'
      : metric === 'growth'
        ? 'Growth score (0–100)'
        : metric === 'monetization'
          ? 'Monetization score (0–100)'
          : 'Capital intensity index (higher = heavier capex/cost burden)';

  return (
    <div className="space-y-2.5" role="region" aria-label={`Bar chart sorted by ${metricLabel}`}>
      <div className="text-xs text-[var(--text-muted)] mb-2">{metricLabel}</div>
      {ordered.map((p) => {
        const val = getValue(p);
        const active = p.id === selectedId;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <GradeBadge grade={p.grade} size="sm" />
                <span className="text-sm font-semibold text-[var(--text)] truncate">{p.short_name}</span>
                <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline truncate">
                  · {p.segment}
                </span>
              </div>
              <span className="text-sm font-bold font-mono-data num text-[var(--text)] shrink-0">
                {val.toFixed(metric === 'grade' ? 1 : 0)}/100
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${Math.max(4, Math.min(100, val))}%`,
                  backgroundColor: metric === 'capital_intensity' ? 'var(--warning)' : GRADE_FILL[p.grade],
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const GrowthMonetizationMatrix: React.FC<{
  products: EvaluatedProduct[];
  selectedId: string;
  onSelect: (id: string) => void;
}> = ({ products, selectedId, onSelect }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const inspected =
    products.find((p) => p.id === (hoveredId || selectedId)) || products[0];

  const width = 520;
  const height = 340;
  const padL = 48;
  const padR = 24;
  const padT = 24;
  const padB = 44;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const toX = (growth: number) => padL + (Math.max(0, Math.min(100, growth)) / 100) * innerW;
  const toY = (monetization: number) =>
    padT + innerH - (Math.max(0, Math.min(100, monetization)) / 100) * innerH;

  const midX = toX(65);
  const midY = toY(60);

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="2 by 2 Matrix plotting Monetization versus Growth with bubbles sized by capital intensity"
        >
          {/* Quadrant Backgrounds */}
          <rect x={midX} y={padT} width={padL + innerW - midX} height={midY - padT} fill="var(--positive-soft)" fillOpacity="0.45" />
          <rect x={padL} y={padT} width={midX - padL} height={midY - padT} fill="var(--accent-soft)" fillOpacity="0.35" />
          <rect x={midX} y={midY} width={padL + innerW - midX} height={padT + innerH - midY} fill="var(--warning-soft)" fillOpacity="0.45" />
          <rect x={padL} y={midY} width={midX - padL} height={padT + innerH - midY} fill="var(--negative-soft)" fillOpacity="0.4" />

          {/* Grid & Quadrant Lines */}
          <rect x={padL} y={padT} width={innerW} height={innerH} fill="none" stroke="var(--border)" strokeWidth="1" />
          <line x1={midX} y1={padT} x2={midX} y2={padT + innerH} stroke="var(--text-muted)" strokeDasharray="4 4" strokeWidth="1" />
          <line x1={padL} y1={midY} x2={padL + innerW} y2={midY} stroke="var(--text-muted)" strokeDasharray="4 4" strokeWidth="1" />

          {/* Quadrant Labels */}
          <text x={padL + 8} y={padT + 15} fill="var(--text-muted)" fontSize="10" fontWeight="600">
            Cash cows (lower growth)
          </text>
          <text x={padL + innerW - 8} y={padT + 15} textAnchor="end" fill="var(--positive)" fontSize="10" fontWeight="700">
            Core winners (Scale)
          </text>
          <text x={padL + 8} y={padT + innerH - 8} fill="var(--negative)" fontSize="10" fontWeight="600">
            Needs rethink / drag
          </text>
          <text x={padL + innerW - 8} y={padT + innerH - 8} textAnchor="end" fill="var(--warning)" fontSize="10" fontWeight="700">
            High growth, prove monetization
          </text>

          {/* Axis Labels */}
          <text x={padL + innerW / 2} y={height - 10} textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="600">
            Growth Score (0 → 100)
          </text>
          <text
            x={14}
            y={padT + innerH / 2}
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="11"
            fontWeight="600"
            transform={`rotate(-90 14 ${padT + innerH / 2})`}
          >
            Monetization Score (0 → 100)
          </text>

          {/* Product Bubbles */}
          {products.map((p) => {
            const cx = toX(p.scores.growth);
            const cy = toY(p.scores.monetization);
            const r = 9 + (p.capitalIntensityIndex / 100) * 14;
            const active = p.id === selectedId || p.id === hoveredId;

            return (
              <g
                key={p.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(p.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelect(p.id)}
                tabIndex={0}
                role="button"
                aria-label={`${p.product}: Grade ${p.grade}, Growth ${p.scores.growth}, Monetization ${p.scores.monetization}, Capital intensity ${p.capitalIntensityIndex}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(p.id);
                  }
                }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={GRADE_FILL[p.grade]}
                  fillOpacity={active ? 0.92 : 0.72}
                  stroke={active ? 'var(--text)' : 'var(--surface)'}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <text
                  x={cx}
                  y={cy - r - 4}
                  textAnchor="middle"
                  fill="var(--text)"
                  fontSize="10"
                  fontWeight={active ? '700' : '600'}
                >
                  {p.short_name} ({p.grade})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Hover / Selected Matrix Detail Strip */}
      {inspected && (
        <div
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GradeBadge grade={inspected.grade} score={inspected.compositeScore} size="sm" />
            <strong className="text-[var(--text)] truncate">{inspected.product}</strong>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono-data num text-[var(--text-muted)]">
            <span>Growth: <strong className="text-[var(--text)]">{inspected.scores.growth}</strong></span>
            <span>Monetization: <strong className="text-[var(--text)]">{inspected.scores.monetization}</strong></span>
            <span>Cap intensity: <strong className="text-[var(--text)]">{inspected.capitalIntensityIndex}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
};
