<!-- Evacuation Centers Page -->
<script>
  import { onMount } from 'svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import Skeleton from '#lib/components/ui/Skeleton.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let loading = $state(true);

  onMount(() => {
    const t = setTimeout(() => loading = false, 200);
    return () => clearTimeout(t);
  });

  let totalCapacity = $derived(data.centers.reduce((s, c) => s + c.capacity, 0));
  let totalOccupied = $derived(data.centers.reduce((s, c) => s + c.current, 0));
  let openCount = $derived(data.centers.filter(c => c.status === 'open').length);
</script>

<svelte:head>
  <title>Evacuation Centers — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
    <div>
      <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Designated Evacuation Centers</h1>
      <p class="mt-2 text-sm text-[#495057]">Manually updated shelter capacity and amenities serving {data.config.barangayName}</p>
    </div>
    <a
      href="/evacuation-routes"
      class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors shrink-0"
    >
      <Icon name="map" class="w-4 h-4" />
      Open Barangay 87 Map
    </a>
  </div>

  <!-- Summary KPIs (Rule 18: tabular-nums) -->
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
    <StatCard label="Open Shelters" value="{openCount} / {data.centers.length}" sub="Active facilities" color="#2D6A4F" />
    <StatCard label="Recorded Evacuees" value={totalOccupied.toLocaleString()} sub="Staff-logged check-ins" color="#1D3557" />
    <StatCard label="Available Spaces" value={(totalCapacity - totalOccupied).toLocaleString()} sub="Total capacity {totalCapacity.toLocaleString()}" color="#1D3557" />
  </div>

  <!-- Scope & Limitations Notice -->
  <div class="mb-8 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
    <Icon name="info" class="w-4 h-4 shrink-0 mt-0.5 text-[#996300]" />
    <p class="text-xs text-[#996300] leading-relaxed">
      <strong class="text-[#0D1117]">Manual Record Notice:</strong> Occupancy figures reflect records manually updated by authorized barangay personnel and do not represent automated real-time capacity monitoring or automatic full-capacity alerts. Baseline entries shown are for Barangay 87 prototype demonstration.
    </p>
  </div>

  {#if loading}
    <div class="space-y-4">
      {#each [1, 2, 3] as _}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-6">
          <Skeleton lines={4} />
        </div>
      {/each}
    </div>
  {:else}
    <div class="space-y-4 stagger">
      {#each data.centers as center}
        {@const statusColor = center.status === 'open' ? '#2D6A4F' : center.status === 'partial' ? '#996300' : '#B91C1C'}
        {@const statusBg = center.status === 'open' ? '#ECFDF5' : center.status === 'partial' ? '#FFFBEB' : '#FFF1F2'}
        <a
          href="/evacuation-centers/{center.id}"
          class="animate-fade-up block bg-white rounded-2xl border border-[#DEE2E6] hover:border-[#1D3557] transition-colors group p-6"
        >
          <div class="flex flex-col sm:flex-row sm:items-start gap-4">
            <div class="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center bg-[#EEF2F6] text-[#1D3557]">
              <Icon name="building" class="w-6 h-6" />
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-start justify-between gap-2 mb-1">
                <div>
                  <span class="text-xs font-mono text-[#495057]">{center.id}</span>
                  <h2 class="font-bold text-base text-[#0D1117] group-hover:text-[#1D3557] text-balance">{center.name}</h2>
                </div>
                <span class="text-xs font-semibold px-2.5 py-1 rounded-md capitalize" style="background: {statusBg}; color: {statusColor};">
                  {center.status}
                </span>
              </div>

              <p class="text-sm text-[#495057]">{center.address}</p>
              <p class="text-xs text-[#495057] mt-1 mb-4 tabular">{center.distance} · {center.contact}</p>

              <div class="flex flex-wrap gap-1.5 mb-4">
                {#each center.facilities as facility}
                  <span class="text-xs px-2.5 py-0.5 rounded-md bg-[#F8F9FA] border border-[#DEE2E6] text-[#0D1117]">{facility}</span>
                {/each}
                {#each center.hazardTypes as hz}
                  <span class="text-xs px-2.5 py-0.5 rounded-md bg-[#FFF1F2] text-[#B91C1C] font-medium">{hz}</span>
                {/each}
              </div>

              <div class="max-w-sm">
                <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} />
              </div>
            </div>
          </div>
        </a>
      {/each}
    </div>
  {/if}
</div>
