<!-- Admin: Emergency contacts and preparedness guides (what residents see on the public pages) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let tab = $state('contacts');
  /** @type {string | null} */
  let editingContact = $state(null);
  /** @type {string | null} */
  let editingGuide = $state(null);

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-[#DEE2E6] text-sm focus:outline-none focus:border-[#1D3557]';
  const labelClass = 'block text-xs font-semibold text-[#495057] mb-1';

  /** Close the open form after a successful save. @param {() => void} close */
  const closeOnSuccess = (close) => () => async (/** @type {any} */ { result, update }) => {
    await update({ reset: false });
    if (result.type === 'success') close();
  };
</script>

<svelte:head>
  <title>Contacts & Guides — Admin — E-Baranggay</title>
</svelte:head>

{#snippet message(/** @type {string} */ target)}
  {#if form?.target === target && (form?.error || form?.success)}
    <p class="text-xs font-semibold px-3 py-2 rounded-lg {form.error ? 'bg-[#FFF1F2] text-[#B91C1C]' : 'bg-[#ECFDF5] text-[#1B4332]'}">
      {form.error ?? form.success}
    </p>
  {/if}
{/snippet}

{#snippet contactFields(/** @type {any} */ c)}
  <div class="grid sm:grid-cols-2 gap-3">
    <label class="sm:col-span-2"><span class={labelClass}>Office or person *</span>
      <input name="name" required maxlength="120" value={c?.name ?? ''} class={inputClass} /></label>
    <label><span class={labelClass}>Phone number *</span>
      <input name="number" required maxlength="40" value={c?.number ?? ''} placeholder="(053) 321-0000" class={inputClass} /></label>
    <label><span class={labelClass}>Category *</span>
      <input name="category" required maxlength="40" list="contact-categories" value={c?.category ?? ''} class={inputClass} /></label>
    <label><span class={labelClass}>Hours available</span>
      <input name="available" maxlength="40" value={c?.available ?? '24/7'} class={inputClass} /></label>
    <label><span class={labelClass}>Order on the page (lower first)</span>
      <input name="sortOrder" type="number" value={c?.sortOrder ?? data.contacts.length + 1} class={inputClass} /></label>
  </div>
{/snippet}

<datalist id="contact-categories">
  {#each [...new Set(data.contacts.map((c) => c.category))] as cat}<option value={cat}></option>{/each}
</datalist>

<div class="max-w-5xl mx-auto space-y-6">
  <div>
    <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Contacts & Preparedness Guides</h1>
    <p class="text-sm text-[#495057] mt-1">Changes appear right away on the public Emergency Contacts and Preparedness pages.</p>
  </div>

  <div class="flex gap-2" role="tablist">
    {#each [['contacts', `Emergency contacts (${data.contacts.length})`], ['guides', `Preparedness guides (${data.guides.length})`]] as [v, l]}
      <button
        type="button"
        role="tab"
        aria-selected={tab === v}
        onclick={() => (tab = v)}
        class="px-4 py-2 rounded-xl border text-sm font-medium"
        style={tab === v ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
      >{l}</button>
    {/each}
  </div>

  {#if tab === 'contacts'}
    <div class="rounded-2xl border border-[#F5D08A] bg-[#FFFBEB] p-4 text-xs text-[#6B4700] leading-relaxed">
      <strong>Check every number with the barangay before the pilot.</strong> Some sample numbers (for example 0917-123-4567)
      are placeholders. A wrong hotline during an emergency is worse than none.
    </div>

    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5 space-y-3">
      <button type="button" onclick={() => (editingContact = editingContact === 'new' ? null : 'new')} class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D3557]">
        <Icon name="plus" class="w-4 h-4" /> Add a contact
      </button>
      {@render message('new')}
      {#if editingContact === 'new'}
        <form method="POST" action="?/addContact" use:enhance={closeOnSuccess(() => (editingContact = null))} class="space-y-3">
          {@render contactFields(null)}
          <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2D6A4F]">Save contact</button>
        </form>
      {/if}
    </div>

    <div class="bg-white rounded-2xl border border-[#DEE2E6] divide-y divide-[#DEE2E6]">
      {#each data.contacts as c (c.id)}
        <div class="p-4 sm:p-5 space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center gap-3">
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-[#0D1117]">{c.name}</p>
              <p class="text-xs text-[#495057] mt-0.5"><span class="font-mono font-semibold text-[#1D3557]">{c.number}</span> · {c.category} · {c.available}</p>
            </div>
            <div class="flex gap-2 shrink-0">
              <button type="button" onclick={() => (editingContact = editingContact === c.id ? null : c.id)} class="text-xs px-3 py-1.5 rounded-lg border border-[#DEE2E6] font-medium text-[#1D3557]">
                {editingContact === c.id ? 'Close' : 'Edit'}
              </button>
              <form method="POST" action="?/deleteContact" use:enhance onsubmit={(e) => { if (!confirm(`Remove ${c.name}?`)) e.preventDefault(); }}>
                <input type="hidden" name="id" value={c.id} />
                <button type="submit" class="text-xs px-3 py-1.5 rounded-lg border border-[#FECACA] font-medium text-[#B91C1C]">Remove</button>
              </form>
            </div>
          </div>
          {@render message(c.id)}
          {#if editingContact === c.id}
            <form method="POST" action="?/updateContact" use:enhance={closeOnSuccess(() => (editingContact = null))} class="space-y-3">
              <input type="hidden" name="id" value={c.id} />
              {@render contactFields(c)}
              <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2D6A4F]">Save</button>
            </form>
          {/if}
        </div>
      {:else}
        <p class="p-8 text-center text-sm text-[#495057]">No contacts yet.</p>
      {/each}
    </div>
  {:else}
    <div class="space-y-3">
      {#each data.guides as g (g.id)}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5 space-y-3">
          <div class="flex items-center gap-3">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center bg-[#EEF2F6] text-[#1D3557]"><Icon name={g.icon ?? 'shield'} class="w-5 h-5" /></span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold text-[#1D3557]">{g.hazard}</p>
              <p class="text-xs text-[#495057] truncate">{g.summary}</p>
            </div>
            <button type="button" onclick={() => (editingGuide = editingGuide === g.id ? null : g.id)} class="text-xs px-3 py-1.5 rounded-lg border border-[#DEE2E6] font-medium text-[#1D3557]">
              {editingGuide === g.id ? 'Close' : 'Edit'}
            </button>
          </div>
          {@render message(g.id)}
          {#if editingGuide === g.id}
            <form method="POST" action="?/updateGuide" use:enhance={closeOnSuccess(() => (editingGuide = null))} class="space-y-3">
              <input type="hidden" name="id" value={g.id} />
              <label class="block"><span class={labelClass}>Summary</span>
                <input name="summary" maxlength="300" value={g.summary} class={inputClass} /></label>
              {#each [['before', g.beforeTitle, g.before], ['during', g.duringTitle, g.during], ['after', g.afterTitle, g.after]] as [key, title, steps]}
                <label class="block"><span class={labelClass}>{title}: one step per line</span>
                  <textarea name={String(key)} rows="5" class="{inputClass} leading-relaxed">{/** @type {string[]} */ (steps).join('\n')}</textarea></label>
              {/each}
              <button type="submit" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2D6A4F]">Save guide</button>
            </form>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
