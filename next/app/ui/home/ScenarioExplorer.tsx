'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { ArrowRight } from '@/app/ui/icons';
import { LENS_ON_DARK, LENS_ON_LIGHT } from './utils';

interface Scenario {
  name: string;
  legal: string;
  financial: string;
  tax: string;
  outcome: string;
}

interface ScenarioExplorerProps {
  scenarios: Scenario[];
  lenses: string[];
  lensesAlt: string[];
  outcomeLabel: string;
  hint: string;
}

const LENS_KEYS = ['legal', 'financial', 'tax'] as const;
const AUTOPLAY_MS = 7000;

const pad = (n: number) => String(n).padStart(2, '0');
const stagger = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const getServerReducedMotion = () => true; // no autoplay in the server render

/** Three overlapping circles with one (or all) of them filled. */
function MiniVenn({ highlight, dark = false }: { highlight: number | 'all'; dark?: boolean }) {
  const colors = dark ? LENS_ON_DARK : LENS_ON_LIGHT;
  const centers = [
    [18, 12.5],
    [22.8, 20.8],
    [13.2, 20.8],
  ];
  return (
    <svg viewBox="0 0 36 34" aria-hidden="true" className="size-10 shrink-0">
      {centers.map(([cx, cy], i) => {
        const on = highlight === 'all' || highlight === i;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r="8.5"
            fill={on ? colors[i] : 'none'}
            fillOpacity={highlight === 'all' ? 0.7 : 0.92}
            stroke={colors[i]}
            strokeOpacity={on ? 1 : 0.45}
            strokeWidth="1.2"
            style={highlight === 'all' ? { mixBlendMode: dark ? 'screen' : 'multiply' } : undefined}
          />
        );
      })}
    </svg>
  );
}

/**
 * Tabs of business scenarios; each shows what the legal, financial and tax
 * lenses contribute. Auto-advances until the visitor interacts.
 */
export default function ScenarioExplorer({
  scenarios,
  lenses,
  lensesAlt,
  outcomeLabel,
  hint,
}: ScenarioExplorerProps) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.3,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // On small screens the tabs scroll sideways: keep the active one in view
  // without scrolling the page itself.
  useEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: 'smooth',
    });
  }, [active]);

  const select = (index: number, moveFocus = false) => {
    const next = (index + scenarios.length) % scenarios.length;
    setActive(next);
    setAutoplay(false);
    if (moveFocus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const targets: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowDown: active + 1,
      ArrowLeft: active - 1,
      ArrowUp: active - 1,
      Home: 0,
      End: scenarios.length - 1,
    };
    if (e.key in targets) {
      e.preventDefault();
      select(targets[e.key], true);
    }
  };

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  const running = autoplay && !reducedMotion;
  const paused = hovered || focused || !inView;

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      {/* Tabs. min-w-0 lets the sideways-scrolling list shrink to the screen. */}
      <div className="min-w-0 lg:col-span-4">
        <p className="mb-4 text-sm text-slate-500">{hint}</p>
        <div
          ref={listRef}
          role="tablist"
          className="relative -mx-6 flex snap-x gap-2 overflow-x-auto px-6 pb-2 scrollbar-none lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {scenarios.map((scenario, i) => {
            const selected = i === active;
            return (
              <button
                key={scenario.name}
                ref={el => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={selected}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={onKeyDown}
                className={`group relative flex shrink-0 snap-start items-center gap-4 overflow-hidden rounded-2xl px-5 py-4 text-left transition duration-300 ${
                  selected
                    ? 'bg-white text-brand-950 shadow-lg shadow-brand-900/5 ring-1 ring-brand-100'
                    : 'text-slate-500 hover:bg-white/70 hover:text-brand-900'
                }`}
              >
                <span
                  className={`font-mono text-xs transition ${selected ? 'text-brand-700' : 'text-brand-400'}`}
                >
                  {pad(i + 1)}
                </span>
                <span className="whitespace-nowrap text-[15px] font-medium lg:text-base">
                  {scenario.name}
                </span>
                <ArrowRight
                  className={`ml-auto hidden size-4 shrink-0 text-brand-700 transition duration-300 lg:block ${
                    selected ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                  }`}
                />
                {selected && running && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-linear-to-r from-brand-700 to-brand-400"
                    style={{
                      animation: `progress ${AUTOPLAY_MS}ms linear forwards`,
                      animationPlayState: paused ? 'paused' : 'running',
                    }}
                    onAnimationEnd={() => setActive(current => (current + 1) % scenarios.length)}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Panels are stacked in one grid cell so the card keeps the height of the tallest. */}
      <div className="grid min-w-0 grid-cols-1 lg:col-span-8">
        {scenarios.map((scenario, i) => {
          const selected = i === active;
          return (
            <div
              key={scenario.name}
              role="tabpanel"
              id={`${id}-panel-${i}`}
              aria-labelledby={`${id}-tab-${i}`}
              tabIndex={selected ? 0 : -1}
              inert={!selected}
              data-active={selected || undefined}
              className={`scenario-panel col-start-1 row-start-1 ${selected ? 'visible' : 'invisible'}`}
            >
              <div className="flex h-full flex-col rounded-4xl bg-white p-6 shadow-xl shadow-brand-900/5 ring-1 ring-brand-100 sm:p-10">
                <div className="stagger flex items-start justify-between gap-6">
                  <h3 className="heading text-3xl text-brand-950 sm:text-4xl">{scenario.name}</h3>
                  <span className="mt-2 shrink-0 font-mono text-xs text-brand-400">
                    {pad(i + 1)} / {pad(scenarios.length)}
                  </span>
                </div>

                <ul className="mt-6 flex-1 divide-y divide-dashed divide-brand-100">
                  {LENS_KEYS.map((key, j) => (
                    <li
                      key={key}
                      className="stagger grid gap-3 py-5 sm:grid-cols-[11rem_1fr] sm:gap-8"
                      style={stagger(90 * (j + 1))}
                    >
                      <div className="flex items-center gap-3">
                        <MiniVenn highlight={j} />
                        <div className="leading-tight">
                          <p className="font-semibold text-brand-950">{lenses[j]}</p>
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-brand-400">
                            {lensesAlt[j]}
                          </p>
                        </div>
                      </div>
                      <p className="text-[15px] leading-7 text-slate-600">{scenario[key]}</p>
                    </li>
                  ))}
                </ul>

                <div
                  className="stagger mt-4 flex items-center gap-5 rounded-2xl bg-linear-to-r from-brand-900 to-brand-700 px-6 py-5 text-white"
                  style={stagger(400)}
                >
                  <MiniVenn highlight="all" dark />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brand-300">
                      {outcomeLabel}
                    </p>
                    <p className="heading mt-1 text-xl sm:text-2xl">{scenario.outcome}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
