import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronUp, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { prefersStill } from '../../lib/media';
import { PROJECTS } from '../../config/projects';
import { METAL } from '../hero/DeskScene';
import CoverImage from '../common/CoverImage';
import useEscapeKey from '../../hooks/useEscapeKey';
import useScrollLock from '../../hooks/useScrollLock';
import { PERIODS, Segmented, Switch } from './ui';
import Neeta, { PANELS as neetaPanels } from './dashboards/Neeta';
import BillGenie, { PANELS as billgeniePanels } from './dashboards/BillGenie';
import Tally, { PANELS as tallyPanels } from './dashboards/Tally';
import Invoice, { PANELS as invoicePanels } from './dashboards/Invoice';

/**
 * The computer on the desk in the hero, opened up.
 *
 * Opening: the display lifts off the desk and grows towards the visitor (its
 * screen starts exactly over the one in the hero), boots, and shows the
 * projects that have a dashboard as apps. Each app is a working dashboard on sample data, and its
 * Customize panel shows, hides and reorders panels and switches the screen
 * between light and dark. Those choices are kept on this device.
 *
 * Closing (the cross, Escape, or a click outside) runs the same move back.
 * With reduced motion everything appears and goes without moving.
 */

const APPS = {
  neeta: { Dashboard: Neeta, panels: neetaPanels },
  billgenie: { Dashboard: BillGenie, panels: billgeniePanels },
  tally: { Dashboard: Tally, panels: tallyPanels },
  invoice: { Dashboard: Invoice, panels: invoicePanels },
};
// A project without a dashboard here is left off this screen.
const OPENABLE = PROJECTS.filter((p) => APPS[p.id]);

// ---------------------------------------------------------------------------
// Saved choices, per app.

const STORE = 'grovix-pc-v1';
const defaults = (id) => ({
  layout: APPS[id].panels.map((p) => ({ id: p.id, on: true })),
  theme: 'light',
  period: 'week',
});

// Keeps the saved order for panels that still exist and adds any new ones.
const withDefaults = (id, saved) => {
  const base = defaults(id);
  if (!saved) return base;
  const known = new Set(base.layout.map((p) => p.id));
  const kept = (saved.layout || []).filter((p) => known.has(p.id));
  const missing = base.layout.filter((p) => !kept.some((k) => k.id === p.id));
  return {
    layout: [...kept, ...missing],
    theme: saved.theme === 'dark' ? 'dark' : 'light',
    period: PERIODS.some((p) => p.value === saved.period) ? saved.period : base.period,
  };
};

const readStore = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
};

const usePrefs = () => {
  const [all, setAll] = useState(readStore);
  const get = (id) => withDefaults(id, all[id]);
  const set = (id, patch) =>
    setAll((prev) => {
      const next = { ...prev, [id]: { ...withDefaults(id, prev[id]), ...patch } };
      try {
        localStorage.setItem(STORE, JSON.stringify(next));
      } catch {
        // Private browsing: the choices still hold until the page closes.
      }
      return next;
    });
  const reset = (id) => set(id, defaults(id));
  return { get, set, reset };
};

// ---------------------------------------------------------------------------
// Sizes. The screen keeps the proportions of the browser window, the same as
// the screen in the hero, so the move between the two is a plain scale.

const BEZEL = 10;
const STAND = 64; // height of the stand under the display on wide screens

const measureScreen = () => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const wide = vw > vh && vw >= 768;
  const room = wide ? vh - STAND - BEZEL * 2 - 28 : vh - BEZEL * 2 - 20;
  const k = Math.min(wide ? 0.86 : 0.95, 1320 / vw, room / vh, (vw - BEZEL * 2 - 16) / vw);
  return { width: Math.round(vw * k), height: Math.round(vh * k), wide };
};

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

const time = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

// ---------------------------------------------------------------------------

