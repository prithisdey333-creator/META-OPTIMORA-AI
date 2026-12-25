import React, { useState } from 'react';
import { Search, HelpCircle, Undo2, Redo2, RotateCcw, Sparkles } from 'lucide-react';
import { ConcretePresetKey, formatBillions, formatPct } from '../engine/calc';
import { DISCLAIMER_TEXT, ThemeMode, useOptimora } from '../engine/state';

export type RouteHash = '#/' | '#/platform' | '#/how-it-works' | '#/model' | '#/report-card' | '#/export' | '#/about';

interface LayoutProps {
  currentRoute: RouteHash;
  onNavigate: (route: RouteHash) => void;
  onJumpToSection: (sectionId: string) => void;
  children: React.ReactNode;
}

const SECTION_NAV: Array<{ id: string; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'cash-headroom', label: 'Model' },
  { id: 'capital-gate-board', label: 'Gates' },
  { id: 'compare-decide', label: 'Compare' },
  { id: 'product-report-card', label: 'Report card' },
  { id: 'faq-section', label: 'FAQ' },
];

const BrandLogo: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <circle cx="16" cy="16" r="13.5" stroke="var(--accent)" strokeWidth="2" />
    <rect x="9" y="17" width="3.5" height="6.5" rx="1" fill="var(--text)" />
    <rect x="14.25" y="13" width="3.5" height="10.5" rx="1" fill="var(--text)" />
    <rect x="19.5" y="9" width="3.5" height="14.5" rx="1" fill="var(--accent)" />
  </svg>
);

const ThemeToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { themeMode, setThemeMode } = useOptimora();
  const options: Array<{ id: ThemeMode; label: string }> = [
    { id: 'system', label: 'Auto' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ];

  return (
    <div
      className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-0.5 gap-0.5"
      role="group"
      aria-label="Color theme"
    >
      {options.map((opt) => {
        const active = themeMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setThemeMode(opt.id)}
            aria-pressed={active}
            className={`rounded-full font-sans text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compact ? 'px-2.5 py-2 min-h-[38px]' : 'px-2.5 py-1 min-h-[32px]'
            } ${
              active
                ? 'bg-[var(--surface)] text-[var(--text)] font-semibold shadow-xs'
                : 'text-[var(--text-muted)] font-medium hover:text-[var(--text)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export const StickyMiniDash: React.FC<{ onJumpToSection: (id: string) => void }> = ({ onJumpToSection }) => {
  const {
    state,
    results,
    applyPreset,
    viewMode,
    setViewMode,
    canUndo,
    canRedo,
    undo,
    redo,
    resetState,
    runBestOptimization,
  } = useOptimora();

  const { headroom: hr, router: rt, stageGates: sg } = results;

  const presets: Array<{ id: ConcretePresetKey; label: string }> = [
    { id: 'low', label: 'Low' },
    { id: 'base', label: 'Base' },
    { id: 'high', label: 'High' },
  ];

  return (
    <div
      className="md:sticky md:top-16 z-40 border-b border-[var(--border)] bg-[var(--surface-2)] py-2 no-print"
      aria-label="Live executive KPI bar"
    >
      <div className="container-opt flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* 3 Live Numbers */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1" aria-live="polite">
          <button
            type="button"
            onClick={() => onJumpToSection('cash-headroom')}
            className="flex items-baseline gap-1.5 text-[13px] bg-transparent border-0 p-0 cursor-pointer hover:underline"
          >
            <span className="text-[var(--text-muted)] font-medium">Headroom:</span>
            <span className="font-bold text-[var(--accent)] num">{formatBillions(hr.headroomUSD, 1)}</span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('unit-economics')}
            className="flex items-baseline gap-1.5 text-[13px] bg-transparent border-0 p-0 cursor-pointer hover:underline"
          >
            <span className="text-[var(--text-muted)] font-medium">Routing:</span>
            <span
              className={`font-bold num ${rt.falseEconomy ? 'text-[var(--negative)]' : 'text-[var(--text)]'}`}
            >
              {rt.falseEconomy ? 'False economy' : `${formatPct(rt.savingPct, 0)} saved`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('capital-gate-board')}
            className="flex items-baseline gap-1.5 text-[13px] bg-transparent border-0 p-0 cursor-pointer hover:underline"
          >
            <span className="text-[var(--text-muted)] font-medium">Scale capex:</span>
            <span className="font-bold text-[var(--text)] num">{formatBillions(sg.capitalReleasedNow, 0)}</span>
          </button>
        </div>

        {/* Mode, Presets, Undo/Redo, Optimize */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Simple / Analyst Toggle */}
          <div
            className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5"
            role="group"
            aria-label="Explanation mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('simple')}
              aria-pressed={viewMode === 'simple'}
              className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'simple'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              onClick={() => setViewMode('analyst')}
              aria-pressed={viewMode === 'analyst'}
              className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'analyst'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Analyst
            </button>
          </div>

          {/* Demand Presets + Custom indicator */}
          <div className="inline-flex items-center gap-1" role="group" aria-label="Scenario presets">
            {presets.map((p) => {
              const active = state.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--on-accent)] border-transparent'
                      : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
            {state.preset === 'custom' && (
              <span className="px-2 py-1 text-[11px] font-semibold text-[var(--accent)] whitespace-nowrap">
                Custom
              </span>
            )}
          </div>

          {/* Undo / Redo / Reset */}
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo last change"
              className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo change"
              className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={resetState}
              title="Reset to Base defaults"
              aria-label="Reset to Base defaults"
              className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={runBestOptimization}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold hover:brightness-95 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>What should I change?</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const AppLayout: React.FC<LayoutProps> = ({ currentRoute, onNavigate, onJumpToSection, children }) => {
  const { setGlossaryOpen, setCommandOpen } = useOptimora();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSectionClick = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onJumpToSection(sectionId);
  };

  const handleRouteClick = (e: React.MouseEvent, route: RouteHash) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[var(--accent)] focus:text-[var(--on-accent)] focus:font-semibold no-print"
      >
        Skip to content
      </a>

      <header
        className="sticky top-0 z-50 h-16 border-b border-[var(--border)] backdrop-blur-md no-print"
        style={{ backgroundColor: 'var(--header-bg)' }}
      >
        <div className="container-opt h-full flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#/"
            onClick={(e) => handleRouteClick(e, '#/')}
            className="inline-flex items-center gap-2.5 min-h-[44px] text-[var(--text)] no-underline whitespace-nowrap shrink-0"
            aria-label="Meta Optimora Home"
          >
            <BrandLogo size={26} />
            <span className="font-serif-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
              Meta Optimora
            </span>
          </a>

          {/* Zone 2: Section links */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Primary sections">
            {SECTION_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className="inline-flex items-center min-h-[44px] px-1 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] no-underline hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Search (/), Glossary (?), Theme, Primary Export */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search sections and glossary (Press /)"
              className="min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono-data rounded bg-[var(--surface-2)] border border-[var(--border)]">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              aria-label="Open glossary"
              title="Open glossary (?)"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
            >
              ?
            </button>

            <ThemeToggle />

            <a
              href="#/export"
              onClick={(e) => handleRouteClick(e, '#/export')}
              className={`inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold no-underline transition-all whitespace-nowrap shrink-0 ${
                currentRoute === '#/export'
                  ? 'bg-[var(--text)] text-[var(--bg)]'
                  : 'bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-95'
              }`}
            >
              Board export
            </a>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              aria-label="Open glossary"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--text)] cursor-pointer"
            >
              ?
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      <StickyMiniDash onJumpToSection={onJumpToSection} />

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="fixed top-16 left-0 right-0 z-50 bg-[var(--surface)] border-b border-[var(--border)] px-4 pt-3 pb-5 shadow-xl lg:hidden no-print"
        >
          <nav className="flex flex-col gap-1 mb-4" aria-label="Mobile navigation">
            {SECTION_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className="flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-lg text-base font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-2)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <ThemeToggle compact />
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setGlossaryOpen(true);
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                <span>Glossary</span>
              </button>
            </div>
            <a
              href="#/export"
              onClick={(e) => handleRouteClick(e, '#/export')}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold no-underline"
            >
              Board export
            </a>
          </div>
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] pt-12 pb-10 no-print">
        <div className="container-opt">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[var(--border)]">
            <div className="md:col-span-4">
              <a
                href="#/"
                onClick={(e) => handleRouteClick(e, '#/')}
                className="inline-flex items-center gap-2.5 text-[var(--text)] no-underline"
                aria-label="Meta Optimora Home"
              >
                <BrandLogo size={24} />
                <span className="font-serif-display text-lg font-semibold tracking-tight">Meta Optimora</span>
              </a>
              <p className="mt-3 text-sm text-[var(--text-muted)] max-w-sm">
                Connecting AI compute efficiency with capital allocation and free cash flow.
              </p>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Views
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-0.5">
                {[
                  { href: '#/' as RouteHash, label: 'Interactive Workspace' },
                  { href: '#/report-card' as RouteHash, label: 'Product Report Card' },
                  { href: '#/platform' as RouteHash, label: 'Platform Pillars' },
                  { href: '#/how-it-works' as RouteHash, label: 'Operating Loop' },
                  { href: '#/export' as RouteHash, label: 'Board Deck & Export' },
                  { href: '#/about' as RouteHash, label: 'About & Scope' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleRouteClick(e, item.href)}
                      className="inline-flex items-center min-h-[38px] text-sm text-[var(--text-muted)] hover:text-[var(--text)] no-underline hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Disclaimer
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Grades are an independent analysis based on public information, not official Meta ratings or investment advice. {DISCLAIMER_TEXT}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
            <span>{DISCLAIMER_TEXT}</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="min-h-[44px] inline-flex items-center text-sm text-[var(--accent)] font-semibold hover:underline bg-transparent border-0 cursor-pointer px-2"
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
