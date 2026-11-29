<!-- Design System UI: StatCard (Rule 13: flat 1px border, Rule 18: tabular-nums) -->
<script>
  /** @type {{ label: string, value: string | number, sub?: string, color?: string }} */
  let { label, value, sub = '', color = '#1D3557' } = $props();
</script>

<div class="bg-white rounded-2xl border border-[#DEE2E6] p-4">
  <div class="text-2xl sm:text-3xl font-bold tabular leading-none mb-1.5" style="color: {color};">
    {value}
  </div>
  <div class="text-xs font-semibold text-[#0D1117]">{label}</div>
  {#if sub}
    <div class="text-xs text-[#495057] mt-0.5">{sub}</div>
  {/if}
</div>
