<!-- Design System UI: CapacityMeter (Rule 18: tabular-nums, Rule 14: concentric radii) -->
<script>
  /** @type {{ current: number, capacity: number, status?: string, compact?: boolean }} */
  let { current, capacity, status = 'open', compact = false } = $props();

  let pct = $derived(capacity > 0 ? Math.min(100, Math.round((current / capacity) * 100)) : 0);
  let barColor = $derived(
    status === 'closed'
      ? '#868E96'
      : status === 'full' || pct >= 90
      ? '#E63946'
      : status === 'partial' || pct >= 55
        ? '#D97706'
        : '#2D6A4F'
  );
</script>

<div class="space-y-1.5">
  <div class="flex items-center justify-between gap-2 text-xs">
    <span class="text-[#495057]">{compact ? 'Occupied' : 'Occupancy'}</span>
    <span class="font-semibold tabular text-[#0D1117]">
      {current.toLocaleString()} / {capacity.toLocaleString()} ({pct}%)
    </span>
  </div>
  <div class="{compact ? 'h-1.5' : 'h-2'} rounded-full bg-[#E9ECEF] overflow-hidden">
    <div
      class="h-full rounded-full transition-all duration-500"
      style="width: {pct}%; background: {barColor};"
    ></div>
  </div>
</div>
