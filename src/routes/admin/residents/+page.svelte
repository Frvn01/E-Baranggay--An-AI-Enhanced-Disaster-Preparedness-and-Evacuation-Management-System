<!-- Admin: Resident Evacuation Monitoring — server-side form actions -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let searchQuery = $state('');
  let filterStatus = $state('all');
  let showAddForm = $state(false);

  $effect(() => {
    if (form?.addSuccess) showAddForm = false;
  });

  let filtered = $derived(
    data.residents.filter(r => {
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
</script>

<svelte:head>
  <title>Evacuation Monitoring — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-6">
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Resident Evacuation Monitoring</h1>
      <p class="text-sm text-[#495057] mt-1">Track household status, priority needs, and shelter check-ins</p>
    </div>
    <div class="flex items-center gap-3">
      {#if form?.addSuccess}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
          <Icon name="check" class="w-3.5 h-3.5" />
          Household registered
        </span>
      {/if}
      {#if form?.addError}
        <span class="text-xs font-semibold text-[#B91C1C]">{form.addError}</span>
      {/if}
      <button
        type="button"
        onclick={() => showAddForm = !showAddForm}
        class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors"
      >
        <Icon name="plus" class="w-4 h-4" />
        Add Resident
      </button>
    </div>
  </div>

  <!-- Summary KPIs -->
  <div class="grid grid-cols-3 gap-4">
    <StatCard label="At Home" value={data.residents.filter(r => r.status === 'home').length} color="#495057" />
    <StatCard label="Evacuated" value={data.residents.filter(r => r.status === 'evacuated').length} color="#2D6A4F" />
    <StatCard label="Unaccounted" value={data.residents.filter(r => r.status === 'unaccounted').length} color="#E63946" />
  </div>

  {#if showAddForm}
    <form
      method="POST"
      action="?/add"
      use:enhance
      class="animate-slide-in bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-4"
    >
      <h2 class="font-bold text-[#1D3557]">Register Household Head</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label for="res-name" class="block text-sm font-medium text-[#1D3557] mb-1">Full Name</label>
          <input id="res-name" name="name" required type="text" class="w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm" />
        </div>
        <div>
          <label for="res-zone" class="block text-sm font-medium text-[#1D3557] mb-1">Zone</label>
          <select id="res-zone" name="zone" class="w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm bg-white">
            <option value="Zone A (Manlurip)">Zone A (Manlurip)</option>
            <option value="Zone B (Baybay)">Zone B (Baybay)</option>
            <option value="Zone C (Cogon)">Zone C (Cogon)</option>
            <option value="Zone D (Upland)">Zone D (Upland)</option>
          </select>
        </div>
        <div>
          <label for="res-addr" class="block text-sm font-medium text-[#1D3557] mb-1">Street Address</label>
          <input id="res-addr" name="address" required type="text" class="w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm" />
        </div>
        <div>
          <label for="res-hh" class="block text-sm font-medium text-[#1D3557] mb-1">Household Size</label>
          <input id="res-hh" name="householdSize" type="number" min="1" max="20" value="4" class="w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm tabular" />
        </div>
        <div>
          <label for="res-phone" class="block text-sm font-medium text-[#1D3557] mb-1">Mobile Number</label>
          <input id="res-phone" name="phone" type="tel" class="w-full px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm tabular" />
        </div>
        <div class="flex items-end pb-2">
          <label class="inline-flex items-center gap-2 text-sm text-[#0D1117]">
            <input type="checkbox" name="vulnerable" class="rounded text-[#1D3557]" />
            Priority / Vulnerable (Senior, PWD, Infant)
          </label>
        </div>
      </div>
      <div class="flex gap-2">
        <button type="submit" class="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D3557]">Save Entry</button>
        <button type="button" onclick={() => showAddForm = false} class="px-5 py-2 rounded-xl text-sm font-semibold border border-[#DEE2E6] text-[#495057]">Cancel</button>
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
          onclick={() => filterStatus = val}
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
    <table class="w-full min-w-[680px]">
      <thead>
        <tr class="bg-[#F8F9FA] border-b border-[#DEE2E6]">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Resident</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Zone &amp; Size</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Status</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Center</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Update Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#DEE2E6]">
        {#each filtered as r}
          <tr style={r.status === 'unaccounted' ? 'background: #FFF8F8;' : ''}>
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
                  </div>
                  <p class="text-xs text-[#495057]">{r.address} · <span class="tabular">{r.phone}</span></p>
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
              {#if r.status === 'evacuated'}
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
                <span>—</span>
              {/if}
            </td>
            <td class="px-5 py-3.5">
              <div class="flex flex-wrap gap-1.5">
                {#each [['evacuated', 'Evacuated', '#2D6A4F'], ['home', 'At Home', '#495057'], ['unaccounted', 'Unaccounted', '#B91C1C']] as [st, lbl, col]}
                  {#if r.status !== st}
                    <form method="POST" action="?/updateStatus" use:enhance>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={st} />
                      <input type="hidden" name="centerId" value={r.center ?? 'EC-001'} />
                      <button
                        type="submit"
                        class="text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors"
                        style="border-color: {col}40; color: {col}; background: {col}0A;"
                      >
                        {lbl}
                      </button>
                    </form>
                  {/if}
                {/each}
              </div>
            </td>
          </tr>
        {/each}
        {#if filtered.length === 0}
          <tr>
            <td colspan="5" class="px-5 py-10 text-center text-sm text-[#495057]">No residents matched the current search or filter.</td>
          </tr>
        {/if}
      </tbody>
    </table>
  </div>
</div>
