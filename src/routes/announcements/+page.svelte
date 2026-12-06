<!-- Announcements List Page -->
<script>
  import { onMount } from 'svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import Skeleton from '#lib/components/ui/Skeleton.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'typhoon', label: 'Typhoon' },
    { key: 'flood', label: 'Flood' },
    { key: 'storm-surge', label: 'Storm Surge' },
    { key: 'earthquake', label: 'Earthquake' },
    { key: 'landslide', label: 'Landslide' },
    { key: 'fire', label: 'Fire' },
    { key: 'preparedness', label: 'Preparedness' }
  ];

  let activeFilter = $state('all');
  let loading = $state(true);

  onMount(() => {
    const t = setTimeout(() => loading = false, 220);
    return () => clearTimeout(t);
  });

  /** @type {Record<string, { bg: string, text: string, border: string, label: string }>} */
  const severityMap = {
    high:   { bg: '#FFF1F2', text: '#B91C1C', border: '#FECACA', label: 'High Alert' },
    medium: { bg: '#FFFBEB', text: '#996300', border: '#FDE68A', label: 'Advisory' },
    low:    { bg: '#ECFDF5', text: '#1B4332', border: '#A7F3D0', label: 'All Clear' },
    info:   { bg: '#EFF6FF', text: '#1D3557', border: '#BFDBFE', label: 'Notice' }
  };

  let filtered = $derived(
    activeFilter === 'all'
      ? data.announcements
      : data.announcements.filter(a => a.type === activeFilter)
  );
</script>

<svelte:head>
  <title>Announcements — E-Baranggay</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Disaster Announcements &amp; Bulletins</h1>
    <p class="mt-2 text-sm text-[#495057]">Prototype demonstration bulletins for {data.config.barangayName} DRRM Office — does not replace official PAGASA, PHIVOLCS, or NDRRMC warnings</p>
  </div>

  <!-- Filter chips -->
  <div class="flex flex-wrap gap-2 mb-8">
    {#each filters as f}
      <button
        type="button"
        onclick={() => activeFilter = f.key}
        class="px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors"
        style={activeFilter === f.key
          ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;'
          : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
      >
        {f.label}
      </button>
    {/each}
  </div>

  {#if loading}
    <div class="space-y-4">
      {#each [1, 2, 3] as _}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
          <Skeleton lines={3} />
        </div>
      {/each}
    </div>
  {:else}
    <div class="space-y-4 stagger">
      {#each filtered as ann}
        {@const sev = severityMap[ann.severity] ?? severityMap.info}
        <a
          href="/announcements/{ann.id}"
          class="animate-fade-up flex items-start gap-4 p-5 rounded-2xl border hover:border-[#1D3557] transition-colors group"
          style="border-color: {sev.border}; background: {sev.bg};"
        >
          <div class="shrink-0 mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center" style="background: {sev.text}18; color: {sev.text};">
            <Icon name="bell" class="w-5 h-5" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md" style="background: {sev.text}1A; color: {sev.text};">{sev.label}</span>
              <span class="text-xs font-mono text-[#495057]">{ann.id}</span>
              <span class="text-xs tabular text-[#495057]">{ann.date} · {ann.time}</span>
            </div>
            <h2 class="font-bold text-base text-[#0D1117] text-balance group-hover:text-[#1D3557]">{ann.title}</h2>
            <p class="text-sm text-[#495057] mt-1.5 leading-relaxed line-clamp-2">{ann.content}</p>
          </div>
          <Icon name="chevronRight" class="w-4 h-4 shrink-0 mt-1 text-[#495057]" />
        </a>
      {/each}

      {#if filtered.length === 0}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-12 text-center text-sm text-[#495057]">
          No announcements matched the selected hazard filter.
        </div>
      {/if}
    </div>
  {/if}
</div>
