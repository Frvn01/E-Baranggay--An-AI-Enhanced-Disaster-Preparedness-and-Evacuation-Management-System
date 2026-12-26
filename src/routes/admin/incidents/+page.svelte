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
    <h1 class="page-title text-balance">Field Incident Reports</h1>
    <p class="text-sm text-subtle mt-1">Move each report through Reported → Verified → Responding → Resolved, and keep field notes.</p>
  </div>

  <div class="flex flex-wrap gap-2">
    {#each filters as [v, l]}
      <button
        type="button"
        onclick={() => (filter = v)}
        class="chip" aria-pressed={filter === v}
      >
        {l} <span class="tabular opacity-70">({countFor(v)})</span>
      </button>
    {/each}
  </div>

  {#if form?.success}
    <p class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-success-soft text-success">
      <Icon name="check" class="w-3.5 h-3.5" />
      {form.success}
    </p>
  {/if}
  {#if form?.error}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg bg-danger-soft text-danger">{form.error}</p>
  {/if}

  <div class="space-y-3">
    {#each filtered as inc (inc.id)}
      {@const st = incidentStatus(inc.status)}
      <div class="card p-5">
        <div class="flex flex-col sm:flex-row sm:items-start gap-4">
          <span class="hidden sm:block w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style="background: {severityColor[inc.severity] ?? '#495057'};"></span>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="text-xs font-mono text-subtle">{inc.id}</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md" style="background: {st.bg}; color: {st.color};">{st.label}</span>
              <span class="text-xs font-semibold uppercase" style="color: {severityColor[inc.severity] ?? '#495057'};">{inc.severity} severity</span>
              {#if inc.notes.length}
                <span class="text-xs text-subtle">· {inc.notes.length} note{inc.notes.length === 1 ? '' : 's'}</span>
              {/if}
            </div>
            <h2 class="font-semibold text-sm text-ink">{inc.type} — {inc.location}</h2>
            <p class="text-xs text-subtle mt-1 leading-relaxed">{inc.description}</p>
            <div class="flex flex-wrap gap-4 mt-2 text-xs text-subtle">
              <span class="tabular">{inc.date} · {inc.time}</span>
              <span>Reporter: {inc.reportedBy}</span>
            </div>
          </div>
          <div class="flex sm:flex-col gap-2 shrink-0">
            {#if st.next}
              <form method="POST" action="?/setStatus" use:enhance>
                <input type="hidden" name="id" value={inc.id} />
                <input type="hidden" name="status" value={st.next} />
                <button type="submit" class="btn btn-primary btn-sm w-full">
                  <Icon name="check" class="w-3.5 h-3.5" />
                  {st.action}
                </button>
              </form>
            {/if}
            <button
              type="button"
              onclick={() => (openId = openId === inc.id ? null : inc.id)}
              aria-expanded={openId === inc.id}
              class="text-xs px-3 py-1.5 rounded-lg border border-line font-medium text-primary hover:border-primary"
            >
              {openId === inc.id ? 'Hide notes' : 'Notes & status'}
            </button>
          </div>
        </div>

        {#if openId === inc.id}
          <div class="mt-4 pt-4 border-t border-line space-y-4">
            <form method="POST" action="?/addNote" use:enhance class="flex flex-col sm:flex-row gap-2">
              <input type="hidden" name="id" value={inc.id} />
              <input
                name="note"
                maxlength="500"
                placeholder="Add a field note, e.g. 'BHERT team 2 on site, road passable on foot'"
                aria-label="New note for {inc.id}"
                class="flex-1 px-3.5 py-2 rounded-xl border border-line text-sm"
              />
              <button type="submit" class="btn btn-success btn-sm">Add note</button>
            </form>

            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs text-subtle">Set status:</span>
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
                  <li class="text-xs p-3 rounded-xl bg-surface border border-line">
                    <p class="text-ink leading-relaxed">{n.note}</p>
                    <p class="text-subtle mt-1 tabular">{n.actor} · {n.at}</p>
                  </li>
                {/each}
              </ol>
            {:else}
              <p class="text-xs text-subtle">No notes yet.</p>
            {/if}
          </div>
        {/if}
      </div>
    {/each}
    {#if filtered.length === 0}
      <div class="card p-12 text-center text-sm text-subtle">No incidents in this view.</div>
    {/if}
  </div>
</div>
