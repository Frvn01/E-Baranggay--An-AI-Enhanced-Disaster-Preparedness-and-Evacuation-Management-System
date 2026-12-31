// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { countUp, easeOutCubic, prefersReducedMotion, reveal } from './motion.js';

/** @param {boolean} reduce */
function stubMotion(reduce) {
  window.matchMedia = /** @type {any} */ (vi.fn((q) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })));
}

/** Fake IntersectionObserver that lets the test fire the callback. */
function stubObserver() {
  /** @type {any} */
  const ctl = { cb: null, disconnected: false };
  window.IntersectionObserver = /** @type {any} */ (class {
    /** @param {any} cb */ constructor(cb) { ctl.cb = cb; }
    observe() {}
    unobserve() {}
    disconnect() { ctl.disconnected = true; }
  });
  return ctl;
}

beforeEach(() => {
  stubMotion(false);
  vi.useFakeTimers();
  let t = 0;
  vi.stubGlobal('requestAnimationFrame', (/** @type {FrameRequestCallback} */ cb) => setTimeout(() => cb((t += 16)), 16));
  vi.stubGlobal('cancelAnimationFrame', (/** @type {number} */ id) => clearTimeout(id));
  vi.spyOn(performance, 'now').mockImplementation(() => Date.now());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  // @ts-ignore
  delete window.IntersectionObserver;
});

describe('easeOutCubic', () => {
  test('starts at 0, ends at 1, front-loaded', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });
});

describe('prefersReducedMotion', () => {
  test('follows the media query', () => {
    stubMotion(true);
    expect(prefersReducedMotion()).toBe(true);
    stubMotion(false);
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('reveal', () => {
  test('reveal shows at once when reduced motion is on', () => {
    stubMotion(true);
    stubObserver();
    const div = document.createElement('div');
    reveal(div);
    expect(div.hasAttribute('data-visible')).toBe(true);
  });

  test('reveal shows at once without IntersectionObserver', () => {
    // @ts-ignore
    delete window.IntersectionObserver;
    const div = document.createElement('div');
    reveal(div);
    expect(div.hasAttribute('data-visible')).toBe(true);
  });

  test('reveal waits for the viewport and sets the delay', () => {
    const ctl = stubObserver();
    const div = document.createElement('div');
    reveal(div, { delay: 120 });
    expect(div.hasAttribute('data-visible')).toBe(false);
    expect(div.style.getPropertyValue('--reveal-delay')).toBe('120ms');
    ctl.cb([{ isIntersecting: true, target: div }]);
    expect(div.hasAttribute('data-visible')).toBe(true);
    expect(ctl.disconnected).toBe(true);
  });
});

test('reveal survives the framework rewriting the class attribute', () => {
  const ctl = stubObserver();
  const div = document.createElement('div');
  div.className = 'reveal card';
  reveal(div);
  ctl.cb([{ isIntersecting: true, target: div }]);
  div.className = 'reveal card selected';
  expect(div.hasAttribute('data-visible')).toBe(true);
});

describe('reveal before and after the app starts', () => {
  /** @param {HTMLElement} el @param {number} top */
  const place = (el, top) => (el.getBoundingClientRect = () => /** @type {DOMRect} */ ({ top, bottom: top + 80, left: 0, right: 100, width: 100, height: 80 }));
  afterEach(() => document.documentElement.classList.remove('hydrated'));

  test('server-rendered element already on screen is marked visible at once', () => {
    stubObserver();
    const div = document.createElement('div');
    place(div, 100);
    reveal(div);
    expect(div.hasAttribute('data-visible')).toBe(true);
  });

  test('server-rendered element below the fold waits for the observer', () => {
    stubObserver();
    const div = document.createElement('div');
    place(div, window.innerHeight + 400);
    reveal(div);
    expect(div.hasAttribute('data-visible')).toBe(false);
  });

  test('element added after the app started animates in via the observer', () => {
    document.documentElement.classList.add('hydrated');
    const ctl = stubObserver();
    const div = document.createElement('div');
    place(div, 100);
    reveal(div);
    expect(div.hasAttribute('data-visible')).toBe(false);
    ctl.cb([{ isIntersecting: true, target: div }]);
    expect(div.hasAttribute('data-visible')).toBe(true);
  });
});

describe('countUp', () => {
  test('countUp ends on the value', () => {
    const el = document.createElement('span');
    countUp(el, 1234);
    vi.advanceTimersByTime(1000);
    expect(el.textContent).toBe((1234).toLocaleString());
  });

  test('countUp shows intermediate values on the way', () => {
    const el = document.createElement('span');
    countUp(el, 1000);
    vi.advanceTimersByTime(300);
    const mid = Number(String(el.textContent).replace(/\D/g, ''));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1000);
  });

  test('countUp update lands on the new value', () => {
    const el = document.createElement('span');
    const a = countUp(el, 100);
    vi.advanceTimersByTime(300);
    a.update(250);
    vi.advanceTimersByTime(1000);
    expect(el.textContent).toBe('250');
  });

  test('countUp under reduced motion writes the value at once', () => {
    stubMotion(true);
    const el = document.createElement('span');
    countUp(el, 4321);
    expect(el.textContent).toBe((4321).toLocaleString());
  });
});
