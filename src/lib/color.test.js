import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { contrastRatio, readTokens } from './color.js';
import { CENTER_STATUS, INCIDENT_STATUS, ALERT_SEVERITY } from './constants.js';

describe('contrastRatio', () => {
  test('black on white is 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
  });
  test('#777 on white is about 4.48', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });
});

describe('design tokens', () => {
  const t = readTokens(readFileSync(new URL('../routes/layout.css', import.meta.url), 'utf8'));
  const pairs = [
    ['ink', 'bg'], ['subtle', 'bg'], ['muted', 'bg'], ['ink', 'surface'], ['subtle', 'surface'],
    ['primary', 'bg'], ['success', 'success-soft'], ['warning', 'warning-soft'],
    ['danger', 'danger-soft'], ['info', 'info-soft'], ['primary', 'primary-soft'], ['accent', 'accent-soft']
  ];
  test.each(pairs)('%s on %s passes AA', (fg, bg) => {
    expect(t[fg], `--color-${fg}`).toBeDefined();
    expect(t[bg], `--color-${bg}`).toBeDefined();
    expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
  test.each(['primary', 'accent', 'primary-hover', 'accent-hover'])('white on %s passes AA', (bg) => {
    expect(contrastRatio('#ffffff', t[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

describe('status colours', () => {
  const all = { ...CENTER_STATUS, ...INCIDENT_STATUS, ...ALERT_SEVERITY };
  test.each(Object.entries(all))('%s passes AA', (_k, s) => {
    expect(contrastRatio(s.color, s.bg)).toBeGreaterThanOrEqual(4.5);
  });
});
