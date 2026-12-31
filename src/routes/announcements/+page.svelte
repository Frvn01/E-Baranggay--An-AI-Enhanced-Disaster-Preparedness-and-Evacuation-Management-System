<!-- Announcements list -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { alertSeverity } from '#lib/constants.js';
  import { reveal } from '#lib/motion.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'typhoon', label: 'Typhoon' },
    { key: 'flood', label: 'Flood' },
    { key: 'storm-surge', label: 'Storm surge' },
    { key: 'earthquake', label: 'Earthquake' },
    { key: 'landslide', label: 'Landslide' },
    { key: 'fire', label: 'Fire' },
    { key: 'preparedness', label: 'Preparedness' }
  ];

  let activeFilter = $state('all');
  let filtered = $derived(activeFilter === 'all' ? data.announcements : data.announcements.filter((a) => a.type === activeFilter));
</script>

<svelte:head>
  <title>Announcements — E-Baranggay</title>
</svelte:head>

<div class="page page-narrow">
  <header class="page-header">
    <div>
      <p class="eyebrow"><Icon name="bell" class="w-4 h-4" /> Announcements</p>
      <h1 class="page-title mt-1">Alerts and bulletins</h1>
      <p class="page-lead">From the {data.config.barangayName} DRRM office. Always follow official PAGASA, PHIVOLCS and NDRRMC warnings.</p>
    </div>
  </header>

  <div class="chip-row mb-5" role="group" aria-label="Filter by hazard">
    {#each filters as f}
      <button type="button" class="chip" aria-pressed={activeFilter === f.key} onclick={() => (activeFilter = f.key)}>{f.label}</button>
    {/each}
  </div>

  <div class="grid gap-3">
    {#each filtered as ann, i (ann.id)}
      {@const sev = alertSeverity(ann.severity)}
      <a href="/announcements/{ann.id}" use:reveal={{ delay: Math.min(i, 5) * 60 }} class="reveal card card-hover p-4 sm:p-5 flex gap-4" style="border-left: 4px solid {sev.color};">
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1.5">
            <span class="badge badge-dot" style="--badge: {sev.color}; --badge-bg: {sev.bg}">{sev.label}</span>
            <span class="text-xs text-muted tabular">{ann.date} · {ann.time}</span>
          </div>
          <h2 class="font-bold text-ink">{ann.title}</h2>
          <p class="text-sm text-subtle mt-1 line-clamp-2">{ann.content}</p>
        </div>
        <Icon name="chevronRight" class="w-5 h-5 shrink-0 self-center text-muted" />
      </a>
    {:else}
      <div class="card card-pad text-center text-sm text-subtle">No announcements for this hazard.</div>
    {/each}
  </div>
</div>
