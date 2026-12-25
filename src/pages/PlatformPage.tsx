import React from 'react';
import { RouteHash } from '../components/Layout';

interface PlatformPageProps {
  onNavigate: (route: RouteHash) => void;
}

export const PlatformPage: React.FC<PlatformPageProps> = ({ onNavigate }) => {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-opt">
        <div className="mb-10 max-w-[68ch]">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Platform architecture
          </span>
          <h1
            tabIndex={-1}
            className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight text-[var(--text)] mb-4 focus:outline-none text-balance"
          >
            Three pillars that link compute to cash flow.
          </h1>
          <p className="text-lg text-[var(--text-muted)] m-0">
            Meta Optimora pairs technical resource efficiency with capital discipline so AI scale strengthens free cash
            flow.
          </p>
        </div>

        {/* Pillar 01 */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-6">
          <div className="lg:col-span-7">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              01. Reduce cost
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[var(--text)] mb-3">Reduce cost</h2>
            <p className="text-[var(--text-muted)] mb-4">Cut unit compute cost before adding new capacity.</p>
            <ul className="pl-5 space-y-2 text-[var(--text-muted)] list-disc">
              <li>Raise utilization of GPUs and facilities through consolidated scheduling.</li>
              <li>Route each task to the cheapest model that passes quality checks.</li>
              <li>Time capacity builds to verified demand with flexible vendor terms.</li>
            </ul>
          </div>
          <div className="lg:col-span-5">
            <svg viewBox="0 0 320 160" className="w-full h-auto block" role="img" aria-label="Utilization and model routing cost reduction diagram">
              <rect x="12" y="20" width="296" height="120" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
              <rect x="32" y="46" width="256" height="22" rx="6" fill="var(--surface)" stroke="var(--border)" />
              <rect x="32" y="46" width="160" height="22" rx="6" fill="var(--positive-soft)" stroke="var(--positive)" />
              <text x="42" y="61" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--positive)">
                Small model tier (60%)
              </text>
              <rect x="32" y="88" width="256" height="22" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" />
              <text x="42" y="103" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--accent)">
                Higher GPU cluster utilization
              </text>
            </svg>
          </div>
        </div>

        {/* Pillar 02 */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 mb-6">
          <div className="mb-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              02. Increase revenue
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[var(--text)] mb-2">Increase revenue</h2>
            <p className="text-[var(--text-muted)] m-0">
              Pair infrastructure outlays with near-term commercial monetization.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-3">
                Smarter advertising
              </h3>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Serves:</strong> Global performance advertisers.
              </p>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Does:</strong> Lifts ad ranking and creative conversion.
              </p>
              <p className="text-sm text-[var(--text-muted)] m-0">
                <strong className="text-[var(--text)]">Pays back:</strong> Inference fleet and ranking GPUs.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-3">
                WhatsApp business AI
              </h3>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Serves:</strong> Merchants and service teams.
              </p>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Does:</strong> Automates sales and support chats.
              </p>
              <p className="text-sm text-[var(--text-muted)] m-0">
                <strong className="text-[var(--text)]">Pays back:</strong> Edge inference and messaging servers.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-3">
                Premium AI services
              </h3>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Serves:</strong> Mid-market and enterprise teams.
              </p>
              <p className="text-sm text-[var(--text-muted)] mb-2">
                <strong className="text-[var(--text)]">Does:</strong> Delivers managed AI campaign workflows.
              </p>
              <p className="text-sm text-[var(--text-muted)] m-0">
                <strong className="text-[var(--text)]">Pays back:</strong> Training clusters and software R&amp;D.
              </p>
            </div>
          </div>
        </div>

        {/* Pillar 03 */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
          <div className="lg:col-span-7">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              03. Protect cash flow
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[var(--text)] mb-3">Protect cash flow</h2>
            <p className="text-[var(--text-muted)] mb-4">Rank every capital tranche by expected return before release.</p>
            <ul className="pl-5 space-y-2 text-[var(--text-muted)] list-disc">
              <li>Score projects against utilization and payback hurdles every quarter.</li>
              <li>Shift long-payback facility shells to partner or lease structures.</li>
              <li>Pause low-utilization expansion until demand catches up.</li>
            </ul>
          </div>
          <div className="lg:col-span-5">
            <svg viewBox="0 0 320 160" className="w-full h-auto block" role="img" aria-label="Stage-gated capital ranking diagram">
              <rect x="12" y="20" width="296" height="120" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
              <rect x="32" y="42" width="190" height="20" rx="5" fill="var(--positive-soft)" stroke="var(--positive)" />
              <text x="40" y="56" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--positive)">
                1. Scale (meets both hurdles)
              </text>
              <rect x="32" y="72" width="145" height="20" rx="5" fill="var(--warning-soft)" stroke="var(--warning)" />
              <text x="40" y="86" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--warning)">
                2. Optimize utilization
              </text>
              <rect x="32" y="102" width="110" height="20" rx="5" fill="var(--negative-soft)" stroke="var(--negative)" />
              <text x="40" y="116" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--negative)">
                3. Pause or defer
              </text>
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <strong className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--text)]">
            Every computing resource creates measurable business value.
          </strong>
          <a
            href="#/model"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/model');
            }}
            className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold no-underline hover:brightness-95 whitespace-nowrap"
          >
            Test in the model
          </a>
        </div>
      </div>
    </section>
  );
};
