import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, MousePointer2 } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap';
import { FINE, MOTION, STILL } from '../../lib/media';
import { HEADER_OFFSET, scrollToTarget } from '../../lib/scroll';
import { on } from '../../lib/dom';
import TalkButton from '../common/TalkButton';
import { createPixelMark } from '../hero/pixelMark';
import DeskScene, { SCREEN } from '../hero/DeskScene';
import markSprite from '../../assets/grovix-mark-sprite.png';

const clamp01 = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);

// Pointers that share the screen once the wordmark is up: the team and the AI
// working in the same system.
const cursors = [
  { label: 'Accounts', left: '23%', top: '33%', dx: 52, dy: 30, time: 4.2 },
  { label: 'Dispatch', left: '71%', top: '27%', dx: -44, dy: 46, time: 5.1 },
  { label: 'Grovix AI', left: '63%', top: '67%', dx: -66, dy: -34, time: 3.6, ai: true },
];

/**
 * Hero, in one pinned scroll:
 *   1. the Grovix mark assembles out of pixels under the headline
 *   2. the copy leaves, the mark lifts, then breaks apart into the wordmark
 *   3. the whole screen pulls back and turns out to be a display on a desk
 *   4. on the desk, the display opens up into our projects (components/pc):
 *      a label follows the pointer over it, or a button shows on touch screens
 */
