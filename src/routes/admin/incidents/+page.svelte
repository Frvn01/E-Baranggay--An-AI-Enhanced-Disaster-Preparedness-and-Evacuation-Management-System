<!-- Admin: Incident workflow — Reported → Verified → Responding → Resolved, with field notes -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';
  import { INCIDENT_STATUS, incidentStatus, isOpenIncident } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let filter = $state('open');
  /** @type {string | null} */
  let openId = $state(null);

  let filtered = $derived(
    filter === 'all'
      ? data.incidents
      : filter === 'open'
        ? data.incidents.filter(isOpenIncident)
        : data.incidents.filter((i) => i.status === filter)
  );

  /** @type {Record<string, string>} */
  const severityColor = { high: '#B91C1C', medium: '#996300', low: '#2D6A4F' };

  const filters = [
    ['open', 'Needs action'],
    ...Object.entries(INCIDENT_STATUS).map(([k, v]) => [k, v.label]),
    ['all', 'All']
  ];

  /** @param {string} key */
  const countFor = (key) =>
    key === 'all' ? data.incidents.length : key === 'open' ? data.incidents.filter(isOpenIncident).length : data.incidents.filter((i) => i.status === key).length;
</script>

<svelte:head>
  <title>Incident Reports — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div>
    <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Field Incident Reports</h1>
    <p class="text-sm text-[#495057] mt-1">Move each report through Reported → Verified → Responding → Resolved, and keep field notes.</p>
  </div>

  <div class="flex flex-wrap gap-2">
    {#each filters as [v, l]}
      <button
        type="button"
        onclick={() => (filter = v)}
        class="px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors"
        style={filter === v ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
      >
        {l} <span class="tabular opacity-70">({countFor(v)})</span>
      </button>
    {/each}
  </div>

  {#if form?.success}
    <p class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
      <Icon name="check" class="w-3.5 h-3.5" />
      {form.success}
    </p>
  {/if}
  {#if form?.error}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg bg-[#FFF1F2] text-[#B91C1C]">{form.error}</p>
  {/if}

  <div class="space-y-3">
    {#each filtered as inc (inc.id)}
      {@const st = incidentStatus(inc.status)}
      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
        <div class="flex flex-col sm:flex-row sm:items-start gap-4">
          <span class="hidden sm:block w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style="background: {severityColor[inc.severity] ?? '#495057'};"></span>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="text-xs font-mono text-[#495057]">{inc.id}</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md" style="background: {st.bg}; color: {st.color};">{st.label}</span>
              <span class="text-xs font-semibold uppercase" style="color: {severityColor[inc.severity] ?? '#495057'};">{inc.severity} severity</span>
              {#if inc.notes.length}
                <span class="text-xs text-[#495057]">· {inc.notes.length} note{inc.notes.length === 1 ? '' : 's'}</span>
              {/if}
            </div>
            <h2 class="font-semibold text-sm text-[#0D1117]">{inc.type} — {inc.location}</h2>
            <p class="text-xs text-[#495057] mt-1 leading-relaxed">{inc.description}</p>
            <div class="flex flex-wrap gap-4 mt-2 text-xs text-[#495057]">
              <span class="tabular">{inc.date} · {inc.time}</span>
              <span>Reporter: {inc.reportedBy}</span>
            </div>
          </div>
          <div class="flex sm:flex-col gap-2 shrink-0">
            {#if st.next}
              <form method="POST" action="?/setStatus" use:enhance>
                <input type="hidden" name="id" value={inc.id} />
                <input type="hidden" name="status" value={st.next} />
                <button type="submit" class="w-full inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors">
                  <Icon name="check" class="w-3.5 h-3.5" />
                  {st.action}
                </button>
              </form>
            {/if}
            <button
              type="button"
              onclick={() => (openId = openId === inc.id ? null : inc.id)}
              aria-expanded={openId === inc.id}
              class="text-xs px-3 py-1.5 rounded-lg border border-[#DEE2E6] font-medium text-[#1D3557] hover:border-[#1D3557]"
            >
              {openId === inc.id ? 'Hide notes' : 'Notes & status'}
            </button>
          </div>
        </div>

        {#if openId === inc.id}
          <div class="mt-4 pt-4 border-t border-[#DEE2E6] space-y-4">
            <form method="POST" action="?/addNote" use:enhance class="flex flex-col sm:flex-row gap-2">
              <input type="hidden" name="id" value={inc.id} />
              <input
                name="note"
                maxlength="500"
                placeholder="Add a field note, e.g. 'BHERT team 2 on site, road passable on foot'"
                aria-label="New note for {inc.id}"
                class="flex-1 px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm"
              />
              <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#2D6A4F]">Add note</button>
            </form>

            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs text-[#495057]">Set status:</span>
              {#each Object.entries(INCIDENT_STATUS) as [key, s]}
                {#if key !== inc.status}
                  <form method="POST" action="?/setStatus" use:enhance>
                    <input type="hidden" name="id" value={inc.id} />
                    <input type="hidden" name="status" value={key} />
                    <button type="submit" class="text-xs px-2.5 py-1 rounded-lg border font-medium" style="border-color: {s.color}40; color: {s.color}; background: {s.bg};">
                      {s.label}
                    </button>
                  </form>
                {/if}
              {/each}
            </div>

            {#if inc.notes.length}
              <ol class="space-y-2">
                {#each inc.notes as n}
                  <li class="text-xs p-3 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
                    <p class="text-[#0D1117] leading-relaxed">{n.note}</p>
                    <p class="text-[#495057] mt-1 tabular">{n.actor} · {n.at}</p>
                  </li>
                {/each}
              </ol>
            {:else}
              <p class="text-xs text-[#495057]">No notes yet.</p>
            {/if}
          </div>
        {/if}
      </div>
    {/each}
    {#if filtered.length === 0}
      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-12 text-center text-sm text-[#495057]">No incidents in this view.</div>
    {/if}
  </div>
</div>
