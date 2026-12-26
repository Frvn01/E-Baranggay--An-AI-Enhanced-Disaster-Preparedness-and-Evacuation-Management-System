<!-- Stat tile: big tabular number, label, optional note. `color` tints the number. -->
<script>
  import Icon from './Icon.svelte';

  /** @type {{ label: string, value: string | number, sub?: string, color?: string, icon?: string }} */
  let { label, value, sub = '', color = 'var(--color-ink)', icon = '' } = $props();
</script>

<div class="card stat">
  <div class="flex items-center justify-between gap-2">
    <span class="stat-label">{label}</span>
    {#if icon}<span style="color: {color};"><Icon name={icon} class="w-4 h-4" /></span>{/if}
  </div>
  <div class="stat-value" style="color: {color};">{value}</div>
  {#if sub}<div class="stat-sub">{sub}</div>{/if}
</div>
