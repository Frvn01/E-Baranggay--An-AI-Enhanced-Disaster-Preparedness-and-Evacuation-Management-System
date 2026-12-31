// Small motion helpers. Everything here leaves content readable without JavaScript and
// does nothing when the phone asks for reduced motion.

const COUNT_MS = 800;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** @param {number} t progress 0..1 */
export function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

/** @param {Element} node */
function isOnScreen(node) {
  const r = node.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}

/**
 * Calls `fn` once the node scrolls into view (at once if IntersectionObserver is missing).
 * @param {Element} node @param {() => void} fn
 */
function whenVisible(node, fn) {
  if (typeof IntersectionObserver === 'undefined') {
    fn();
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { threshold: 0.15 }
  );
  io.observe(node);
  return () => io.disconnect();
}

/**
 * Svelte action: sets `data-visible` when the element scrolls into view; pair with class="reveal".
 * An attribute, not a class, because Svelte rewrites dynamic class attributes and would drop it.
 * @param {HTMLElement} node
 * @param {{ delay?: number }} [opts] delay in ms, for staggering lists
 */
export function reveal(node, opts = {}) {
  if (opts.delay) node.style.setProperty('--reveal-delay', `${opts.delay}ms`);
  const show = () => node.setAttribute('data-visible', '');
  if (prefersReducedMotion()) {
    show();
    return { destroy() {} };
  }
  // Before the app has started, content is already showing (server-rendered): keep what is on
  // screen visible without animating it; only content further down waits to rise in.
  if (!document.documentElement.classList.contains('hydrated') && isOnScreen(node)) {
    show();
    return { destroy() {} };
  }
  const stop = whenVisible(node, show);
  return { destroy: stop };
}

/**
 * Svelte action: counts the element's text up to `value` when it comes into view,
 * and from the old to the new value when `value` changes.
 * @param {HTMLElement} node
 * @param {number} value
 */
export function countUp(node, value) {
  let shown = 0;
  let target = value;
  let frame = 0;
  let started = false;
  const write = (/** @type {number} */ v) => (node.textContent = Math.round(v).toLocaleString());

  function animate(/** @type {number} */ from, /** @type {number} */ to) {
    cancelAnimationFrame(frame);
    if (prefersReducedMotion() || from === to) {
      shown = to;
      write(to);
      return;
    }
    const start = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / COUNT_MS);
      shown = from + (to - from) * easeOutCubic(t);
      write(t === 1 ? to : shown);
      if (t < 1) frame = requestAnimationFrame(step);
      else shown = to;
    };
    frame = requestAnimationFrame(step);
  }

  const begin = () => {
    started = true;
    if (prefersReducedMotion()) return animate(target, target);
    write(0);
    animate(0, target);
  };
  const stop = prefersReducedMotion() ? (begin(), () => {}) : whenVisible(node, begin);

  return {
    /** @param {number} v */
    update(v) {
      target = v;
      if (started) animate(shown, v);
      else write(v);
    },
    destroy() {
      stop();
      cancelAnimationFrame(frame);
    }
  };
}
