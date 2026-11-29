<!-- Evacuation Routes & Interactive Barangay 87 GIS Map -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import BarangayMap from '#lib/components/features/BarangayMap.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let selectedCenterId = $state('');
  let selectedCenter = $derived(data.centers.find(c => c.id === selectedCenterId) ?? data.centers[0]);
</script>

<svelte:head>
  <title>Evacuation Routes &amp; Map — E-Baranggay</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <div class="mb-6">
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Barangay 87 Evacuation Routes &amp; Hazard Map</h1>
    <p class="mt-2 text-sm text-[#495057]">Interactive offline-capable boundary map showing Manlurip Road, Cogon Road, Baybay coastal hazard zone, and designated shelters</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Enlarged Main Feature: Barangay 87 GIS Map -->
    <div class="lg:col-span-8">
      <BarangayMap
        centers={data.centers}
        onSelectCenter={(c) => selectedCenterId = c.id}
      />

      <!-- Map Legend Strip -->
      <div class="mt-4 bg-white rounded-2xl border border-[#DEE2E6] p-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#0D1117]">
        <div class="flex items-center gap-2">
          <span class="w-4 h-4 rounded bg-[#1D3557] inline-block"></span>
          Evacuation Center
        </div>
        <div class="flex items-center gap-2">
          <span class="w-5 border-t-2 border-dashed border-[#2D6A4F] inline-block"></span>
          Safe Evacuation Route
        </div>
        <div class="flex items-center gap-2">
          <span class="w-4 h-4 rounded bg-[#F59E0B]/35 border border-dashed border-[#D97706] inline-block"></span>
          Storm Surge & Flood Zone (Baybay)
        </div>
        <div class="flex items-center gap-2">
          <span class="w-4 h-4 rounded border-2 border-dashed border-[#E63946] inline-block"></span>
          Barangay 87 Boundary
        </div>
      </div>
    </div>

    <!-- Side Panel: Route Directions & Shelters -->
    <aside class="lg:col-span-4 space-y-4">
      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
        <h2 class="text-sm font-bold text-[#1D3557] mb-3">Manlurip–Cogon Primary Evacuation Route</h2>
        <ol class="space-y-2.5">
          {#each [
            'From Baybay coastal homes, move immediately west toward Manlurip Road.',
            'Follow Manlurip Road north past Madison Park Hotel and Doorz @ Manlurip.',
            'Check in at Barangay 87 Multi-Purpose Hall (EC-001) for typhoon or flood events.',
            'For storm surge alerts, continue north via Cogon Road to Barangay 86 Elementary School (EC-002) or west to San Jose Inland Shelter (EC-003).'
          ] as step, i}
            <li class="flex items-start gap-2.5">
              <span class="shrink-0 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center tabular bg-[#2D6A4F] mt-0.5">{i + 1}</span>
              <span class="text-xs leading-relaxed text-[#0D1117]">{step}</span>
            </li>
          {/each}
        </ol>
      </div>

      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
        <h2 class="text-sm font-bold text-[#1D3557] mb-3">Designated Shelters</h2>
        <div class="space-y-3">
          {#each data.centers as c}
            <a
              href="/evacuation-centers/{c.id}"
              class="block p-3.5 rounded-xl border transition-colors"
              style={selectedCenter?.id === c.id ? 'border-color: #1D3557; background: #F8F9FA;' : 'border-color: #DEE2E6; background: #FFFFFF;'}
            >
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="font-mono text-xs text-[#495057]">{c.id}</span>
                <span class="text-xs font-semibold capitalize text-[#2D6A4F]">{c.status}</span>
              </div>
              <p class="text-xs font-semibold text-[#0D1117] text-balance mb-2">{c.name}</p>
              <CapacityMeter current={c.current} capacity={c.capacity} status={c.status} compact={true} />
            </a>
          {/each}
        </div>
      </div>

      <a
        href="/submit-report"
        class="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-white bg-[#E63946] hover:bg-[#C1121F] transition-colors text-sm"
      >
        <Icon name="alert" class="w-4 h-4" />
        Report Blocked Route or Hazard
      </a>
    </aside>
  </div>
</div>
