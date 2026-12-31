// WCAG 2.1 contrast helpers, used by tests to keep the palette readable.

/** @param {string} hex '#rrggbb' */
function luminance(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two '#rrggbb' colours (1 to 21). @param {string} fg @param {string} bg */
export function contrastRatio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/** Reads `--color-name: #hex;` declarations from a stylesheet. @param {string} css */
export function readTokens(css) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const m of css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) out[m[1]] ??= m[2];
  return out;
}
