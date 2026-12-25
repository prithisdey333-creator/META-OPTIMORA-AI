import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Info, Search, X, ArrowRight, BookOpen } from 'lucide-react';
import {
  COMMAND_SECTIONS,
  FIGURE_INFO,
  FigureSourceType,
  GLOSSARY_TERMS,
  TOUR_STEPS,
} from '../engine/glossary';
import { useOptimora } from '../engine/state';

const TYPE_STYLES: Record<FigureSourceType, string> = {
  Reported: 'text-[var(--positive)] border-[var(--positive)] bg-[var(--positive-soft)]',
  Guidance: 'text-[var(--accent)] border-[var(--accent)] bg-[var(--accent-soft)]',
  Estimate: 'text-[var(--warning)] border-[var(--warning)] bg-[var(--warning-soft)]',
  Illustrative: 'text-[var(--text-muted)] border-[var(--border)] bg-[var(--surface-2)]',
};

export const FigureInfo: React.FC<{ figureKey: keyof typeof FIGURE_INFO; align?: 'left' | 'right' }> = ({
  figureKey,
  align = 'left',
}) => {
  const meta = FIGURE_INFO[figureKey];
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!meta) return null;

  return (
    <span ref={wrapRef} className="relative inline-flex items-center align-middle">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Explain ${meta.title}`}
        className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
      >
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={meta.title}
          className={`absolute top-[calc(100%+6px)] z-50 w-72 max-w-[85vw] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <strong className="text-sm font-semibold text-[var(--text)]">{meta.title}</strong>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${TYPE_STYLES[meta.type]}`}>
              {meta.type}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-2 leading-relaxed">{meta.meaning}</p>
          <div className="rounded-lg bg-[var(--surface-2)] px-2.5 py-2 text-[11px] text-[var(--text)] font-mono-data leading-snug">
            {meta.calculation}
          </div>
          {meta.source && (
            <div className="text-[11px] text-[var(--text-muted)] mt-2">Source: {meta.source}</div>
          )}
        </div>
      )}
    </span>
  );
};

export const GlossaryDrawer: React.FC<{ onJumpToSection: (sectionId: string) => void }> = ({
  onJumpToSection,
}) => {
  const { glossaryOpen, setGlossaryOpen, viewMode } = useOptimora();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (glossaryOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [glossaryOpen]);

  useEffect(() => {
    if (!glossaryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGlossaryOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [glossaryOpen, setGlossaryOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q),
    );
  }, [query]);

  if (!glossaryOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="Financial and AI Glossary">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => setGlossaryOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-[var(--surface)] border-l border-[var(--border)] h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text)] m-0">Glossary</h2>
          </div>
          <button
            type="button"
            onClick={() => setGlossaryOpen(false)}
            aria-label="Close glossary"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--border)]">
          <label htmlFor="glossary-search" className="sr-only">
            Search glossary terms
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              ref={inputRef}
              id="glossary-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter terms (capex, routing, utilization...)"
              className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <div key={item.term} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <strong className="text-sm font-semibold text-[var(--text)]">{item.term}</strong>
                  <button
                    type="button"
                    onClick={() => {
                      setGlossaryOpen(false);
                      onJumpToSection(item.sectionId);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer bg-transparent border-0 p-0"
                  >
                    <span>{item.sectionLabel}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">{item.definition}</p>
                {viewMode === 'analyst' && item.formula && (
                  <div className="mt-2.5 rounded-lg bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-mono-data text-[var(--text)]">
                    {item.formula}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-10 px-4">
              <p className="text-sm font-medium text-[var(--text)] mb-1">No matching terms found</p>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                Try searching for capex, free cash flow, utilization, payback, depreciation, or routing.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] cursor-pointer"
              >
                Clear filter
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export const CommandPalette: React.FC<{ onJumpToSection: (sectionId: string) => void }> = ({
  onJumpToSection,
}) => {
  const { commandOpen, setCommandOpen, setGlossaryOpen } = useOptimora();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sections = COMMAND_SECTIONS.map((s) => ({
      kind: 'Section' as const,
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      sectionId: s.id,
    }));
    const terms = GLOSSARY_TERMS.map((t) => ({
      kind: 'Term' as const,
      id: `term-${t.term}`,
      title: t.term,
      subtitle: t.definition,
      sectionId: t.sectionId,
    }));
    const combined = [...sections, ...terms];
    if (!q) return combined;
    return combined.filter(
      (i) => i.title.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((idx) => (items.length ? (idx + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((idx) => (items.length ? (idx - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        const chosen = items[selectedIndex];
        setCommandOpen(false);
        onJumpToSection(chosen.sectionId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, items, selectedIndex, setCommandOpen, onJumpToSection]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and jump"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={() => setCommandOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          <label htmlFor="command-search-input" className="sr-only">
            Jump to section or glossary term
          </label>
          <input
            ref={inputRef}
            id="command-search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to any section or search a term (e.g. capex, router, compare)..."
            className="w-full min-h-[52px] bg-transparent border-0 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="Close search"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-2)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
          {items.length > 0 ? (
            items.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    setCommandOpen(false);
                    if (item.kind === 'Term') {
                      onJumpToSection(item.sectionId);
                    } else {
                      onJumpToSection(item.sectionId);
                    }
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text)] truncate">{item.title}</div>
                    <div className="text-xs text-[var(--text-muted)] line-clamp-1">{item.subtitle}</div>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0 mt-0.5">
                    {item.kind}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="py-8 px-4 text-center">
              <p className="text-sm font-medium text-[var(--text)] mb-1">No matching sections or terms</p>
              <p className="text-xs text-[var(--text-muted)] mb-3">Try searching for headroom, router, gates, or payback.</p>
              <button
                type="button"
                onClick={() => {
                  setCommandOpen(false);
                  setGlossaryOpen(true);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] cursor-pointer"
              >
                Open full glossary
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-2)] text-[11px] text-[var(--text-muted)]">
          <span>Use ↑ ↓ and Enter to jump</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};

export const SpotlightTour: React.FC<{ onJumpToSection: (sectionId: string) => void }> = ({
  onJumpToSection,
}) => {
  const { tourActive, tourStep, nextTourStep, prevTourStep, skipTour, viewMode } = useOptimora();
  const current = TOUR_STEPS.find((t) => t.step === tourStep) || TOUR_STEPS[0];

  useEffect(() => {
    if (!tourActive) {
      document.querySelectorAll('.tour-spotlight-target').forEach((el) => {
        el.classList.remove('tour-spotlight-target');
      });
      return;
    }

    document.querySelectorAll('.tour-spotlight-target').forEach((el) => {
      el.classList.remove('tour-spotlight-target');
    });

    onJumpToSection(current.targetId);

    const timer = window.setTimeout(() => {
      const target = document.getElementById(current.targetId);
      if (target) {
        target.classList.add('tour-spotlight-target');
      }
    }, 60);

    return () => {
      window.clearTimeout(timer);
      document.querySelectorAll('.tour-spotlight-target').forEach((el) => {
        el.classList.remove('tour-spotlight-target');
      });
    };
  }, [tourActive, current.targetId, onJumpToSection]);

  if (!tourActive) return null;

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-50 rounded-2xl border border-[var(--accent)] bg-[var(--surface)] p-5 shadow-2xl no-print"
      role="dialog"
      aria-label={`Guided tour step ${tourStep} of 5`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] num">
          60-second tour · Step {tourStep} of 5
        </span>
        <button
          type="button"
          onClick={skipTour}
          className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] bg-transparent border-0 cursor-pointer px-2 py-1"
        >
          Skip
        </button>
      </div>

      <div
        className="h-1.5 w-full rounded-full bg-[var(--surface-2)] overflow-hidden mb-3"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={tourStep}
      >
        <div className="h-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${tourStep * 20}%` }} />
      </div>

      <h3 className="font-serif-display text-lg font-semibold text-[var(--text)] mb-1.5">{current.title}</h3>
      <p className="text-sm text-[var(--text-muted)] mb-4 leading-relaxed">
        {viewMode === 'simple' ? current.plainBody : current.analystBody}
      </p>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={prevTourStep}
          disabled={tourStep === 1}
          className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Back
        </button>
        <button
          type="button"
          onClick={nextTourStep}
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer"
        >
          {tourStep === 5 ? 'Finish tour' : 'Next'}
        </button>
      </div>
    </div>
  );
};
