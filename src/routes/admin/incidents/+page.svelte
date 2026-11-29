<!-- Admin: Incidents Log — server-side form actions -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let filter = $state('all');
  let filtered = $derived(
    filter === 'all' ? data.incidents : data.incidents.filter(i => i.status === filter)
  );

  /** @type {Record<string, string>} */
  const severityColor = { high: '#B91C1C', medium: '#996300', low: '#2D6A4F' };
  /** @type {Record<string, string>} */
  const statusColor = { ongoing: '#B91C1C', resolved: '#1B4332' };
  /** @type {Record<string, string>} */
  const statusBg = { ongoing: '#FFF1F2', resolved: '#ECFDF5' };
</script>

<svelte:head>
  <title>Incident Reports — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Field Incident Reports</h1>
      <p class="text-sm text-[#495057] mt-1">Community-submitted incidents and BHERT field resolutions</p>
    </div>
    <div class="flex gap-2">
      {#each [['all', 'All'], ['ongoing', 'Ongoing'], ['resolved', 'Resolved']] as [v, l]}
        <button
          type="button"
          onclick={() => filter = v}
          class="px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors"
          style={filter === v ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
        >
          {l}
        </button>
      {/each}
    </div>
  </div>

  <div class="space-y-3 stagger">
    {#each filtered as inc}
      <div class="animate-fade-up bg-white rounded-2xl border border-[#DEE2E6] p-5">
        <div class="flex items-start gap-4">
          <span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style="background: {severityColor[inc.severity] ?? '#495057'};"></span>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="text-xs font-mono text-[#495057]">{inc.id}</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md capitalize" style="background: {statusBg[inc.status] ?? '#F8F9FA'}; color: {statusColor[inc.status] ?? '#495057'};">
                {inc.status}
              </span>
              <span class="text-xs font-semibold uppercase" style="color: {severityColor[inc.severity] ?? '#495057'};">
                {inc.severity} severity
              </span>
            </div>
            <h2 class="font-semibold text-sm text-[#0D1117]">{inc.type} — {inc.location}</h2>
            <p class="text-xs text-[#495057] mt-1 leading-relaxed">{inc.description}</p>
            <div class="flex flex-wrap gap-4 mt-2 text-xs text-[#495057]">
              <span class="tabular">{inc.date} · {inc.time}</span>
              <span>Reporter: {inc.reportedBy}</span>
            </div>
          </div>
          {#if inc.status === 'ongoing'}
            <form method="POST" action="?/resolve" use:enhance class="shrink-0">
              <input type="hidden" name="id" value={inc.id} />
              <button
                type="submit"
                class="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] hover:bg-[#2D6A4F] hover:text-white transition-colors"
              >
                <Icon name="check" class="w-3.5 h-3.5" />
                Mark Resolved
              </button>
            </form>
          {/if}
        </div>
      </div>
    {/each}
    {#if filtered.length === 0}
      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-12 text-center text-sm text-[#495057]">
        No incidents in this view.
      </div>
    {/if}
  </div>
</div>
