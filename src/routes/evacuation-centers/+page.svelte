<!-- Evacuation centers list -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import { centerStatus } from '#lib/constants.js';
  import { reveal } from '#lib/motion.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  /** @param {string | null | undefined} iso */
  function updatedLabel(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short' });
  }

  let usable = $derived(data.centers.filter((c) => c.status === 'open' || c.status === 'partial'));
  let totalOccupied = $derived(data.centers.reduce((s, c) => s + c.current, 0));
  let spacesLeft = $derived(usable.reduce((s, c) => s + Math.max(0, c.capacity - c.current), 0));
</script>

<svelte:head>
  <title>Evacuation centers — E-Baranggay</title>
</svelte:head>

<div class="page">
  <header class="page-header">
    <div>
      <p class="eyebrow"><Icon name="building" class="w-4 h-4" /> Evacuation centers</p>
      <h1 class="page-title mt-1">Where to evacuate</h1>
      <p class="page-lead">Designated centers serving {data.config.barangayName}. Headcounts and status are entered by barangay staff.</p>
    </div>
    <a href="/evacuation-routes" class="btn btn-primary"><Icon name="map" class="w-4 h-4" /> Open the map</a>
  </header>

  <div class="grid grid-cols-3 gap-3 mb-4">
    <StatCard label="Centers open" value="{usable.length}/{data.centers.length}" color="var(--color-success)" />
    <StatCard label="People sheltered" value={totalOccupied.toLocaleString()} />
    <StatCard label="Spaces left" value={spacesLeft.toLocaleString()} color="var(--color-primary)" />
  </div>

  <div class="notice notice-info mb-6">
    <Icon name="info" class="w-5 h-5 shrink-0" />
    <p>Numbers are updated by hand when people arrive or leave, so they may lag behind. If a center is marked <strong>Full</strong> or <strong>Closed</strong>, go to another one.</p>
  </div>

  <div class="grid gap-3">
    {#each data.centers as center, i (center.id)}
      {@const cs = centerStatus(center.status)}
      <a href="/evacuation-centers/{center.id}" use:reveal={{ delay: Math.min(i, 5) * 60 }} class="reveal card card-hover p-5 sm:p-6 flex flex-col sm:flex-row gap-4">
        <span class="icon-tile" style="--tile: {cs.color}"><Icon name="building" class="w-5 h-5" /></span>
        <div class="flex-1 min-w-0 space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 class="font-bold text-lg text-ink">{center.name}</h2>
              <p class="text-sm text-subtle">{center.address}</p>
            </div>
            <span class="badge badge-dot" style="--badge: {cs.color}; --badge-bg: {cs.bg}">{cs.label}</span>
          </div>
          <div class="max-w-md">
            <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} />
            {#if center.occupancyUpdatedAt}
              <p class="text-xs text-muted mt-1.5">Updated {updatedLabel(center.occupancyUpdatedAt)}</p>
            {/if}
          </div>
          <div class="flex flex-wrap gap-1.5">
            {#each center.hazardTypes as hz}<span class="badge" style="--badge: var(--color-primary); --badge-bg: var(--color-primary-soft)">Safe for {hz.toLowerCase()}</span>{/each}
          </div>
          <p class="text-xs text-subtle">{center.distance}{center.facilities.length ? ` · ${center.facilities.join(', ')}` : ''}</p>
        </div>
      </a>
    {/each}
  </div>
</div>
