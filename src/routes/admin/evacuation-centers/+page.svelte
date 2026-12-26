<!-- Admin: Evacuation Centers — headcount, staff-set status, and center details -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import { enhance } from '$app/forms';
  import { CENTER_STATUS, HAZARDS, centerStatus } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  /** Which center's details form is open ('new' for the add form). @type {string | null} */
  let editing = $state(null);

  /** Result of the last action, as one simple shape. */
  let result = $derived(/** @type {{ error?: string, success?: string, id?: string } | null} */ (form));

  /** @param {string | null | undefined} iso */
  function updatedLabel(iso) {
    if (!iso) return 'not yet updated';
    return new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short' });
  }

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-[#DEE2E6] text-sm focus:outline-none focus:border-[#1D3557]';
  const labelClass = 'block text-xs font-semibold text-[#495057] mb-1';
</script>

<svelte:head>
  <title>Evacuation Centers — Admin — E-Baranggay</title>
</svelte:head>

{#snippet centerFields(/** @type {any} */ c)}
  <div class="grid sm:grid-cols-2 gap-3">
    <label class="sm:col-span-2"><span class={labelClass}>Center name *</span>
      <input name="name" required maxlength="120" value={c?.name ?? ''} class={inputClass} /></label>
    <label class="sm:col-span-2"><span class={labelClass}>Address *</span>
      <input name="address" required maxlength="200" value={c?.address ?? ''} class={inputClass} /></label>
    <label><span class={labelClass}>Capacity (persons) *</span>
      <input name="capacity" type="number" min="1" max="20000" required value={c?.capacity ?? ''} class={inputClass} /></label>
    <label><span class={labelClass}>Contact number</span>
      <input name="contact" maxlength="40" value={c?.contact ?? ''} class={inputClass} /></label>
    <label class="sm:col-span-2"><span class={labelClass}>Facilities (separate with commas)</span>
      <input name="facilities" maxlength="400" value={c?.facilities?.join(', ') ?? ''} placeholder="Potable water, Restrooms, Generator backup" class={inputClass} /></label>
    <label><span class={labelClass}>Distance / direction</span>
      <input name="distance" maxlength="80" value={c?.distance ?? ''} placeholder="0.3 km · Central Manlurip" class={inputClass} /></label>
    <label><span class={labelClass}>Elevation / safety note</span>
      <input name="elevationNote" maxlength="200" value={c?.elevationNote ?? ''} class={inputClass} /></label>
    <fieldset class="sm:col-span-2">
      <legend class={labelClass}>Safe for these hazards</legend>
      <div class="flex flex-wrap gap-2">
        {#each HAZARDS as h}
          <label class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-[#DEE2E6]">
            <input type="checkbox" name="hazardTypes" value={h} checked={c?.hazardTypes?.includes(h) ?? false} />
            {h}
          </label>
        {/each}
      </div>
    </fieldset>
    <label><span class={labelClass}>Latitude (real map)</span>
      <input name="lat" type="number" step="any" min="-90" max="90" value={c?.lat ?? ''} placeholder="11.2485" class={inputClass} /></label>
    <label><span class={labelClass}>Longitude (real map)</span>
      <input name="lng" type="number" step="any" min="-180" max="180" value={c?.lng ?? ''} placeholder="125.0008" class={inputClass} /></label>
    <label><span class={labelClass}>Drawn map X (0–800, offline map)</span>
      <input name="mapX" type="number" min="0" max="800" value={c?.mapX ?? ''} class={inputClass} /></label>
    <label><span class={labelClass}>Drawn map Y (0–560, offline map)</span>
      <input name="mapY" type="number" min="0" max="560" value={c?.mapY ?? ''} class={inputClass} /></label>
    <p class="sm:col-span-2 text-xs text-[#495057]">
      Tip: in Google Maps, long-press the center's building and copy the two numbers shown (latitude, longitude).
    </p>
  </div>
{/snippet}

<div class="max-w-5xl mx-auto space-y-6">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Evacuation Centers</h1>
      <p class="text-sm text-[#495057] mt-1">Record headcounts and set each center's status by hand. Nothing here is detected automatically.</p>
    </div>
    {#if data.canEdit}
      <button
        type="button"
        onclick={() => (editing = editing === 'new' ? null : 'new')}
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F]"
      >
        <Icon name="plus" class="w-4 h-4" />
        Add center
      </button>
    {/if}
  </div>

  {#if result?.error && result.id === 'new'}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg bg-[#FFF1F2] text-[#B91C1C]">{result.error}</p>
  {/if}

  {#if editing === 'new'}
    <form
      method="POST"
      action="?/add"
      use:enhance={() => async ({ result, update }) => { await update(); if (result.type === 'success') editing = null; }}
      class="bg-white rounded-2xl border border-[#1D3557]/30 p-6 space-y-4"
    >
      <h2 class="font-bold text-[#1D3557]">New evacuation center</h2>
      {@render centerFields(null)}
      <div class="flex gap-2">
        <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2D6A4F]">Save center</button>
        <button type="button" onclick={() => (editing = null)} class="px-4 py-2 rounded-xl text-sm font-medium border border-[#DEE2E6]">Cancel</button>
      </div>
    </form>
  {/if}

  <div class="space-y-4">
    {#each data.centers as c (c.id)}
      {@const st = centerStatus(c.status)}
      <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5 sm:p-6 space-y-5">
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span class="text-xs font-mono text-[#495057]">{c.id}</span>
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-md" style="background: {st.bg}; color: {st.color};">{st.label}</span>
              {#if c.isSample}<span class="text-xs px-2 py-0.5 rounded-md bg-[#F1F3F5] text-[#495057]">Sample</span>{/if}
            </div>
            <h2 class="font-bold text-base text-[#1D3557] text-balance">{c.name}</h2>
            <p class="text-sm text-[#495057] mt-0.5 mb-4">{c.address}{c.contact ? ` · ${c.contact}` : ''}</p>
            <div class="max-w-md">
              <CapacityMeter current={c.current} capacity={c.capacity} status={c.status} />
            </div>
            <p class="text-xs text-[#495057] mt-2">
              Last updated by <span class="font-semibold text-[#1D3557]">{c.occupancyUpdatedBy ?? '—'}</span> · {updatedLabel(c.occupancyUpdatedAt)}
            </p>
          </div>

          <div class="shrink-0 space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-[#495057]">Headcount</p>
            <div class="flex items-center gap-2">
              {#each [[-10, '−10'], [-1, '−1']] as [delta, label]}
                <form method="POST" action="?/adjustOccupancy" use:enhance>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="delta" value={delta} />
                  <button type="submit" aria-label="Remove {Math.abs(Number(delta))} from {c.name}" class="px-3 h-10 rounded-lg border border-[#DEE2E6] text-xs font-bold tabular hover:border-[#1D3557]">{label}</button>
                </form>
              {/each}
              <span class="text-sm font-bold tabular min-w-12 text-center">{c.current}</span>
              {#each [[1, '+1'], [10, '+10']] as [delta, label]}
                <form method="POST" action="?/adjustOccupancy" use:enhance>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="delta" value={delta} />
                  <button type="submit" aria-label="Add {delta} to {c.name}" class="px-3 h-10 rounded-lg border border-[#DEE2E6] text-xs font-bold tabular text-[#1B4332] hover:border-[#2D6A4F]">{label}</button>
                </form>
              {/each}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-4 border-t border-[#DEE2E6]">
          <span class="text-xs font-semibold text-[#495057] mr-1">Status:</span>
          {#each Object.entries(CENTER_STATUS) as [key, s]}
            <form method="POST" action="?/setStatus" use:enhance>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="status" value={key} />
              <button
                type="submit"
                aria-pressed={c.status === key}
                title={s.hint}
                class="text-xs px-3 py-1.5 rounded-lg border font-semibold transition-colors"
                style={c.status === key ? `background: ${s.color}; color: #FFFFFF; border-color: ${s.color};` : `background: #FFFFFF; color: ${s.color}; border-color: ${s.color}40;`}
              >
                {s.label}
              </button>
            </form>
          {/each}
          {#if data.canEdit}
            <button
              type="button"
              onclick={() => (editing = editing === c.id ? null : c.id)}
              aria-expanded={editing === c.id}
              class="ml-auto text-xs px-3 py-1.5 rounded-lg border border-[#DEE2E6] font-medium text-[#1D3557] hover:border-[#1D3557]"
            >
              {editing === c.id ? 'Close' : 'Edit details'}
            </button>
          {/if}
        </div>

        {#if result && result.id === c.id}
          <p class="text-xs font-semibold px-3 py-2 rounded-lg {result.error ? 'bg-[#FFF1F2] text-[#B91C1C]' : 'bg-[#ECFDF5] text-[#1B4332]'}">
            {result.error ?? result.success}
          </p>
        {/if}

        {#if editing === c.id}
          <form
            method="POST"
            action="?/update"
            use:enhance={() => async ({ result, update }) => { await update({ reset: false }); if (result.type === 'success') editing = null; }}
            class="space-y-4 pt-4 border-t border-[#DEE2E6]"
          >
            <input type="hidden" name="id" value={c.id} />
            {@render centerFields(c)}
            <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2D6A4F]">Save details</button>
          </form>
        {/if}
      </div>
    {/each}
  </div>
</div>
