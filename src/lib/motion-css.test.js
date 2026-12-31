import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../routes/layout.css', import.meta.url), 'utf8');

test('content is never hidden before the app code has started', () => {
  // Every rule that hides .reveal or a capacity bar must require html.hydrated.
  const hiding = [...css.matchAll(/([^{}]*\.(?:reveal|meter)[^{}]*)\{[^}]*(?:opacity:\s*0|scaleX\(0\))[^}]*\}/g)].map((m) => m[1].trim());
  expect(hiding.length).toBeGreaterThan(0);
  for (const sel of hiding) for (const part of sel.split(',')) expect(part.trim(), part).toMatch(/^html\.hydrated /);
});

test('no failsafe timer is needed', () => {
  expect(css).not.toMatch(/reveal-failsafe/);
});

test('reduced-motion override comes after the hiding rules, so it wins', () => {
  const hideAt = css.indexOf('html.hydrated .reveal:not([data-visible])');
  const reduceAt = css.lastIndexOf('@media (prefers-reduced-motion: reduce)');
  expect(hideAt).toBeGreaterThan(-1);
  expect(reduceAt).toBeGreaterThan(hideAt);
  const block = css.slice(reduceAt, css.indexOf('\n}\n', reduceAt));
  expect(block).toContain('html.hydrated .reveal:not([data-visible])');
});
