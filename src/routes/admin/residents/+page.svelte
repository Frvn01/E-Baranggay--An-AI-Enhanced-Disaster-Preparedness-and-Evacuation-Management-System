<!-- Admin: Resident Evacuation Monitoring — consent-based registry with edit, deactivate and delete -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let searchQuery = $state('');
  let filterStatus = $state('all');
  let showAddForm = $state(false);
  /** @type {string | null} */
  let editingId = $state(null);

  const ZONES = ['Zone A (Manlurip)', 'Zone B (Baybay)', 'Zone C (Cogon)', 'Zone D (Upland)'];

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
  const statusColors = { home: '#495057', evacuated: '#2D6A4F', unaccounted: '#B91C1C' };
  /** @type {Record<string, string>} */
  const statusLabels = { home: 'At Home', evacuated: 'Evacuated', unaccounted: 'Unaccounted' };

  const inputClass = 'w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm bg-white';
</script>

<svelte:head>
  <title>Evacuation Monitoring — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-6">
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Resident Evacuation Monitoring</h1>
      <p class="text-sm text-[#495057] mt-1">
        Track household status, priority needs, and shelter check-ins. Personal data is handled under the
        <a href="/privacy" target="_blank" class="font-semibold text-[#1D3557] underline">privacy notice</a>; opening this registry is recorded in the audit log.
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      {#if form?.addSuccess}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
          <Icon name="check" class="w-3.5 h-3.5" />
          Household registered
        </span>
      {/if}
      {#if data.permissions.canDeactivate}
        <a
          href={data.showInactive ? '?' : '?inactive=1'}
          class="px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#DEE2E6] text-[#495057] hover:border-[#1D3557] transition-colors"
        >
          {data.showInactive ? 'Hide deactivated' : 'Show deactivated'}
        </a>
      {/if}
      <button
        type="button"
        onclick={() => (showAddForm = !showAddForm)}
        class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors"
      >
        <Icon name="plus" class="w-4 h-4" />
        Add Resident
      </button>
    </div>
  </div>

  {#if form && 'rowSuccess' in form && form.rowSuccess}
    <p class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
      <Icon name="check" class="w-3.5 h-3.5" />
      {form.rowSuccess}
    </p>
  {/if}
  {#if form && 'rowError' in form && form.rowError}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg bg-[#FFF1F2] text-[#B91C1C]">{form.rowError}</p>
  {/if}

  <!-- Summary KPIs (active records only) -->
  <div class="grid grid-cols-3 gap-4">
    <StatCard label="At Home" value={active.filter((r) => r.status === 'home').length} color="#495057" />
    <StatCard label="Evacuated" value={active.filter((r) => r.status === 'evacuated').length} color="#2D6A4F" />
    <StatCard label="Unaccounted" value={active.filter((r) => r.status === 'unaccounted').length} color="#E63946" />
  </div>

  {#if showAddForm}
    <form method="POST" action="?/add" use:enhance class="animate-slide-in bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-4">
      <h2 class="font-bold text-[#1D3557]">Register Household Head</h2>
      {#if form?.addError}
        <p class="text-xs font-semibold text-[#B91C1C]">{form.addError}</p>
      {/if}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label for="res-name" class="block text-sm font-medium text-[#1D3557] mb-1">Full Name</label>
          <input id="res-name" name="name" required type="text" class={inputClass} />
        </div>
        <div>
          <label for="res-zone" class="block text-sm font-medium text-[#1D3557] mb-1">Zone</label>
          <select id="res-zone" name="zone" class={inputClass}>
            {#each ZONES as z}<option value={z}>{z}</option>{/each}
          </select>
        </div>
        <div>
          <label for="res-addr" class="block text-sm font-medium text-[#1D3557] mb-1">Street Address</label>
          <input id="res-addr" name="address" required type="text" class={inputClass} />
        </div>
        <div>
          <label for="res-hh" class="block text-sm font-medium text-[#1D3557] mb-1">Household Size</label>
          <input id="res-hh" name="householdSize" type="number" min="1" max="50" value="4" class="{inputClass} tabular" />
        </div>
        <div>
          <label for="res-phone" class="block text-sm font-medium text-[#1D3557] mb-1">Mobile Number</label>
          <input id="res-phone" name="phone" type="tel" class="{inputClass} tabular" />
        </div>
        <div class="flex items-end pb-2">
          <label class="inline-flex items-center gap-2 text-sm text-[#0D1117]">
            <input type="checkbox" name="vulnerable" class="rounded text-[#1D3557]" />
            Priority / Vulnerable (Senior, PWD, Infant)
          </label>
        </div>
      </div>

      <label class="flex items-start gap-3 p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#0D1117] leading-relaxed">
        <input type="checkbox" name="consent" required class="mt-0.5 rounded text-[#1D3557]" />
        <span>
          <strong>Consent (required).</strong> The household head was shown or read the
          <a href="/privacy" target="_blank" class="font-semibold text-[#1D3557] underline">E-Baranggay privacy notice</a>
          and agreed that the barangay may keep these details for disaster preparedness and evacuation. Today's date is saved as the consent date.
        </span>
      </label>

      <div class="flex gap-2">
        <button type="submit" class="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D3557]">Save Entry</button>
        <button type="button" onclick={() => (showAddForm = false)} class="px-5 py-2 rounded-xl text-sm font-semibold border border-[#DEE2E6] text-[#495057]">Cancel</button>
      </div>
    </form>
  {/if}

  <!-- Filters -->
  <div class="flex flex-wrap gap-3">
    <input
      type="search"
      bind:value={searchQuery}
      placeholder="Search name, ID, address, or zone…"
      aria-label="Search residents"
      class="flex-1 min-w-52 px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117] focus:border-[#1D3557] outline-none"
    />
    <div class="flex flex-wrap gap-2">
      {#each [['all', 'All'], ['home', 'At Home'], ['evacuated', 'Evacuated'], ['unaccounted', 'Unaccounted']] as [val, label]}
        <button
          type="button"
          onclick={() => (filterStatus = val)}
          class="px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors"
          style={filterStatus === val ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
        >
          {label}
        </button>
      {/each}
    </div>
  </div>

  <!-- Table -->
  <div class="bg-white rounded-2xl border border-[#DEE2E6] overflow-x-auto">
    <table class="w-full min-w-[760px]">
      <thead>
        <tr class="bg-[#F8F9FA] border-b border-[#DEE2E6]">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Resident</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Zone &amp; Size</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Status</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Center</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Update Status</th>
          <th class="px-5 py-3"><span class="sr-only">Record actions</span></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#DEE2E6]">
        {#each filtered as r (r.id)}
          <tr style={!r.isActive ? 'background: #F8F9FA; opacity: 0.75;' : r.status === 'unaccounted' ? 'background: #FFF8F8;' : ''}>
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background: {statusColors[r.status]};">
                  {r.name[0]}
                </div>
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-semibold text-[#0D1117]">{r.name}</span>
                    <span class="font-mono text-xs text-[#495057]">{r.id}</span>
                    {#if r.vulnerable}
                      <span class="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#B91C1C]">Priority</span>
                    {/if}
                    {#if r.isSample}
                      <span class="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#EEF2F6] text-[#495057]">Sample</span>
                    {/if}
                    {#if !r.isActive}
                      <span class="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#E9ECEF] text-[#495057]">Deactivated</span>
                    {/if}
                  </div>
                  <p class="text-xs text-[#495057]">{r.address} · <span class="tabular">{r.phone}</span></p>
                  <p class="text-xs text-[#6C757D]">
                    {r.consentGivenAt ? `Consent ${r.consentGivenAt}` : r.isSample ? 'Sample record (no consent needed)' : 'No consent recorded'}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3.5 text-xs text-[#495057]">
              <div class="font-medium text-[#0D1117]">{r.zone}</div>
              <div class="tabular">{r.householdSize} members</div>
            </td>
            <td class="px-5 py-3.5">
              <span class="text-xs font-semibold px-2.5 py-1 rounded-md" style="color: {statusColors[r.status]}; background: {statusColors[r.status]}18;">
                {statusLabels[r.status]}
              </span>
            </td>
            <td class="px-5 py-3.5 text-xs text-[#495057]">
              {#if r.status === 'evacuated' && r.isActive}
                <form method="POST" action="?/updateStatus" use:enhance>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="evacuated" />
                  <select
                    name="centerId"
                    aria-label="Assigned evacuation center for {r.name}"
                    value={r.center ?? 'EC-001'}
                    onchange={(e) => e.currentTarget.form?.requestSubmit()}
                    class="text-xs px-2.5 py-1.5 rounded-lg border border-[#DEE2E6] bg-white text-[#0D1117]"
                  >
                    {#each data.centers as c}
                      <option value={c.id}>{c.id} · {c.name}</option>
                    {/each}
                  </select>
                </form>
              {:else}
                <span>{r.center ?? '—'}</span>
              {/if}
            </td>
            <td class="px-5 py-3.5">
              {#if r.isActive}
                <div class="flex flex-wrap gap-1.5">
                  {#each [['evacuated', 'Evacuated', '#2D6A4F'], ['home', 'At Home', '#495057'], ['unaccounted', 'Unaccounted', '#B91C1C']] as [st, lbl, col]}
                    {#if r.status !== st}
                      <form method="POST" action="?/updateStatus" use:enhance>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value={st} />
                        <input type="hidden" name="centerId" value={r.center ?? 'EC-001'} />
                        <button type="submit" class="text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors" style="border-color: {col}40; color: {col}; background: {col}0A;">
                          {lbl}
                        </button>
                      </form>
                    {/if}
                  {/each}
                </div>
              {:else}
                <span class="text-xs text-[#6C757D]">Reactivate to update</span>
              {/if}
            </td>
            <td class="px-5 py-3.5 text-right">
              <button
                type="button"
                onclick={() => (editingId = editingId === r.id ? null : r.id)}
                class="text-xs px-2.5 py-1 rounded-lg border border-[#DEE2E6] font-medium text-[#1D3557] hover:border-[#1D3557]"
                aria-expanded={editingId === r.id}
              >
                {editingId === r.id ? 'Close' : 'Edit'}
              </button>
            </td>
          </tr>

          {#if editingId === r.id}
            <tr class="bg-[#F8F9FA]">
              <td colspan="6" class="px-5 py-5 space-y-4">
                <form method="POST" action="?/update" use:enhance class="space-y-3">
                  <input type="hidden" name="id" value={r.id} />
                  <p class="text-xs font-semibold uppercase tracking-wide text-[#495057]">Edit {r.id}{r.updatedAt ? ` · last changed ${r.updatedAt}${r.updatedBy ? ` by ${r.updatedBy}` : ''}` : ''}</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input name="name" value={r.name} required aria-label="Full name" class={inputClass} />
                    <select name="zone" value={r.zone} aria-label="Zone" class={inputClass}>
                      {#each ZONES as z}<option value={z}>{z}</option>{/each}
                    </select>
                    <input name="address" value={r.address} required aria-label="Street address" class={inputClass} />
                    <input name="householdSize" type="number" min="1" max="50" value={r.householdSize} aria-label="Household size" class="{inputClass} tabular" />
                    <input name="phone" type="tel" value={r.phone} aria-label="Mobile number" class="{inputClass} tabular" />
                    <label class="inline-flex items-center gap-2 text-sm text-[#0D1117]">
                      <input type="checkbox" name="vulnerable" checked={r.vulnerable} class="rounded text-[#1D3557]" />
                      Priority / Vulnerable
                    </label>
                  </div>
                  <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1D3557]">Save changes</button>
                </form>

                {#if data.permissions.canDeactivate || data.permissions.canDelete}
                  <div class="flex flex-wrap items-end gap-4 pt-4 border-t border-[#DEE2E6]">
                    {#if data.permissions.canDeactivate}
                      <form method="POST" action={r.isActive ? '?/deactivate' : '?/reactivate'} use:enhance>
                        <input type="hidden" name="id" value={r.id} />
                        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold border border-[#DEE2E6] text-[#495057] hover:border-[#996300] hover:text-[#996300]">
                          {r.isActive ? 'Deactivate record' : 'Reactivate record'}
                        </button>
                        <p class="text-xs text-[#6C757D] mt-1 max-w-xs">
                          {r.isActive ? 'Hides the household from lists, counts and the AI assessment. It can be restored.' : 'Returns the household to the active registry.'}
                        </p>
                      </form>
                    {/if}
                    {#if data.permissions.canDelete}
                      <form method="POST" action="?/delete" use:enhance class="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <div>
                          <label for="del-{r.id}" class="block text-xs font-medium text-[#B91C1C] mb-1">Type {r.id} to delete permanently</label>
                          <input id="del-{r.id}" name="confirmId" autocomplete="off" class="px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-mono" />
                        </div>
                        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B]">
                          Delete permanently
                        </button>
                      </form>
                    {/if}
                  </div>
                {/if}
              </td>
            </tr>
          {/if}
        {/each}
        {#if filtered.length === 0}
          <tr>
            <td colspan="6" class="px-5 py-10 text-center text-sm text-[#495057]">No residents matched the current search or filter.</td>
          </tr>
        {/if}
      </tbody>
    </table>
  </div>
</div>
