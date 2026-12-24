import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { drawLandscape } from './pixelLandscape';

/**
 * The room the hero zooms out into: a display on a desk in front of a window.
 *
 * The scene fills a "world" box that is WORLD times the size of the viewport
 * and shares its centre. At world scale 1 the display's screen is SCREEN times
 * the viewport, so the hero's own full-screen layer can shrink into it exactly.
 * In portrait the same screen is framed as a phone on a dock.
 *
 * The keyboard and mouse on the desk answer the visitor: a key goes down when
 * it is clicked or when the matching key is typed, and the mouse follows the
 * pointer and clicks along with it.
 */
export const WORLD = 1.6;
export const SCREEN = 0.42;

const F = (SCREEN / WORLD) * 100; // screen size as % of the world box
const EDGE = 50 - F / 2; // left / top of the screen
const FOOT = 50 + F / 2; // bottom of the screen
const DESK = 69.5; // top of the desk surface

const books = [
  [29.2, 0.8, 6.4, '#2F4FD2'],
  [30.1, 0.6, 7.2, '#E9E5DA'],
  [30.8, 0.9, 5.8, '#A49C8D'],
  [31.8, 0.5, 6.9, '#1E2A5E'],
  [32.4, 0.8, 7.4, '#5C7BEA'],
  [33.3, 0.7, 6.1, '#E9E5DA'],
  [34.1, 0.6, 6.8, '#3A4152'],
  [34.8, 0.9, 7.1, '#2F4FD2'],
  [35.8, 0.6, 5.6, '#C9C2B2'],
  [61.5, 0.8, 6.9, '#E9E5DA'],
  [62.4, 0.6, 6.2, '#2F4FD2'],
  [63.1, 0.9, 7.3, '#3A4152'],
  [64.1, 0.6, 6.6, '#A49C8D'],
  [64.8, 0.7, 5.9, '#5C7BEA'],
  [65.6, 0.9, 7.0, '#1E2A5E'],
];

// Brushed aluminium, for the stand here and on the opened-up computer.
export const METAL = 'linear-gradient(90deg, #A6ABB6 0%, #E4E6EA 45%, #C6C9D1 100%)';

// Keyboard rows by KeyboardEvent.code, so a typed key presses the key in the
// same place on the desk. Any other key presses one picked from its code.
const WIDE = { Tab: 1.5, Backspace: 1.5, CapsLock: 1.8, Enter: 1.8, ShiftLeft: 2.2, ShiftRight: 2.2, Space: 6 };
const rows = [
  ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'Backspace'],
  ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Enter'],
  ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'Space', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'ShiftRight'],
];
const codes = rows.flat();

const keyClass =
  'h-full cursor-pointer rounded-[2px] bg-[#FBFAF7] shadow-[0_1px_0_rgba(30,34,48,0.3)] transition-[background-color,transform,box-shadow] duration-300 data-[down=true]:translate-y-px data-[down=true]:bg-[#2F4FD2] data-[down=true]:shadow-none data-[down=true]:duration-75';

