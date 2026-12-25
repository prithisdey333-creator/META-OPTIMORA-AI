import React from 'react';
import { THIN_SPACE } from '../engine/calc';
import { DISCLAIMER_TEXT } from '../engine/state';

export const AboutPage: React.FC = () => {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-opt">
        <div className="mb-10 max-w-[68ch]">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            About the prototype
          </span>
          <h1
            tabIndex={-1}
            className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight text-[var(--text)] mb-4 focus:outline-none text-balance"
          >
            Concept, assumptions, and scope.
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Concept
            </span>
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] mb-3">
              Proposed operating model
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0">
              Meta Optimora is a proposed operating model for scaling AI infrastructure responsibly while protecting
              operating margins and free cash flow.
            </p>
          </article>

          <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Assumptions
            </span>
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] mb-3">
              Brief vs. illustrative
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0">
              The ~${135}
              {THIN_SPACE}B investment figure and the 5–8% headroom target come from the source brief. All project
              sizes, paybacks, model costs, and pass rates are illustrative placeholders.
            </p>
          </article>

          <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Architecture
            </span>
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] mb-3">
              Deterministic live engine
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0">
              Every slider, scenario preset, Kanban gate drag, and board presentation slide shares a single reactive
              financial state so engineering levers update executive metrics instantaneously.
            </p>
          </article>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 mt-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">Disclaimer</div>
          <p className="text-sm text-[var(--text)] m-0">{DISCLAIMER_TEXT}</p>
        </div>
      </div>
    </section>
  );
};
