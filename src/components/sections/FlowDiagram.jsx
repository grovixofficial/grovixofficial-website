import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Calculator, Check, MessageCircle, ScanText } from 'lucide-react';
import Wordmark from '../common/Wordmark';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const inputs = ['Spreadsheets', 'WhatsApp chats', 'Tally', 'SAP Business One (SAP B1)', 'Email', 'Paper invoices'];
const outputs = [
  'GST invoices',
  'Dispatch alerts',
  'Payment reminders',
  'Stock ledgers',
  'Live dashboards',
  'Synced accounts',
];

// The three agents inside Grovix, with what each one does when nothing is running.
const agents = [
  { id: 'document', name: 'Document agent', role: 'Reads invoices and bills', icon: ScanText },
  { id: 'accounts', name: 'Accounts agent', role: 'Keeps ledgers in sync', icon: Calculator },
  { id: 'messaging', name: 'Messaging agent', role: 'Handles WhatsApp and email', icon: MessageCircle },
];

// One job at a time: something arrives, an agent works on it, a result leaves.
const jobs = [
  { from: 'Paper invoices', agent: 'document', doing: 'Reading a paper invoice', to: 'GST invoices', done: 'GST invoice created' },
  { from: 'WhatsApp chats', agent: 'messaging', doing: 'Answering an order query', to: 'Dispatch alerts', done: 'Dispatch alert sent' },
  { from: 'Tally', agent: 'accounts', doing: 'Reconciling ledgers', to: 'Synced accounts', done: 'Accounts synced' },
  { from: 'Spreadsheets', agent: 'document', doing: 'Checking stock rows', to: 'Stock ledgers', done: 'Stock ledger updated' },
  { from: 'Email', agent: 'messaging', doing: 'Finding overdue bills', to: 'Payment reminders', done: 'Reminder sent' },
  { from: 'SAP Business One (SAP B1)', agent: 'accounts', doing: 'Pulling sales orders', to: 'Live dashboards', done: 'Dashboard refreshed' },
];

const chip = 'flow-chip cursor-default rounded-full border border-line bg-surface px-4 py-2 text-[15px] font-medium text-ink';
const DASH = 1.02;
const PULSE = 0.12;
// A pulse waits just before the start of its line and ends just past the end,
// so its rounded cap never shows while it is not travelling.
const REST = PULSE + 0.04;
const END = -1.04;

/**
 * What goes in, the AI agents that work on it, and what comes out.
 *
 * The diagram runs on its own: an input lights up, a pulse carries it to
 * Grovix, one of the agents shows what it is doing, then a pulse carries the
 * result out. On wide screens the connecting lines are measured from the real
 * chip positions and drawn as you scroll; on narrow screens the same content
 * stacks top to bottom and the agents still work through the jobs.
 */
