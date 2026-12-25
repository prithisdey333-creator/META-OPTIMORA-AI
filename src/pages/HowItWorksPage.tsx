import React from 'react';
import { RouteHash } from '../components/Layout';
import { StatusBadge } from '../components/UiPrimitives';

interface HowItWorksPageProps {
  onNavigate: (route: RouteHash) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-opt">
        <div className="mb-10 max-w-[68ch]">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Operating loop
          </span>
          <h1
            tabIndex={-1}
            className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight text-[var(--text)] mb-4 focus:outline-none text-balance"
          >
            Prove, Scale, Optimize.
          </h1>
          <p className="text-lg text-[var(--text-muted)] m-0">
            Capital moves forward only when technical utilization and financial payback clear their gates.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <svg
              viewBox="0 0 560 220"
              className="w-full h-auto block"
              role="img"
              aria-label="Operating loop: Prove, Scale, Optimize with gates between stages"
            >
              <rect x="16" y="28" width="150" height="106" rx="10" fill="var(--surface-2)" stroke="var(--accent)" strokeWidth="1.5" />
              <text x="32" y="56" fontFamily="var(--font-serif)" fontSize="18" fontWeight="600" fill="var(--text)">
                1. Prove
              </text>
              <text x="32" y="78" fontFamily="var(--font-sans)" fontSize="12" fill="var(--text-muted)">
                Fund a small pilot.
              </text>
              <text x="32" y="98" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--accent)">
                Gate: 2 quarters on target
              </text>
              <path d="M168 81 H198" stroke="var(--text-muted)" strokeWidth="2" />
              <rect x="204" y="28" width="150" height="106" rx="10" fill="var(--surface-2)" stroke="var(--positive)" strokeWidth="1.5" />
              <text x="220" y="56" fontFamily="var(--font-serif)" fontSize="18" fontWeight="600" fill="var(--text)">
                2. Scale
              </text>
              <text x="220" y="78" fontFamily="var(--font-sans)" fontSize="12" fill="var(--text-muted)">
                Release next tranche.
              </text>
              <text x="220" y="98" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--positive)">
                Gate: payback in hurdle
              </text>
              <path d="M356 81 H386" stroke="var(--text-muted)" strokeWidth="2" />
              <rect x="392" y="28" width="152" height="106" rx="10" fill="var(--surface-2)" stroke="var(--warning)" strokeWidth="1.5" />
              <text x="408" y="56" fontFamily="var(--font-serif)" fontSize="18" fontWeight="600" fill="var(--text)">
                3. Optimize
              </text>
              <text x="408" y="78" fontFamily="var(--font-sans)" fontSize="12" fill="var(--text-muted)">
                Route &amp; retire weak nodes.
              </text>
              <text x="408" y="98" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--warning)">
                Gate: reinvest headroom
              </text>
              <path d="M468 136 V178 H91 V140" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5 4" />
              <text
                x="280"
                y="196"
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize="11"
                fontWeight="600"
                fill="var(--text-muted)"
              >
                HEADROOM REINVESTED INTO PROVEN PROJECTS
              </text>
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">1. Prove</h3>
                <p className="text-sm text-[var(--text-muted)] m-0">
                  Fund a small pilot. Gate: utilization and quality targets met for two consecutive quarters.
                </p>
              </div>
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">2. Scale</h3>
                <p className="text-sm text-[var(--text-muted)] m-0">
                  Release the next capital tranche. Gate: payback inside hurdle and revenue per compute unit rising.
                </p>
              </div>
              <div>
                <h3 className="font-serif-display text-xl font-semibold text-[var(--text)] mb-2">3. Optimize</h3>
                <p className="text-sm text-[var(--text-muted)] m-0">
                  Route workloads, lease for peaks, retire weak capacity. Gate: headroom reinvested into proven projects.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--text)] mb-4">Decision rules</h2>
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
                      <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Status
                      </th>
                      <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Condition
                      </th>
                      <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--border)]">
                      <td className="px-3 py-3">
                        <StatusBadge status="Scale" />
                      </td>
                      <td className="px-3 py-3 text-[var(--text)]">Utilization &ge; hurdle &amp; payback &le; hurdle</td>
                      <td className="px-3 py-3 text-[var(--text-muted)]">Release next tranche</td>
                    </tr>
                    <tr className="border-b border-[var(--border)]">
                      <td className="px-3 py-3">
                        <StatusBadge status="Optimize" />
                      </td>
                      <td className="px-3 py-3 text-[var(--text)]">Utilization &lt; hurdle &amp; payback &le; hurdle</td>
                      <td className="px-3 py-3 text-[var(--text-muted)]">Fix utilization first</td>
                    </tr>
                    <tr className="border-b border-[var(--border)]">
                      <td className="px-3 py-3">
                        <StatusBadge status="Partner/Lease" />
                      </td>
                      <td className="px-3 py-3 text-[var(--text)]">Utilization &ge; hurdle &amp; payback &gt; hurdle</td>
                      <td className="px-3 py-3 text-[var(--text-muted)]">Use partner or lease</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-3">
                        <StatusBadge status="Pause" />
                      </td>
                      <td className="px-3 py-3 text-[var(--text)]">Both hurdles missed</td>
                      <td className="px-3 py-3 text-[var(--text-muted)]">Hold capital spend</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4">
              <a
                href="#/model"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#/model');
                }}
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold no-underline hover:brightness-95"
              >
                Run the interactive model
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
