<!-- Single Announcement Detail -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let id = $derived(page.params.id);
  let ann = $derived(data.announcements.find(a => a.id === id));

  /** @type {Record<string, { bg: string, text: string, border: string, label: string }>} */
  const severityMap = {
    high:   { bg: '#FFF1F2', text: '#B91C1C', border: '#FECACA', label: 'High Alert' },
    medium: { bg: '#FFFBEB', text: '#996300', border: '#FDE68A', label: 'Advisory' },
    low:    { bg: '#ECFDF5', text: '#1B4332', border: '#A7F3D0', label: 'All Clear' },
    info:   { bg: '#EFF6FF', text: '#1D3557', border: '#BFDBFE', label: 'Notice' }
  };
</script>

<svelte:head>
  <title>{ann?.title ?? 'Announcement'} — E-Baranggay</title>
</svelte:head>

<div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <a
    href="/announcements"
    class="inline-flex items-center gap-1.5 text-sm font-medium text-[#495057] hover:text-[#1D3557] mb-6 transition-colors"
  >
    <Icon name="arrowLeft" class="w-4 h-4" />
    All Announcements
  </a>

  {#if ann}
    {@const sev = severityMap[ann.severity] ?? severityMap.info}
    <div class="p-6 rounded-2xl border mb-6" style="border-color: {sev.border}; background: {sev.bg};">
      <div class="flex flex-wrap items-center gap-2.5 mb-3">
        <span class="text-xs font-bold px-2.5 py-1 rounded-md" style="background: {sev.text}1A; color: {sev.text};">{sev.label}</span>
        <span class="text-xs font-mono text-[#495057]">{ann.id}</span>
        <span class="text-xs tabular text-[#495057]">{ann.date} · {ann.time}</span>
      </div>
      <h1 class="text-2xl font-bold text-[#0D1117] text-balance mb-2">{ann.title}</h1>
      <p class="text-sm text-[#495057]">{ann.issuedBy}</p>
    </div>

    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-6 mb-6">
      <p class="text-base leading-relaxed text-[#0D1117]">{ann.content}</p>

      {#if ann.affectedZones?.length}
        <div class="mt-5 pt-4 border-t border-[#DEE2E6]">
          <p class="text-xs font-semibold uppercase tracking-wide text-[#495057] mb-2">Affected Zones</p>
          <div class="flex flex-wrap gap-2">
            {#each ann.affectedZones as zone}
              <span class="text-xs font-medium px-2.5 py-1 rounded-md bg-[#F8F9FA] border border-[#DEE2E6] text-[#0D1117]">{zone}</span>
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <div class="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#996300] leading-relaxed">
      Always confirm urgent evacuation orders with Barangay 87 DRRM officials, PAGASA bulletins, and Tacloban City DRRMO advisories.
    </div>
  {:else}
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-12 text-center">
      <p class="text-sm text-[#495057]">Announcement not found.</p>
      <a href="/announcements" class="mt-3 inline-block text-sm font-semibold text-[#E63946]">Return to announcements</a>
    </div>
  {/if}
</div>