const FlowDiagram = () => {
  const rootRef = useRef(null);
  const [geometry, setGeometry] = useState({ width: 0, height: 0, incoming: [], outgoing: [] });

  useLayoutEffect(() => {
    const root = rootRef.current;

    // Layout position inside the diagram, ignoring any transform in progress.
    const boxOf = (el) => {
      let x = 0;
      let y = 0;
      let node = el;
      while (node && node !== root) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent;
      }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };

    const curve = (x1, y1, x2, y2) => {
      const bend = (x2 - x1) * 0.5;
      const r = (n) => Math.round(n * 10) / 10;
      return `M ${r(x1)} ${r(y1)} C ${r(x1 + bend)} ${r(y1)}, ${r(x2 - bend)} ${r(y2)}, ${r(x2)} ${r(y2)}`;
    };

    const measure = () => {
      const hubEl = root.querySelector('[data-hub]');
      if (!hubEl) return;
      const hub = boxOf(hubEl);
      const hubY = hub.y + hub.h / 2;

      const incoming = [...root.querySelectorAll('[data-in]')].map((el) => {
        const b = boxOf(el);
        return curve(b.x + b.w, b.y + b.h / 2, hub.x, hubY);
      });
      const outgoing = [...root.querySelectorAll('[data-out]')].map((el) => {
        const b = boxOf(el);
        return curve(hub.x + hub.w, hubY, b.x, b.y + b.h / 2);
      });

      const next = { width: root.offsetWidth, height: root.offsetHeight, incoming, outgoing };
      setGeometry((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1024px)' }, (context) => {
        const { motion, wide } = context.conditions;
        if (!motion) return undefined;
        // On wide screens the lines exist only once the chips are measured;
        // this runs again as soon as they are.
        if (wide && !geometry.incoming.length) return undefined;

        const root = rootRef.current;
        const ins = gsap.utils.toArray('[data-in]', root);
        const outs = gsap.utils.toArray('[data-out]', root);
        const rows = gsap.utils.toArray('[data-agent]', root);
        const pulseIn = gsap.utils.toArray('.flow-pulse-in', root);
        const pulseOut = gsap.utils.toArray('.flow-pulse-out', root);
        const live = (el, on) => el && el.setAttribute('data-live', on ? 'true' : 'false');

        // Put an agent to work, mark it finished, or send it back to rest.
        const setAgent = (row, state, text) => {
          const status = row.querySelector('.agent-status');
          row.setAttribute('data-state', state);
          status.textContent = text ?? row.dataset.role;
          if (state !== 'idle') {
            gsap.fromTo(status, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
          }
        };

        const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.2 });
        jobs.forEach((job) => {
          const from = inputs.indexOf(job.from);
          const to = outputs.indexOf(job.to);
          const row = rows.find((el) => el.dataset.agent === job.agent);
          loop.call(live, [ins[from], true]);
          if (pulseIn[from]) {
            loop.fromTo(pulseIn[from], { strokeDashoffset: REST, autoRound: false }, { strokeDashoffset: END, duration: 0.8, ease: 'power1.inOut', autoRound: false });
          }
          loop
            .call(setAgent, [row, 'working', job.doing])
            .to({}, { duration: 1.3 })
            .call(setAgent, [row, 'done', job.done]);
          if (pulseOut[to]) {
            loop.fromTo(
              pulseOut[to],
              { strokeDashoffset: REST, autoRound: false },
              { strokeDashoffset: END, duration: 0.8, ease: 'power1.inOut', autoRound: false },
              '+=0.1'
            );
          }
          loop
            .call(live, [outs[to], true])
            .to({}, { duration: 1 })
            .call(live, [ins[from], false])
            .call(live, [outs[to], false])
            .call(setAgent, [row, 'idle']);
        });

        // Hovering a chip sends its own pulse straight away.
        const fire = (el, path, reverse) => () => {
          live(el, true);
          if (!path) return;
          gsap.fromTo(
            path,
            { strokeDashoffset: reverse ? END : REST, autoRound: false },
            { strokeDashoffset: reverse ? REST : END, duration: 0.7, ease: 'power1.inOut', overwrite: true, autoRound: false }
          );
        };
        const calm = (el) => () => live(el, false);
        const hovers = [
          ...ins.map((el, i) => [el, fire(el, pulseIn[i], false), calm(el)]),
          ...outs.map((el, i) => [el, fire(el, pulseOut[i], true), calm(el)]),
        ];
        hovers.forEach(([el, enter, leave]) => {
          el.addEventListener('pointerenter', enter);
          el.addEventListener('pointerleave', leave);
        });

        // Wide: the lines draw on scroll, and the agents start once they are
        // drawn. Narrow: the agents work whenever the diagram is on screen.
        let drawn = !wide;
        let onScreen = false;
        const sync = () => (drawn && onScreen ? loop.play() : loop.pause());

        if (wide) {
          gsap.set('.flow-path', { strokeDasharray: DASH, strokeDashoffset: DASH, autoRound: false });
          gsap.set('[data-in], [data-out]', { opacity: 0.3 });
          gsap.set('[data-hub]', { scale: 0.94, opacity: 0.45 });

          const track = (self) => {
            drawn = self.progress > 0.98;
            sync();
          };
          gsap
            .timeline({
              scrollTrigger: {
                trigger: root,
                start: 'top 78%',
                end: 'center 55%',
                scrub: 0.6,
                onUpdate: track,
                onRefresh: track,
              },
            })
            .to('[data-in]', { opacity: 1, duration: 0.2, stagger: 0.04 }, 0)
            .to('.flow-path-in', { strokeDashoffset: 0, duration: 0.45, ease: 'none', stagger: 0.04, autoRound: false }, 0.05)
            .to('[data-hub]', { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.5)
            .to('.flow-path-out', { strokeDashoffset: 0, duration: 0.45, ease: 'none', stagger: 0.04, autoRound: false }, 0.7)
            .to('[data-out]', { opacity: 1, duration: 0.2, stagger: 0.04 }, 0.95);
        }

        const watch = new IntersectionObserver(
          ([entry]) => {
            onScreen = entry.isIntersecting;
            sync();
          },
          { threshold: 0.2 }
        );
        watch.observe(root.querySelector('[data-hub]'));

        return () => {
          watch.disconnect();
          loop.kill();
          hovers.forEach(([el, enter, leave]) => {
            el.removeEventListener('pointerenter', enter);
            el.removeEventListener('pointerleave', leave);
          });
          [...ins, ...outs].forEach((el) => el.removeAttribute('data-live'));
          rows.forEach((row) => {
            const status = row.querySelector('.agent-status');
            gsap.killTweensOf(status);
            row.setAttribute('data-state', 'idle');
            status.textContent = row.dataset.role;
            status.removeAttribute('style');
          });
        };
      });
    },
    { scope: rootRef, dependencies: [geometry], revertOnUpdate: true }
  );

  return (
    <figure
      ref={rootRef}
      aria-label="Spreadsheets, WhatsApp chats, Tally, SAP Business One (SAP B1), email and paper invoices flow into Grovix, where a document agent, an accounts agent and a messaging agent turn them into GST invoices, dispatch alerts, payment reminders, stock ledgers, live dashboards and synced accounts."
      className="relative grid grid-cols-1 items-center gap-y-3 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-[clamp(4rem,9vw,9rem)]"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        viewBox={`0 0 ${geometry.width || 1} ${geometry.height || 1}`}
        fill="none"
      >
        {geometry.incoming.map((d, i) => (
          <path key={`in-${i}`} d={d} pathLength="1" className="flow-path flow-path-in stroke-muted/50" strokeWidth="1.5" />
        ))}
        {geometry.outgoing.map((d, i) => (
          <path key={`out-${i}`} d={d} pathLength="1" className="flow-path flow-path-out stroke-accent" strokeWidth="1.5" />
        ))}
        {geometry.incoming.map((d, i) => (
          <path
            key={`pin-${i}`}
            d={d}
            pathLength="1"
            className="flow-pulse-in stroke-accent"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${PULSE} 2`}
            strokeDashoffset={REST}
          />
        ))}
        {geometry.outgoing.map((d, i) => (
          <path
            key={`pout-${i}`}
            d={d}
            pathLength="1"
            className="flow-pulse-out stroke-ink"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${PULSE} 2`}
            strokeDashoffset={REST}
          />
        ))}
      </svg>

      <div>
        <p className="mb-4 text-sm font-semibold text-muted lg:text-right">What you work with today</p>
        <ul className="flex flex-wrap gap-2.5 lg:flex-col lg:items-end lg:gap-3">
          {inputs.map((item) => (
            <li key={item} data-in className={chip}>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="ml-8 h-8 w-px bg-line lg:hidden" />

      <div data-hub className="surface-accent relative rounded-2xl p-5 sm:p-6 lg:w-[20rem]">
        <div className="flex items-baseline justify-between px-2">
          <Wordmark className="text-3xl" />
          <span className="text-sm font-semibold text-muted">AI agents</span>
        </div>

        <ul className="mt-4 space-y-1.5">
          {agents.map(({ id, name, role, icon: Icon }) => (
            <li
              key={id}
              data-agent={id}
              data-role={role}
              data-state="idle"
              className="agent-row flex items-center gap-3 rounded-xl p-2"
            >
              <span className="agent-icon grid h-9 w-9 shrink-0 place-items-center rounded-full">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold leading-tight text-ink">{name}</div>
                {/* Live status: decorative, the agent names carry the meaning. */}
                <div aria-hidden="true" className="mt-0.5 flex h-5 items-center gap-1.5 text-[13px] leading-none text-muted">
                  <span className="agent-status truncate py-0.5">{role}</span>
                  <span className="agent-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <Check className="agent-check h-3.5 w-3.5 shrink-0" strokeWidth={3} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="ml-8 h-8 w-px bg-accent lg:hidden" />

      <div>
        <p className="mb-4 text-sm font-semibold text-muted">What runs on its own</p>
        <ul className="flex flex-wrap gap-2.5 lg:flex-col lg:items-start lg:gap-3">
          {outputs.map((item) => (
            <li key={item} data-out className={chip}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
};

export default FlowDiagram;
