<!-- Admin: Resident Evacuation Monitoring — consent-based registry with edit, deactivate and delete -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import { enhance } from '$app/forms';
  import { ZONES } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let searchQuery = $state('');
  let filterStatus = $state('all');
  let showAddForm = $state(false);
  /** @type {string | null} */
  let editingId = $state(null);


  $effect(() => {
    if (form?.addSuccess) showAddForm = false;
    if (form && 'rowSuccess' in form && form.rowSuccess) editingId = null;
  });

  let active = $derived(data.residents.filter((r) => r.isActive));

  let filtered = $derived(
    data.residents.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        r.name.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.zone.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      const matchStatus = filterStatus === 'all' || r.status === filterStatus;
      return matchSearch && matchStatus;
    })
  );

  /** @type {Record<string, string>} */
  const statusColors = { home: '#475569', evacuated: '#166534', unaccounted: '#b91c1c' };
  /** @type {Record<string, string>} */
  const statusLabels = { home: 'At Home', evacuated: 'Evacuated', unaccounted: 'Unaccounted' };

  const inputClass = 'input';
</script>

<svelte:head>
  <title>Evacuation Monitoring — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-5">
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="page-title text-balance">Resident Evacuation Monitoring</h1>
      <p class="text-sm text-subtle mt-1">
        Track household status, priority needs, and shelter check-ins. Personal data is handled under the
        <a href="/privacy" target="_blank" class="font-semibold text-primary underline">privacy notice</a>; opening this registry is recorded in the audit log.
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      {#if form?.addSuccess}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-success-soft text-success">
          <Icon name="check" class="w-3.5 h-3.5" />
          Household registered
        </span>
      {/if}
      {#if data.permissions.canDeactivate}
        <a
          href={data.showInactive ? '?' : '?inactive=1'}
          class="btn btn-secondary"
        >
          {data.showInactive ? 'Hide deactivated' : 'Show deactivated'}
        </a>
      {/if}
      <button
        type="button"
        onclick={() => (showAddForm = !showAddForm)}
        class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary-hover transition-colors"
      >
        <Icon name="plus" class="w-4 h-4" />
        Add Resident
      </button>
    </div>
  </div>

  {#if form && 'rowSuccess' in form && form.rowSuccess}
    <p class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-success-soft text-success">
      <Icon name="check" class="w-3.5 h-3.5" />
      {form.rowSuccess}
    </p>
  {/if}
  {#if form && 'rowError' in form && form.rowError}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg bg-danger-soft text-danger">{form.rowError}</p>
  {/if}

  <!-- Summary KPIs (active records only) -->
  <div class="grid grid-cols-3 gap-4">
    <StatCard label="At Home" value={active.filter((r) => r.status === 'home').length} color="#495057" />
    <StatCard label="Evacuated" value={active.filter((r) => r.status === 'evacuated').length} color="#2D6A4F" />
    <StatCard label="Unaccounted" value={active.filter((r) => r.status === 'unaccounted').length} color="#E63946" />
  </div>

  {#if showAddForm}
    <form method="POST" action="?/add" use:enhance class="animate-slide-in card p-6 space-y-4">
      <h2 class="font-bold text-primary">Register Household Head</h2>
      {#if form?.addError}
        <p class="text-xs font-semibold text-danger">{form.addError}</p>
      {/if}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label for="res-name" class="block text-sm font-medium text-primary mb-1">Full Name</label>
          <input id="res-name" name="name" required type="text" class={inputClass} />
        </div>
        <div>
          <label for="res-zone" class="block text-sm font-medium text-primary mb-1">Zone</label>
          <select id="res-zone" name="zone" class={inputClass}>
            {#each ZONES as z}<option value={z}>{z}</option>{/each}
          </select>
        </div>
        <div>
          <label for="res-addr" class="block text-sm font-medium text-primary mb-1">Street Address</label>
          <input id="res-addr" name="address" required type="text" class={inputClass} />
        </div>
        <div>
          <label for="res-hh" class="block text-sm font-medium text-primary mb-1">Household Size</label>
          <input id="res-hh" name="householdSize" type="number" min="1" max="50" value="4" class="{inputClass} tabular" />
        </div>
        <div>
          <label for="res-phone" class="block text-sm font-medium text-primary mb-1">Mobile Number</label>
          <input id="res-phone" name="phone" type="tel" class="{inputClass} tabular" />
        </div>
        <div class="flex items-end pb-2">
          <label class="inline-flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="vulnerable" class="rounded text-primary" />
            Priority / Vulnerable (Senior, PWD, Infant)
          </label>
        </div>
      </div>

      <label class="flex items-start gap-3 p-3.5 rounded-xl bg-warning-soft border border-[#f5d9a8] text-xs text-ink leading-relaxed">
        <input type="checkbox" name="consent" required class="mt-0.5 rounded text-primary" />
        <span>
          <strong>Consent (required).</strong> The household head was shown or read the
          <a href="/privacy" target="_blank" class="font-semibold text-primary underline">E-Baranggay privacy notice</a>
          and agreed that the barangay may keep these details for disaster preparedness and evacuation. Today's date is saved as the consent date.
        </span>
      </label>

      <div class="flex gap-2">
        <button type="submit" class="btn btn-primary">Save Entry</button>
        <button type="button" onclick={() => (showAddForm = false)} class="px-5 py-2 rounded-xl text-sm font-semibold border border-line text-subtle">Cancel</button>
      </div>
    </form>
  {/if}

  <!-- Filters -->
  <div class="space-y-3">
    <label for="res-search" class="sr-only">Search households</label>
    <input id="res-search" type="search" bind:value={searchQuery} placeholder="Search name, ID, address or zone" class="input" />
    <div class="chip-row" role="group" aria-label="Filter by status">
      {#each [['all', 'All'], ['home', 'At home'], ['evacuated', 'Evacuated'], ['unaccounted', 'Unaccounted']] as [val, label]}
        <button type="button" onclick={() => (filterStatus = val)} class="chip" aria-pressed={filterStatus === val}>{label}</button>
      {/each}
    </div>
  </div>

  <!-- Household list: one row per household on desktop, a card on phones -->
  <ul class="card divide-y divide-line overflow-hidden">
    {#each filtered as r (r.id)}
      {@const col = statusColors[r.status]}
      <li class="p-4 sm:p-5 {!r.isActive ? 'bg-surface opacity-80' : r.status === 'unaccounted' ? 'bg-danger-soft/50' : ''}">
        <div class="flex flex-col lg:flex-row lg:items-center gap-4">
          <!-- Who -->
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <span class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style="background: {col};">{r.name[0]}</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-semibold text-ink">{r.name}</span>
                <span class="font-mono text-xs text-muted">{r.id}</span>
              </div>
              <div class="flex flex-wrap gap-1.5 mt-1">
                <span class="badge badge-dot" style="--badge: {col}; --badge-bg: color-mix(in srgb, {col} 10%, white)">{statusLabels[r.status]}</span>
                {#if r.vulnerable}<span class="badge" style="--badge: var(--color-danger); --badge-bg: var(--color-danger-soft)">Priority</span>{/if}
                {#if r.isSample}<span class="badge">Sample</span>{/if}
                {#if !r.isActive}<span class="badge">Deactivated</span>{/if}
              </div>
              <p class="text-sm text-subtle mt-1.5">{r.zone} · {r.address} · <span class="tabular">{r.householdSize} people</span></p>
              <p class="text-xs text-muted mt-0.5">
                <span class="tabular">{r.phone || 'No phone'}</span> ·
                {r.consentGivenAt ? `Consent ${r.consentGivenAt}` : r.isSample ? 'Sample record' : 'No consent recorded'}
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row sm:items-center gap-2 lg:shrink-0">
            {#if r.isActive}
              {#if r.status === 'evacuated'}
                <form method="POST" action="?/updateStatus" use:enhance>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="evacuated" />
                  <label class="sr-only" for="center-{r.id}">Evacuation center for {r.name}</label>
                  <select id="center-{r.id}" name="centerId" value={r.center ?? data.centers[0]?.id} onchange={(e) => e.currentTarget.form?.requestSubmit()} class="input sm:w-56">
                    {#each data.centers as c}<option value={c.id}>{c.name}</option>{/each}
                  </select>
                </form>
              {/if}
              <div class="flex gap-2">
                {#each [['evacuated', 'Evacuated'], ['home', 'At home'], ['unaccounted', 'Missing']] as [st, lbl]}
                  {#if r.status !== st}
                    <form method="POST" action="?/updateStatus" use:enhance class="flex-1 sm:flex-none">
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={st} />
                      <input type="hidden" name="centerId" value={r.center ?? data.centers[0]?.id ?? ''} />
                      <button type="submit" class="btn btn-sm w-full border" style="color: {statusColors[st]}; border-color: color-mix(in srgb, {statusColors[st]} 30%, white); background: #fff;">{lbl}</button>
                    </form>
                  {/if}
                {/each}
              </div>
            {:else}
              <span class="text-xs text-muted">Reactivate to update status</span>
            {/if}
            <button type="button" onclick={() => (editingId = editingId === r.id ? null : r.id)} aria-expanded={editingId === r.id} class="btn btn-sm btn-secondary">
              {editingId === r.id ? 'Close' : 'Edit'}
            </button>
          </div>
        </div>

        {#if editingId === r.id}
          <div class="mt-4 pt-4 border-t border-line space-y-5">
            <form method="POST" action="?/update" use:enhance class="space-y-3">
              <input type="hidden" name="id" value={r.id} />
              <p class="text-xs text-muted">Edit {r.id}{r.updatedAt ? ` · last changed ${r.updatedAt}${r.updatedBy ? ` by ${r.updatedBy}` : ''}` : ''}</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <label><span class="label">Full name</span><input name="name" value={r.name} required class="input" /></label>
                <label><span class="label">Zone</span>
                  <select name="zone" value={r.zone} class="input">{#each ZONES as z}<option value={z}>{z}</option>{/each}</select></label>
                <label><span class="label">Street address</span><input name="address" value={r.address} required class="input" /></label>
                <label><span class="label">Household size</span><input name="householdSize" type="number" min="1" max="50" value={r.householdSize} class="input tabular" /></label>
                <label><span class="label">Mobile number</span><input name="phone" type="tel" value={r.phone} class="input tabular" /></label>
                <label class="flex items-center gap-2 text-sm text-ink sm:pt-7">
                  <input type="checkbox" name="vulnerable" checked={r.vulnerable} class="w-5 h-5 rounded text-primary" /> Priority (senior, PWD, pregnant, infant)
                </label>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Save changes</button>
            </form>

            {#if data.permissions.canDeactivate || data.permissions.canDelete}
              <div class="grid sm:grid-cols-2 gap-4 pt-4 border-t border-line">
                {#if data.permissions.canDeactivate}
                  <form method="POST" action={r.isActive ? '?/deactivate' : '?/reactivate'} use:enhance class="space-y-1.5">
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" class="btn btn-sm btn-secondary">{r.isActive ? 'Deactivate record' : 'Reactivate record'}</button>
                    <p class="hint">{r.isActive ? 'Hides the household from lists, counts and the AI assessment. It can be restored.' : 'Returns the household to the active registry.'}</p>
                  </form>
                {/if}
                {#if data.permissions.canDelete}
                  <form method="POST" action="?/delete" use:enhance class="space-y-1.5">
                    <input type="hidden" name="id" value={r.id} />
                    <label for="del-{r.id}" class="label text-danger">Type {r.id} to delete permanently</label>
                    <div class="flex gap-2">
                      <input id="del-{r.id}" name="confirmId" autocomplete="off" class="input font-mono" />
                      <button type="submit" class="btn btn-sm btn-danger shrink-0">Delete</button>
                    </div>
                  </form>
                {/if}
              </div>
            {/if}
          </div>
        {/if}
      </li>
    {:else}
      <li class="p-10 text-center text-sm text-subtle">No households match the search or filter.</li>
    {/each}
  </ul>
</div>
