<!-- Evacuation Center Detail -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let id = $derived(page.params.id);
  let center = $derived(data.centers.find(c => c.id === id));
</script>

<svelte:head>
  <title>{center?.name ?? 'Shelter Detail'} — E-Baranggay</title>
</svelte:head>

<div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <a
    href="/evacuation-centers"
    class="inline-flex items-center gap-1.5 text-sm font-medium text-[#495057] hover:text-[#1D3557] mb-6 transition-colors"
  >
    <Icon name="arrowLeft" class="w-4 h-4" />
    All Evacuation Centers
  </a>

  {#if center}
    {@const statusColor = center.status === 'open' ? '#2D6A4F' : center.status === 'partial' ? '#996300' : '#B91C1C'}
    {@const statusBg = center.status === 'open' ? '#ECFDF5' : center.status === 'partial' ? '#FFFBEB' : '#FFF1F2'}

    <div class="bg-white rounded-2xl border border-[#DEE2E6] overflow-hidden mb-5">
      <div class="px-6 py-5 border-b border-[#DEE2E6] flex items-start justify-between gap-4">
        <div>
          <span class="text-xs font-mono text-[#495057]">{center.id}</span>
          <h1 class="text-2xl font-bold text-[#1D3557] text-balance mt-0.5">{center.name}</h1>
          <p class="text-sm text-[#495057] mt-1">{center.address}</p>
        </div>
        <span class="text-xs font-bold px-3 py-1.5 rounded-lg capitalize shrink-0" style="background: {statusBg}; color: {statusColor};">
          {center.status}
        </span>
      </div>

      <div class="p-6 space-y-6">
        <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DEE2E6]">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-[#495057] mb-1">Center Desk Contact</p>
            <a href="tel:{center.contact}" class="text-sm font-semibold tabular text-[#E63946] hover:underline">{center.contact}</a>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-[#495057] mb-1">Location & Elevation</p>
            <p class="text-sm text-[#0D1117]">{center.distance}</p>
            {#if center.elevationNote}
              <p class="text-xs text-[#495057] mt-0.5">{center.elevationNote}</p>
            {/if}
          </div>
        </div>

        <div>
          <h2 class="text-sm font-semibold text-[#1D3557] mb-3">Available Facilities</h2>
          <div class="flex flex-wrap gap-2">
            {#each center.facilities as f}
              <span class="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#DEE2E6] text-[#0D1117]">
                <Icon name="check" class="w-3.5 h-3.5 text-[#2D6A4F]" />
                {f}
              </span>
            {/each}
          </div>
        </div>

        <div>
          <h2 class="text-sm font-semibold text-[#1D3557] mb-3">Designated Safe For</h2>
          <div class="flex flex-wrap gap-2">
            {#each center.hazardTypes as hz}
              <span class="text-sm font-medium px-3 py-1 rounded-lg bg-[#FFF1F2] text-[#B91C1C]">{hz}</span>
            {/each}
          </div>
        </div>
      </div>
    </div>

    <a
      href="/evacuation-routes"
      class="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors"
    >
      <Icon name="map" class="w-5 h-5" />
      View Route on Barangay 87 Map
    </a>
  {:else}
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-12 text-center">
      <p class="text-sm text-[#495057]">Evacuation center not found.</p>
    </div>
  {/if}
</div>