const Hero = ({ onOpenContact, onOpenProjects, ready = true }) => {
  const sectionRef = useRef(null);
  const screenRef = useRef(null);
  const worldRef = useRef(null);
  const canvasRef = useRef(null);
  const copyRef = useRef(null);
  const glareRef = useRef(null);
  const followRef = useRef(null);
  const scrimRef = useRef(null);
  const introRef = useRef(null);
  const followOn = useRef(false);
  // What the label by the pointer offers: 'work', 'pc' or nothing.
  const followMode = useRef(null);
  // True once the camera has pulled all the way back to the desk.
  const deskOn = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const screen = screenRef.current;
      const world = worldRef.current;
      const scene = createPixelMark(canvasRef.current);

      const measure = () => {
        scene.resize();
        scene.setTopLimit(copyRef.current.offsetTop + copyRef.current.offsetHeight + 18);
        scene.render(0);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(section);
      observer.observe(copyRef.current);

      const loaded = scene.load(markSprite).then(measure);

      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: MOTION,
          still: STILL,
          fine: FINE,
        },
        (context) => {
          // Reduced motion: the finished mark under the headline, nothing else.
          if (context.conditions.still) {
            scene.state.build = 1;
            loaded.then(() => scene.render(0));
            return undefined;
          }

          const cam = { z: 0 };
          const pointer = { inside: false, overScreen: false };

          // Draw only while the hero is on screen.
          let running = false;
          const tick = (_time, deltaTime) => {
            scene.render(deltaTime / 1000);
            // While the wordmark is up the label offers the work; once the
            // screen sits on the desk, hovering it offers the projects.
            const word = pointer.inside && scene.state.scatter > 0.7 && cam.z < 0.1;
            const pc = pointer.overScreen && deskOn.current;
            const mode = pc ? 'pc' : word ? 'work' : null;
            if (mode !== followMode.current) {
              followMode.current = mode;
              followOn.current = mode === 'work';
              screen.style.cursor = mode ? 'pointer' : '';
              if (mode) followRef.current.dataset.mode = mode;
              gsap.to(followRef.current, { autoAlpha: mode ? 1 : 0, scale: mode ? 1 : 0.7, duration: 0.25 });
            }
          };
          const visibility = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !running) {
              gsap.ticker.add(tick);
              running = true;
            } else if (!entry.isIntersecting && running) {
              gsap.ticker.remove(tick);
              running = false;
            }
          });
          visibility.observe(section);

          // Pointer: pixels move out of the way, and a label follows the
          // pointer while the wordmark is on screen.
          let removePointer = () => {};
          if (context.conditions.fine) {
            const followX = gsap.quickTo(followRef.current, 'x', { duration: 0.35, ease: 'power3' });
            const followY = gsap.quickTo(followRef.current, 'y', { duration: 0.35, ease: 'power3' });
            const onMove = (e) => {
              const box = section.getBoundingClientRect();
              pointer.inside = true;
              pointer.overScreen = screen.contains(e.target);
              followX(e.clientX - box.left);
              followY(e.clientY - box.top);
              if (cam.z < 0.01) scene.setPointer(e.clientX - box.left, e.clientY - box.top);
              else scene.clearPointer();
            };
            const onLeave = () => {
              pointer.inside = false;
              pointer.overScreen = false;
              scene.clearPointer();
            };
            removePointer = on(section, { pointermove: onMove, pointerleave: onLeave });
          }

          // Entrance: headline rises, the mark gathers from loose pixels.
          gsap.set('.hero-title', { yPercent: 108 });
          gsap.set('[data-hero]', { autoAlpha: 0, y: 22 });
          const intro = gsap
            .timeline({ paused: true })
            .to('.hero-title', { yPercent: 0, duration: 1.1, ease: 'power4.out' }, 0.1)
            .to('[data-hero]', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.5)
            .to(scene.state, { build: 1, duration: 2.6, ease: 'power1.inOut' }, 0.2);
          introRef.current = intro;
          loaded.then(() => {
            if (readyRef.current) intro.play();
          });

          // The idle cursors drift on their own loops.
          gsap.utils.toArray('.hero-cursor-drift').forEach((el, i) => {
            gsap.to(el, {
              x: cursors[i].dx,
              y: cursors[i].dy,
              duration: cursors[i].time,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            });
          });

          // Camera pull-back. The screen layer shrinks while the room behind it
          // shrinks at the same rate, so the two stay locked together.
          const applyCam = () => {
            const s = SCREEN ** cam.z;
            const y = -section.offsetHeight * 0.04 * clamp01((cam.z - 1) / 0.3);
            screen.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
            screen.style.borderRadius = `${(7 * clamp01(cam.z * 3)) / s}px`;
            world.style.transform = `translate3d(0, ${y}px, 0) scale(${s / SCREEN})`;
            world.style.visibility = cam.z > 0.002 ? 'visible' : 'hidden';
            deskOn.current = cam.z > 0.92;
            glareRef.current.style.opacity = clamp01(cam.z) * 0.6;
            scrimRef.current.style.opacity = clamp01(cam.z * 2.5);
          };

          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: '+=420%',
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
              },
            })
            .to(copyRef.current, { autoAlpha: 0, y: -70, duration: 1.3, ease: 'power1.in' }, 0)
            .to(scene.state, { lift: 1, duration: 1.9, ease: 'power1.inOut' }, 0.1)
            .to(scene.state, { scatter: 1, duration: 1.7 }, 2.3)
            .fromTo('.hero-letter', { yPercent: 118 }, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07 }, 3.0)
            .fromTo('.hero-cursor', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.15 }, 3.8)
            .to(cam, { z: 1, duration: 3.4, ease: 'power1.inOut', onUpdate: applyCam }, 4.9)
            .to('.hero-cursor', { autoAlpha: 0, duration: 0.35 }, 6.1)
            .to('.hero-wordmark', { autoAlpha: 0, duration: 0.5 }, 6.4)
            .fromTo('.hero-statement', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 6.8)
            .fromTo('.hero-pc', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 7.6)
            .to(cam, { z: 1.32, duration: 1.7, onUpdate: applyCam }, 8.3);

          return () => {
            visibility.disconnect();
            removePointer();
            if (running) gsap.ticker.remove(tick);
            introRef.current = null;
            followOn.current = false;
            followMode.current = null;
            deskOn.current = false;
            screen.style.cssText = '';
            world.style.cssText = '';
            glareRef.current.style.opacity = '';
            scrimRef.current.style.opacity = '';
          };
        }
      );

      return () => observer.disconnect();
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    if (ready) introRef.current?.play();
  }, [ready]);

  // Opens the computer, which starts from wherever this screen is now.
  const openProjects = () => onOpenProjects?.(() => screenRef.current?.getBoundingClientRect());

  // On the desk, a click on the screen opens the projects. While the wordmark
  // is up, a click anywhere on the screen goes to the work.
  const handleScreenClick = () => {
    if (deskOn.current) {
      openProjects();
      return;
    }
    if (!followOn.current) return;
    const target = document.querySelector('#work');
    if (!scrollToTarget(target, { offset: HEADER_OFFSET })) target?.scrollIntoView();
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      data-surface="dark"
      data-header="clear"
      className="surface-dark relative h-[100svh] min-h-[600px] overflow-hidden"
    >
      {/* The room. Hidden until the camera starts to pull back. */}
      <div
        ref={worldRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute -inset-[30%] will-change-transform"
      >
        <DeskScene />
      </div>

      {/* The screen: everything the hero shows before the pull-back. */}
      <div
        ref={screenRef}
        onClick={handleScreenClick}
        className="absolute inset-0 overflow-hidden bg-page will-change-transform"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <div
          ref={copyRef}
          className="container-page relative flex flex-col items-center pt-24 text-center sm:pt-28"
        >
          <div className="overflow-hidden pb-[0.12em]">
            <h1 className="hero-title mx-auto max-w-[900px] font-display text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-6xl xl:text-[4.25rem]">
              AI that takes manual work off your team.
            </h1>
          </div>
          <p data-hero className="lede mx-auto mt-4 max-w-[46ch] sm:mt-5">
            Grovix builds AI workflows, WhatsApp automation and custom ERP software around the way your business
            already runs.
          </p>
          <div data-hero className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
            <TalkButton onClick={onOpenContact} className="btn btn-primary" />
            <a href="#work" className="btn btn-secondary">
              <span className="btn-roll">
                <span>See our work</span>
              </span>
            </a>
          </div>
        </div>

        {/* Wordmark and the shared cursors */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
          <div className="hero-wordmark absolute inset-0 grid place-items-center">
            <div className="flex items-baseline overflow-hidden pb-[0.22em] font-brand text-[clamp(4.5rem,15vw,12rem)] font-extrabold leading-none tracking-[-0.045em] text-ink">
              {'grovix'.split('').map((letter, i) => (
                <span key={i} className="hero-letter inline-block">
                  {letter}
                </span>
              ))}
              <span className="hero-letter ml-[0.07em] inline-flex h-[1em] items-end">
                <span className="h-[0.2em] w-[0.2em] rounded-full bg-accent" />
              </span>
            </div>
          </div>

          {cursors.map((cursor) => (
            <div key={cursor.label} className="hero-cursor invisible absolute" style={{ left: cursor.left, top: cursor.top }}>
              <div className="hero-cursor-drift flex items-start">
                <MousePointer2
                  className={`h-4 w-4 ${cursor.ai ? 'fill-accent text-accent' : 'fill-ink text-ink'}`}
                  strokeWidth={1.5}
                />
                <span
                  className={`ml-1 mt-3 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                    cursor.ai ? 'bg-accent text-on-accent' : 'bg-surface text-ink ring-1 ring-line'
                  }`}
                >
                  {cursor.label}
                </span>
              </div>
            </div>
          ))}

          <p className="hero-statement invisible absolute inset-0 grid place-items-center px-[10%] text-center font-display text-[clamp(2rem,5.4vw,4.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
            <span className="max-w-[17ch]">Your business shouldn't depend on repetitive work.</span>
          </p>
        </div>

        {/* The way into the computer on touch screens and from the keyboard.
            Sized for the screen layer, which is drawn at about 0.4 by then. */}
        <div className="hero-pc invisible absolute inset-x-0 bottom-[17%] flex justify-center motion-reduce:hidden">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openProjects();
            }}
            className="hero-pc-btn inline-flex items-center gap-[0.35em] rounded-full bg-accent px-[0.95em] py-[0.5em] text-[clamp(1.75rem,2.6vw,2.4rem)] font-semibold text-on-accent focus-visible:outline focus-visible:outline-[6px] focus-visible:outline-offset-[6px] focus-visible:outline-accent-ink"
          >
            View projects
            <ArrowUpRight className="h-[1em] w-[1em]" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        {/* Light catching the glass once it reads as a display */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ background: 'linear-gradient(118deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 32%, transparent 46%)' }}
        />
      </div>

      {/* Keeps the header readable against the bright window */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-0"
        style={{ background: 'linear-gradient(180deg, rgba(11,15,40,0.72) 0%, rgba(11,15,40,0) 100%)' }}
      />

      {/* Label that trails the pointer: the work while the wordmark is
          showing, the projects while it is over the screen on the desk */}
      <div ref={followRef} aria-hidden="true" data-mode="work" className="group pointer-events-none invisible absolute left-0 top-0 z-10">
        <span className="ml-4 mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-[13px] font-semibold text-on-accent">
          <span className="group-data-[mode=pc]:hidden">See our work</span>
          <span className="hidden group-data-[mode=pc]:inline">View projects</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
        </span>
      </div>
    </section>
  );
};

export default Hero;
