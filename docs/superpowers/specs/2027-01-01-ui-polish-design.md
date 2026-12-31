# UI polish: colour, typography and motion (Milestone 6)

## Intent
Make E-Baranggay look and feel finished for the panel evaluation (15+ IT experts score
look and usability), without slowing residents who open it during a typhoon on cheap phones
with weak signal. Applies to resident pages and staff pages.

## Goals
- A deliberate palette: deeper navy, warm off-white page background, red kept only for danger
  and the Report action, status colours unchanged in meaning.
- Typography with character: Plus Jakarta Sans for headings, Inter for body, tabular numbers
  for counts and capacity. Larger, bolder heading scale.
- Motion that makes the app feel alive:
  - page transition on navigation (fade + small slide, about 200 ms)
  - cards and list items rise in, staggered, when they scroll into view
  - capacity bars fill and key numbers count up when they appear
  - street map pins drop in; a soft pulse marks a high alert
  - buttons and chips press down slightly on tap; consistent hover and focus states
- Fonts self-hosted in the app, so they work offline (needed for the Phase 4 PWA).

## Non-goals
- No layout or feature changes; pages keep their structure from Milestone 5.
- No new UI library or animation framework.

## Anti-goals (a failure even if it works)
- Motion that delays information: content must be readable at once; animations only enhance.
- Anything that breaks with "reduce motion" on: all motion off there, content still shown.
- Noticeable slowdown on low-end phones (animate only opacity and transform).
- Lower contrast: text and status colours must stay WCAG AA.

## Constraints
- SvelteKit 3 + Svelte 5 runes, Tailwind 4 tokens in `src/routes/layout.css`; pages already use
  semantic tokens and component classes, so most of the change lives there.
- Content Security Policy in `src/hooks.server.js`; self-hosting fonts removes the Google Fonts
  origins.
- Staff pages: same palette and type, calmer motion (no count-ups in tables).

## Approaches
1. **Tokens + CSS + small Svelte actions (chosen).** Retune tokens and component classes in
   `layout.css`; add a `reveal` action (IntersectionObserver), a count-up action, and the View
   Transitions API for page changes (falls back to no animation where unsupported). Smallest,
   fastest, no dependencies, works with reduced motion.
2. Svelte built-in transitions per component (`in:fly`, `animate:flip`). More control per element
   but edits on every page and runs JavaScript animation on slow phones.
3. An animation library (e.g. Motion One / GSAP). Richest effects, extra download and a new
   dependency for an emergency app; rejected.

The user approved the proposed design ("let try our plan").

## Left to the builder
Exact colour values (checked for AA contrast), the type scale steps, easing curves, stagger
timing, and which elements on each page get `reveal`.
