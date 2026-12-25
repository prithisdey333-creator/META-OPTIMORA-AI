import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useState } from 'react';
import { OptimoraProvider, useOptimora } from './engine/state';
import { AppLayout, RouteHash } from './components/Layout';
import { CommandPalette, GlossaryDrawer, SpotlightTour } from './components/InfoAndModals';
import { OptimoraGuide } from './components/OptimoraGuide';
import { HomePage } from './pages/HomePage';
import { PlatformPage } from './pages/PlatformPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ModelPage } from './pages/ModelPage';
import { ExportPage } from './pages/ExportPage';
import { AboutPage } from './pages/AboutPage';
import { ReportCardPage } from './pages/ReportCardPage';

const ROUTE_TITLES: Record<RouteHash, string> = {
  '#/': 'Meta Optimora \u2014 AI Infrastructure & Financial Optimization',
  '#/platform': 'Platform \u2014 Meta Optimora',
  '#/how-it-works': 'How It Works \u2014 Meta Optimora',
  '#/model': 'Interactive Model \u2014 Meta Optimora',
  '#/report-card': 'Product Report Card \u2014 Meta Optimora',
  '#/export': 'Board & Capital Export \u2014 Meta Optimora',
  '#/about': 'About \u2014 Meta Optimora',
};

function normalizeHash(hash: string): RouteHash {
  const baseHash = hash.split('?')[0];
  if (!baseHash || baseHash === '#' || baseHash === '#/') return '#/';
  if (baseHash in ROUTE_TITLES) return baseHash as RouteHash;
  return '#/';
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // gracefully handled by UI fallback
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--text)] p-6">
          <div className="max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <h1 className="font-serif-display text-2xl font-semibold mb-2">Something went wrong</h1>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              An unexpected error interrupted the calculation view. Resetting restores the default model.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.hash = '#/';
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold cursor-pointer"
            >
              Restore default model
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const OptimoraRouter: React.FC = () => {
  const [route, setRoute] = useState<RouteHash>(() => normalizeHash(window.location.hash));
  const { resetState } = useOptimora();

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const next = normalizeHash(window.location.hash);
      setRoute(next);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        const h1 = document.querySelector('#main-content h1') as HTMLElement | null;
        if (h1) h1.focus();
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: RouteHash) => {
    if (normalizeHash(window.location.hash) === nextRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = nextRoute;
  }, []);

  const jumpToSection = useCallback((sectionId: string) => {
    const scrollTarget = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        const yOffset = -124;
        const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    };

    if (normalizeHash(window.location.hash) !== '#/') {
      window.location.hash = '#/';
      window.setTimeout(scrollTarget, 90);
    } else {
      scrollTarget();
    }
  }, []);

  // Avoid unused warning if needed
  void resetState;

  return (
    <AppLayout currentRoute={route} onNavigate={navigate} onJumpToSection={jumpToSection}>
      {route === '#/platform' && <PlatformPage onNavigate={navigate} />}
      {route === '#/how-it-works' && <HowItWorksPage onNavigate={navigate} />}
      {route === '#/model' && <ModelPage onNavigate={navigate} />}
      {route === '#/report-card' && <ReportCardPage onNavigate={navigate} onJumpToSection={jumpToSection} />}
      {route === '#/export' && <ExportPage onNavigate={navigate} />}
      {route === '#/about' && <AboutPage />}
      {route === '#/' && <HomePage onNavigate={navigate} onJumpToSection={jumpToSection} />}

      <GlossaryDrawer onJumpToSection={jumpToSection} />
      <CommandPalette onJumpToSection={jumpToSection} />
      <SpotlightTour onJumpToSection={jumpToSection} />
      <OptimoraGuide onJumpToSection={jumpToSection} />
    </AppLayout>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <OptimoraProvider>
        <OptimoraRouter />
      </OptimoraProvider>
    </ErrorBoundary>
  );
}
