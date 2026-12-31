<!-- Occupancy bar. Colour follows the staff-set status first, then how full the center is. -->
<script>
  import { countUp, reveal } from '#lib/motion.js';
  /** @type {{ current: number, capacity: number, status?: string, compact?: boolean }} */
  let { current, capacity, status = 'open', compact = false } = $props();

  let pct = $derived(capacity > 0 ? Math.min(100, Math.round((current / capacity) * 100)) : 0);
  let free = $derived(Math.max(0, capacity - current));
  let barColor = $derived(
    status === 'closed'
      ? '#94a3b8'
      : status === 'full' || pct >= 90
        ? 'var(--color-accent)'
        : status === 'partial' || pct >= 60
          ? '#d97706'
          : '#16a34a'
  );
</script>

<div class="space-y-1.5">
  <div class="flex items-baseline justify-between gap-2 text-xs">
    <span class="text-subtle">
      <span class="font-bold text-ink tabular" use:countUp={current}>{current.toLocaleString()}</span> / {capacity.toLocaleString()} {compact ? '' : 'people'}
    </span>
    <span class="font-semibold tabular text-subtle">{#if status === 'closed'}Closed{:else}<span use:countUp={free}>{free.toLocaleString()}</span> spaces left{/if}</span>
  </div>
  <div
    class="meter {compact ? 'h-1.5' : 'h-2'} rounded-full bg-surface-3 overflow-hidden"
    use:reveal
    role="meter"
    aria-valuemin="0"
    aria-valuemax={capacity}
    aria-valuenow={current}
    aria-label="Occupancy {pct}%"
  >
    <div class="h-full rounded-full transition-[width] duration-500" style="width: {pct}%; background: {barColor};"></div>
  </div>
</div>