const DeskScene = () => {
  const rootRef = useRef(null);
  const skyRef = useRef(null);
  const mouseRef = useRef(null);

  useEffect(() => {
    const canvas = skyRef.current;
    const draw = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const width = box.width < box.height ? 200 : 420;
      drawLandscape(canvas, { width, height: Math.round((width * box.height) / box.width), horizon: 0.72, theme: 'day' });
    };
    // Out of sight until the camera pulls back, so draw it in a spare moment.
    const later = window.requestIdleCallback ?? setTimeout;
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const pending = later(draw);
    // Only the orientation changes the picture's proportions.
    const media = window.matchMedia('(orientation: portrait)');
    media.addEventListener('change', draw);
    return () => {
      cancel(pending);
      media.removeEventListener('change', draw);
    };
  }, []);

  // Keyboard and mouse on the desk.
  useEffect(() => {
    const root = rootRef.current;
    const section = root.closest('section');
    const mouse = mouseRef.current;
    const keys = new Map([...root.querySelectorAll('[data-key]')].map((el) => [el.dataset.key, el]));

    // Only while the room is showing: the hero keeps it hidden until the
    // camera pulls back, and it scrolls away with the hero afterwards.
    let inView = false;
    const watch = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    watch.observe(section);
    const showing = () => inView && getComputedStyle(root).visibility === 'visible';

    const keyFor = (code) => {
      if (keys.has(code)) return keys.get(code);
      let sum = 0;
      for (let i = 0; i < code.length; i += 1) sum += code.charCodeAt(i) * (i + 1);
      return keys.get(codes[sum % codes.length]);
    };
    const set = (el, down) => el && el.setAttribute('data-down', down ? 'true' : 'false');
    const releaseAll = () => {
      keys.forEach((el) => set(el, false));
      set(mouse, false);
    };

    // Typing on the real keyboard.
    const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || !showing()) return;
      set(keyFor(e.code), true);
    };
    const onKeyUp = (e) => set(keyFor(e.code), false);

    // Clicking a key on the desk.
    let held = null;
    const onPress = (e) => {
      const key = e.target.closest('[data-key]');
      if (showing()) set(mouse, true);
      if (!key) return;
      held = key;
      set(key, true);
    };
    const onRelease = () => {
      set(mouse, false);
      // Leave a quick tap down long enough to be seen.
      const key = held;
      held = null;
      if (key) setTimeout(() => set(key, false), 110);
    };

    // The mouse on the desk mirrors the pointer inside its own patch of desk.
    const moveX = gsap.quickTo(mouse, 'xPercent', { duration: 0.35, ease: 'power3' });
    const moveY = gsap.quickTo(mouse, 'yPercent', { duration: 0.35, ease: 'power3' });
    const turn = gsap.quickTo(mouse, 'rotation', { duration: 0.5, ease: 'power3' });
    const onMove = (e) => {
      if (!inView) return;
      const box = section.getBoundingClientRect();
      const nx = gsap.utils.clamp(-1, 1, ((e.clientX - box.left) / box.width) * 2 - 1);
      const ny = gsap.utils.clamp(-1, 1, ((e.clientY - box.top) / box.height) * 2 - 1);
      moveX(nx * 70);
      moveY(ny * 68);
      turn(nx * 7);
    };

    section.addEventListener('pointerdown', onPress);
    section.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAll);
    return () => {
      watch.disconnect();
      section.removeEventListener('pointerdown', onPress);
      section.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAll);
      gsap.killTweensOf(mouse);
    };
  }, []);

  return (
    <div ref={rootRef} className="absolute inset-0 bg-[#151821] [--bz:clamp(5px,0.8vmin,9px)]">
      {/* Window and the view through it */}
      <canvas
        ref={skyRef}
        className="absolute left-0 top-0 h-[70%] w-full"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="absolute top-0 h-[70%] w-[0.5%] bg-[#10131A]" style={{ left: '23.6%' }} />
      <div className="absolute top-0 h-[70%] w-[0.5%] bg-[#10131A]" style={{ left: '75.9%' }} />

      {/* Desk: surface, front edge, then the shelf underneath */}
      <div
        className="absolute inset-x-0"
        style={{ top: `${DESK}%`, height: '9.3%', background: 'linear-gradient(180deg, #F4F1E9 0%, #E4DFD3 55%, #D6D0C2 100%)' }}
      />
      <div className="absolute inset-x-0 bg-[#B5AC9A]" style={{ top: `${DESK + 9.2}%`, height: '1.7%' }} />
      <div className="absolute inset-x-0 bottom-0" style={{ top: `${DESK + 10.9}%`, background: 'linear-gradient(180deg, #0E1016 0%, #171A22 18%)' }}>
        <div className="absolute inset-x-0 h-[3%] bg-[#232733]" style={{ top: '48%' }} />
      </div>
      {books.map(([left, width, height, colour]) => (
        <div
          key={left}
          className="absolute rounded-[1px] portrait:hidden"
          style={{ left: `${left}%`, width: `${width}%`, height: `${height}%`, top: `${89.6 - height}%`, background: colour }}
        />
      ))}

      {/* Stand (landscape) */}
      <div
        className="absolute portrait:hidden"
        style={{ left: '48.4%', width: '3.2%', top: `${FOOT}%`, height: `${DESK + 2.2 - FOOT}%`, background: METAL }}
      />
      <div
        className="absolute rounded-[50%] bg-black/25 blur-md portrait:hidden"
        style={{ left: '42.5%', width: '15%', top: `${DESK + 1.5}%`, height: '2%' }}
      />
      <div
        className="absolute rounded-[40%/100%] portrait:hidden"
        style={{ left: '45%', width: '10%', top: `${DESK + 1.5}%`, height: '1.2%', background: METAL }}
      />

      {/* Dock (portrait) */}
      <div
        className="absolute hidden rounded-b-md portrait:block"
        style={{
          left: '40%',
          width: '20%',
          top: `${FOOT - 1.5}%`,
          height: `${DESK + 3.4 - FOOT}%`,
          background: METAL,
          clipPath: 'polygon(14% 0, 86% 0, 100% 100%, 0 100%)',
        }}
      />

      {/* Display frame; the hero's screen layer sits exactly inside it */}
      <div className="absolute" style={{ left: `${EDGE}%`, top: `${EDGE}%`, width: `${F}%`, height: `${F}%` }}>
        <div
          className="absolute rounded-[14px] bg-[#0A0B0F] shadow-[0_18px_40px_-12px_rgba(8,10,20,0.55)] ring-1 ring-white/10 portrait:rounded-[26px]"
          style={{ inset: 'calc(var(--bz) * -1)' }}
        />
      </div>

      {/* On the desk: keyboard, mouse, a mug and a stack of paper bills.
          The room ignores the pointer; the keyboard is the one thing in it
          that takes clicks. */}
      <div
        className="pointer-events-auto absolute flex touch-manipulation select-none flex-col gap-[1.5px] rounded-[5px] bg-[#E3DFD5] p-[2.5px] shadow-[0_3px_6px_rgba(60,50,30,0.25)] portrait:hidden"
        style={{ left: '43.5%', width: '13%', top: `${DESK + 4.6}%`, height: '2.9%' }}
      >
        {rows.map((row) => (
          <div key={row[0]} className="flex min-h-0 flex-1 gap-[1.5px]">
            {row.map((code) => (
              <div key={code} data-key={code} className={keyClass} style={{ flex: `${WIDE[code] || 1} 1 0%` }} />
            ))}
          </div>
        ))}
      </div>
      <div
        ref={mouseRef}
        className="group absolute portrait:hidden"
        style={{ left: '58.6%', width: '1.5%', top: `${DESK + 5.2}%`, height: '1.8%' }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-full bg-[#FBFAF7] shadow-[0_3px_6px_rgba(60,50,30,0.25)] transition-[scale,box-shadow] duration-150 group-data-[down=true]:shadow-[0_1px_2px_rgba(60,50,30,0.3)] group-data-[down=true]:[scale:0.94]">
          <div className="absolute left-0 top-0 h-[42%] w-1/2 bg-[#2F4FD2] opacity-0 transition-opacity duration-150 group-data-[down=true]:opacity-100" />
          <div className="absolute left-1/2 top-0 h-[42%] w-px -translate-x-1/2 bg-[#1E2230]/20" />
          <div className="absolute left-1/2 top-[12%] h-[20%] w-[14%] -translate-x-1/2 rounded-full bg-[#1E2230]/35" />
        </div>
      </div>
      <div className="absolute portrait:hidden" style={{ left: '35.2%', width: '2.1%', top: `${DESK + 1.2}%`, height: '4%' }}>
        <div className="absolute -right-[38%] top-[22%] h-[46%] w-[55%] rounded-r-full border-[3px] border-l-0 border-[#2643B4]" />
        <div className="absolute inset-0 rounded-b-[5px] rounded-t-[2px] bg-[#2F4FD2]" />
      </div>
      {[0, 1, 2].map((n) => (
        <div
          key={n}
          className="absolute rounded-[1px] bg-[#FDFCFA] shadow-[0_1px_2px_rgba(60,50,30,0.3)] portrait:hidden"
          style={{ left: `${62.5 + n * 0.25}%`, width: '5.4%', top: `${DESK + 4.2 - n * 0.35}%`, height: '0.5%' }}
        />
      ))}
    </div>
  );
};

export default DeskScene;