const Computer = ({ onClose, getOrigin }) => {
  const backdropRef = useRef(null);
  const monitorRef = useRef(null);
  const screenRef = useRef(null);
  const areaRef = useRef(null);
  const appRef = useRef(null);
  const tileRefs = useRef({});
  const customizeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const standRef = useRef(null);
  const closing = useRef(false);

  const [size, setSize] = useState(measureScreen);
  const [stage, setStage] = useState(() => (prefersStill() ? 'home' : 'boot'));
  const [appId, setAppId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [clock, setClock] = useState(time);
  const prefs = usePrefs();

  useScrollLock(true);

  // Hand the focus back to whatever opened the computer.
  useEffect(() => {
    const opener = document.activeElement;
    monitorRef.current.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onResize = () => setSize(measureScreen());
    window.addEventListener('resize', onResize);
    const tick = setInterval(() => setClock(time()), 20000);
    return () => {
      window.removeEventListener('resize', onResize);
      clearInterval(tick);
    };
  }, []);

  // The transform that puts the screen exactly over the one in the hero.
  const fromDesk = () => {
    const origin = getOrigin?.();
    const monitor = monitorRef.current;
    if (!origin || !origin.width) return null;
    gsap.set(monitor, { clearProps: 'transform' });
    const m = monitor.getBoundingClientRect();
    const s = screenRef.current.getBoundingClientRect();
    const scale = origin.width / s.width;
    return {
      x: origin.left - m.left - (s.left - m.left) * scale,
      y: origin.top - m.top - (s.top - m.top) * scale,
      scale,
      transformOrigin: '0 0',
    };
  };

  // Opening move.
  useLayoutEffect(() => {
    if (prefersStill()) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      return undefined;
    }
    const start = fromDesk();
    const tl = gsap.timeline();
    tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0);
    if (start) {
      tl.fromTo(monitorRef.current, start, { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'expo.inOut' }, 0);
      // The desk has its own stand under the small screen; this one comes in
      // once the display has lifted clear of it.
      if (standRef.current) tl.fromTo(standRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.5);
    } else {
      tl.fromTo(monitorRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0);
    }
    return () => tl.kill();
    // Runs once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Boot: the wordmark and a loading line, then the projects.
  useEffect(() => {
    if (stage !== 'boot') return undefined;
    const timer = setTimeout(() => setStage('home'), 1700);
    return () => clearTimeout(timer);
  }, [stage]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (prefersStill()) {
      gsap.to(backdropRef.current, { opacity: 0, duration: 0.15, onComplete: onClose });
      return;
    }
    const end = fromDesk();
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(backdropRef.current, { opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.25);
    if (end) {
      tl.fromTo(monitorRef.current, { x: 0, y: 0, scale: 1, transformOrigin: '0 0' }, { ...end, duration: 0.8, ease: 'expo.inOut' }, 0);
      if (standRef.current) tl.to(standRef.current, { opacity: 0, duration: 0.3 }, 0.1);
    } else {
      tl.to(monitorRef.current, { y: 40, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0);
    }
    // fromDesk reads the live layout; its helper is stable for this mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  // Opening an app: its window grows out of the tile that was clicked.
  const tileBox = (id) => {
    const tile = tileRefs.current[id];
    const area = areaRef.current;
    if (!tile || !area) return null;
    const t = tile.getBoundingClientRect();
    const a = area.getBoundingClientRect();
    return `inset(${t.top - a.top}px ${a.right - t.right}px ${a.bottom - t.bottom}px ${t.left - a.left}px round 16px)`;
  };

  const openApp = (id) => {
    const from = prefersStill() ? null : tileBox(id);
    setAppId(id);
    setCustomizing(false);
    setLoading(!prefersStill());
    requestAnimationFrame(() => {
      const app = appRef.current;
      if (!app) return;
      if (from) {
        gsap.fromTo(app, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.7, ease: 'expo.out', clearProps: 'clipPath' });
      }
      app.querySelector('[data-app-start]')?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(timer);
  }, [loading]);

  const closeApp = () => {
    const id = appId;
    const back = () => {
      setAppId(null);
      setCustomizing(false);
      requestAnimationFrame(() => tileRefs.current[id]?.focus({ preventScroll: true }));
    };
    const to = prefersStill() ? null : tileBox(id);
    if (!to) {
      back();
      return;
    }
    gsap.to(appRef.current, { clipPath: to, duration: 0.5, ease: 'expo.inOut', onComplete: back });
  };

  const openCustomize = () => {
    setCustomizing(true);
    requestAnimationFrame(() => drawerRef.current?.querySelector(FOCUSABLE)?.focus({ preventScroll: true }));
  };
  const closeCustomize = () => {
    setCustomizing(false);
    customizeButtonRef.current?.focus({ preventScroll: true });
  };

  useEscapeKey(true, () => {
    if (customizing) closeCustomize();
    else close();
  });

  // Keep Tab inside the computer while it is open.
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...monitorRef.current.querySelectorAll(FOCUSABLE)].filter(
      (el) => el.getClientRects().length && !el.closest('[inert]')
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === monitorRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const app = appId ? APPS[appId] : null;
  const project = appId ? PROJECTS.find((p) => p.id === appId) : null;
  const pref = appId ? prefs.get(appId) : null;

  const move = (index, by) => {
    const layout = [...pref.layout];
    const to = index + by;
    if (to < 0 || to >= layout.length) return;
    [layout[index], layout[to]] = [layout[to], layout[index]];
    prefs.set(appId, { layout });
  };

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ paddingBottom: size.wide ? STAND : 0 }}
    >
      <div ref={backdropRef} aria-hidden="true" className="absolute inset-0 bg-[#05070D]/85" />

      <div
        ref={monitorRef}
        role="dialog"
        aria-modal="true"
        aria-label="Grovix projects"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="relative will-change-transform focus:outline-none"
      >
        {/* The display: bezel round the screen. */}
        <div
          className="relative rounded-[18px] bg-[#0A0B0F] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
          style={{ padding: BEZEL }}
        >
          <div
            ref={screenRef}
            className="surface-dark relative flex flex-col overflow-hidden rounded-[9px] bg-page text-ink"
            style={{ width: size.width, height: size.height }}
          >
            {/* Top bar of the screen */}
            <div className="relative z-20 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line bg-sunken px-3.5 sm:px-4">
              <span className="font-brand text-[17px] font-extrabold tracking-[-0.04em] text-ink">
                grovix<span className="text-accent-ink">.</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-muted">{clock}</span>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close the projects"
                  className="grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-line hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </span>
            </div>

            <div ref={areaRef} className="relative min-h-0 flex-1">
              {/* Boot */}
              {stage === 'boot' && (
                <div className="pc-boot absolute inset-0 z-10 grid place-items-center bg-page" aria-live="polite">
                  <div className="flex flex-col items-center">
                    <span className="pc-boot-mark font-brand text-[clamp(2.5rem,7vw,4.5rem)] font-extrabold leading-none tracking-[-0.045em] text-ink">
                      grovix<span className="text-accent-ink">.</span>
                    </span>
                    <span className="pc-boot-bar mt-6 block h-[3px] w-40 overflow-hidden rounded-full bg-line" />
                    <span className="sr-only">Starting up</span>
                  </div>
                </div>
              )}

              {/* Home: the projects that open */}
              {stage === 'home' && (
                <div
                  inert={appId ? true : undefined}
                  data-lenis-prevent
                  className="absolute inset-0 flex flex-col overflow-y-auto px-4 py-5 sm:px-8 sm:py-8"
                >
                  <div className="mx-auto w-full max-w-[60rem] sm:my-auto">
                    <h2 className="pc-rise font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[2rem]" style={{ '--i': 0 }}>
                      Our projects
                    </h2>
                    <p className="pc-rise mt-1.5 max-w-[46ch] text-[14px] text-muted" style={{ '--i': 1 }}>
                      Open one and use it. Change what it shows with Customize. Everything inside runs on sample data.
                    </p>
                    <ul className="mt-5 grid gap-3 sm:mt-7 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                      {OPENABLE.map((p, i) => (
                        <li key={p.id} className="pc-rise" style={{ '--i': i + 2 }}>
                          <button
                            type="button"
                            ref={(el) => {
                              tileRefs.current[p.id] = el;
                            }}
                            onClick={() => openApp(p.id)}
                            className="pc-tile group grid w-full grid-cols-[5.5rem_1fr] items-center gap-3.5 rounded-2xl border border-line bg-surface p-2.5 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent-ink/60 sm:grid-cols-1 sm:items-stretch sm:p-3"
                          >
                            <span className="block aspect-square overflow-hidden rounded-xl bg-sunken sm:aspect-[16/8] lg:aspect-[4/3]">
                              <CoverImage
                                project={p}
                                alt=""
                                sizes="(min-width: 640px) 22rem, 6rem"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                              />
                            </span>
                            <span className="flex min-w-0 items-end justify-between gap-3 sm:px-1 sm:pb-1">
                              <span className="min-w-0">
                                <span className="block text-[12.5px] font-medium text-muted">{p.category}</span>
                                <span className="mt-0.5 block text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-base">
                                  {p.title}
                                </span>
                              </span>
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-300 group-hover:rotate-45">
                                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* An open app */}
              {app && (
                <div
                  ref={appRef}
                  className={`${pref.theme === 'dark' ? 'surface-dark' : 'surface-light'} absolute inset-0 z-10 flex flex-col bg-page text-ink`}
                >
                  <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-3 py-2.5 sm:px-5">
                    <button
                      type="button"
                      data-app-start
                      onClick={closeApp}
                      className="inline-flex items-center gap-1 rounded-full py-1 pl-1 pr-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-sunken hover:text-ink"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">All projects</span>
                      <span className="sm:hidden">Back</span>
                    </button>
                    <div className="mr-auto min-w-0 flex-1">
                      <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">{project.title}</h2>
                      <p className="hidden text-xs text-muted sm:block">{project.category}, sample data</p>
                    </div>
                    {/* Phones: the controls take a row of their own. */}
                    <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
                      <Segmented label="Period" options={PERIODS} value={pref.period} onChange={(period) => prefs.set(appId, { period })} small />
                      <button
                        ref={customizeButtonRef}
                        type="button"
                        onClick={() => (customizing ? closeCustomize() : openCustomize())}
                        aria-expanded={customizing}
                        aria-controls="pc-customize"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-page px-3 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:border-ink/30"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                        Customize
                      </button>
                    </div>
                  </div>

                  <div className="relative min-h-0 flex-1 overflow-hidden">
                    <div data-lenis-prevent className="absolute inset-0 overflow-y-auto p-3 sm:p-5" inert={customizing ? true : undefined}>
                      {loading ? (
                        <div aria-hidden="true" className="grid gap-3">
                          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                            {[0, 1, 2, 3].map((n) => (
                              <div key={n} className="pc-skeleton h-[5.25rem] rounded-2xl" />
                            ))}
                          </div>
                          <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
                            <div className="pc-skeleton h-72 rounded-2xl" />
                            <div className="pc-skeleton h-72 rounded-2xl" />
                          </div>
                        </div>
                      ) : (
                        <app.Dashboard key={appId} layout={pref.layout} period={pref.period} />
                      )}
                    </div>

                    {/* Customize */}
                    <div
                      aria-hidden="true"
                      onClick={closeCustomize}
                      className={`absolute inset-0 z-10 bg-[#05070D]/30 transition-opacity duration-300 ${
                        customizing ? 'opacity-100' : 'pointer-events-none opacity-0'
                      }`}
                    />
                    <aside
                      ref={drawerRef}
                      id="pc-customize"
                      aria-label="Customize this dashboard"
                      inert={customizing ? undefined : true}
                      data-open={customizing}
                      data-lenis-prevent
                      className="pc-drawer absolute inset-y-0 right-0 z-20 flex w-[min(20rem,100%)] flex-col overflow-y-auto border-l border-line bg-surface p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-[15px] font-semibold text-ink">Customize</h3>
                        <button
                          type="button"
                          onClick={closeCustomize}
                          aria-label="Close Customize"
                          className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-5 text-xs font-medium text-muted">Panels, in order</p>
                      <ul className="mt-2 space-y-1.5">
                        {pref.layout.map((p, i) => {
                          const title = app.panels.find((x) => x.id === p.id)?.title;
                          return (
                            <li key={p.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-page px-2.5 py-2">
                              <Switch
                                checked={p.on}
                                onChange={(on) =>
                                  prefs.set(appId, { layout: pref.layout.map((x) => (x.id === p.id ? { ...x, on } : x)) })
                                }
                                label={`Show ${title}`}
                              />
                              <span className={`min-w-0 flex-1 truncate text-[13px] ${p.on ? 'text-ink' : 'text-muted'}`}>{title}</span>
                              <span className="flex">
                                <button
                                  type="button"
                                  onClick={() => move(i, -1)}
                                  disabled={i === 0}
                                  aria-label={`Move ${title} up`}
                                  className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink disabled:opacity-30"
                                >
                                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => move(i, 1)}
                                  disabled={i === pref.layout.length - 1}
                                  aria-label={`Move ${title} down`}
                                  className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink disabled:opacity-30"
                                >
                                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                      <p className="mt-6 text-xs font-medium text-muted">Screen</p>
                      <div className="mt-2">
                        <Segmented
                          label="Screen colours"
                          options={[
                            { value: 'light', label: 'Light' },
                            { value: 'dark', label: 'Dark' },
                          ]}
                          value={pref.theme}
                          onChange={(theme) => prefs.set(appId, { theme })}
                        />
                      </div>

                      <div className="mt-auto pt-6">
                        <button
                          type="button"
                          onClick={() => prefs.reset(appId)}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Back to the default layout
                        </button>
                        <p className="mt-2 text-xs text-muted">Your choices are saved on this device.</p>
                      </div>
                    </aside>
                  </div>
                </div>
              )}
            </div>

            {/* Light across the glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30"
              style={{ background: 'linear-gradient(118deg, rgba(255,255,255,0.05) 0%, transparent 30%)' }}
            />
          </div>
        </div>

        {/* Stand, on wide screens */}
        {size.wide && (
          <div ref={standRef} aria-hidden="true" className="absolute left-1/2 top-full flex -translate-x-1/2 flex-col items-center">
            <div className="w-24" style={{ height: STAND - 10, background: METAL }} />
            <div className="h-2.5 w-64 rounded-[40%/100%]" style={{ background: METAL }} />
          </div>
        )}
      </div>
    </div>
  );
};

const ProjectPC = ({ isOpen, onClose, getOrigin }) =>
  isOpen ? <Computer onClose={onClose} getOrigin={getOrigin} /> : null;

export default ProjectPC;
