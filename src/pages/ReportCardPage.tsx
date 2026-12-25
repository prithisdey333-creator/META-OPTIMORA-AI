import React from 'react';
import { CriterionKey } from '../engine/reportCard';
import { useOptimora } from '../engine/state';
import { ProductReportCardSection } from '../components/ProductReportCardSection';
import { RouteHash } from '../components/Layout';

export const ReportCardPage: React.FC<{
  onNavigate: (route: RouteHash) => void;
  onJumpToSection: (sectionId: string) => void;
}> = ({ onNavigate, onJumpToSection }) => {
  const { reportWeights, setReportWeight, resetReportWeights } = useOptimora();

  return (
    <div className="no-print">
      <div className="border-b border-[var(--border)] bg-[var(--surface-2)] py-4">
        <div className="container-opt flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <button
              type="button"
              onClick={() => onNavigate('#/')}
              className="text-[var(--accent)] font-semibold hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              Interactive Workspace
            </button>
            <span aria-hidden="true">/</span>
            <h1 tabIndex={-1} className="text-xs font-semibold text-[var(--text)] m-0 font-sans focus:outline-none">
              Product Report Card
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onJumpToSection('cash-headroom')}
            className="min-h-[36px] px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
          >
            Jump to Capex &amp; Cash Calculators
          </button>
        </div>
      </div>

      <ProductReportCardSection
        weights={reportWeights}
        onChangeWeight={(key: CriterionKey, val: number) => setReportWeight(key, val)}
        onResetWeights={resetReportWeights}
        onJumpToSection={onJumpToSection}
        isStandalonePage
      />
    </div>
  );
};
