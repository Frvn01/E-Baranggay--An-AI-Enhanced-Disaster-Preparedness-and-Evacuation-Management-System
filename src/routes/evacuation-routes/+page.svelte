<!-- Evacuation map: street map online, drawn barangay map (routes, hazard zones) offline -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import EvacuationMap from '#lib/components/features/EvacuationMap.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import { centerStatus } from '#lib/constants.js';
  import { reveal } from '#lib/motion.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let selectedCenterId = $state('');

  const routeSteps = [
    'From Baybay coastal homes, move west toward Manlurip Road right away.',
    'Follow Manlurip Road north past Madison Park Hotel and Doorz @ Manlurip.',
    'For typhoon or flood, check in at the Barangay 87 Multi-Purpose Hall (C1).',
    'If the hall is full, go next door to San Jose Central School (C2) or Barangay 86 Elementary School (C3).'
  ];
</script>

<svelte:head>
  <title>Evacuation map — E-Baranggay</title>
</svelte:head>

<div class="page max-w-7xl">
  <header class="page-header">
    <div>
      <p class="eyebrow"><Icon name="map" class="w-4 h-4" /> Evacuation map</p>
      <h1 class="page-title mt-1">Routes, hazard zones and centers</h1>
      <p class="page-lead">Use the street map to find the nearest open center. Switch to the barangay map for the marked routes and the storm-surge zone; it also works without internet.</p>
    </div>
  </header>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <div class="lg:col-span-8 space-y-4">
      <EvacuationMap centers={data.centers} tall onSelectCenter={(c) => (selectedCenterId = c.id)} />

      <div class="card p-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink" aria-label="Barangay map legend">
        <span class="flex items-center gap-2"><span class="w-4 h-4 rounded bg-primary"></span>Evacuation center</span>
        <span class="flex items-center gap-2"><span class="w-5 border-t-2 border-dashed border-[#2D6A4F]"></span>Safe evacuation route</span>
        <span class="flex items-center gap-2"><span class="w-4 h-4 rounded bg-[#F59E0B]/35 border border-dashed border-[#D97706]"></span>Storm surge and flood zone (Baybay)</span>
        <span class="flex items-center gap-2"><span class="w-4 h-4 rounded border-2 border-dashed border-accent"></span>Barangay 87 boundary</span>
      </div>
      <p class="text-xs text-muted">The barangay map is a simplified drawing for planning; follow BHERT and barangay instructions during an evacuation.</p>
    </div>

    <aside class="lg:col-span-4 space-y-4">
      <section class="card card-pad">
        <h2 class="section-title mb-4">Main evacuation route</h2>
        <ol class="space-y-3">
          {#each routeSteps as step, i}
            <li class="flex items-start gap-3">
              <span class="shrink-0 w-6 h-6 rounded-full text-xs font-bold text-white flex items-center justify-center tabular bg-success">{i + 1}</span>
              <span class="text-sm leading-relaxed text-ink">{step}</span>
            </li>
          {/each}
        </ol>
      </section>

      <section class="card card-pad space-y-3">
        <h2 class="section-title">Evacuation centers</h2>
        {#each data.centers as c, i (c.id)}
          {@const cs = centerStatus(c.status)}
          <a
            href="/evacuation-centers/{c.id}"
            use:reveal={{ delay: Math.min(i, 5) * 60 }}
            class="reveal block p-3.5 rounded-xl border transition-colors {selectedCenterId === c.id ? 'border-primary bg-primary-soft' : 'border-line hover:border-line-strong'}"
          >
            <div class="flex items-start justify-between gap-2 mb-2">
              <p class="text-sm font-semibold text-ink">{c.name}</p>
              <span class="badge shrink-0" style="--badge: {cs.color}; --badge-bg: {cs.bg}">{cs.label}</span>
            </div>
            <CapacityMeter current={c.current} capacity={c.capacity} status={c.status} compact />
          </a>
        {/each}
      </section>

      <a href="/submit-report" class="btn btn-accent w-full">
        <Icon name="alert" class="w-4 h-4" /> Report a blocked route or hazard
      </a>
    </aside>
  </div>
</div>
