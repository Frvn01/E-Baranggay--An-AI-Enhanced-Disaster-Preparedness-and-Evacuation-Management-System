<!-- Admin: Announcements Management — server-side form actions -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let showForm = $state(false);
  let submitting = $state(false);

  // Reset form after successful add
  $effect(() => {
    if (form?.addSuccess) {
      showForm = false;
      submitting = false;
    }
  });

  /** @type {Record<string, { label: string, color: string, bg: string }>} */
  const severityMap = {
    high:   { label: 'High Alert', color: '#B91C1C', bg: '#FFF1F2' },
    medium: { label: 'Advisory',   color: '#996300', bg: '#FFFBEB' },
    low:    { label: 'All Clear',  color: '#1B4332', bg: '#ECFDF5' },
    info:   { label: 'Notice',     color: '#1D3557', bg: '#EFF6FF' }
  };
</script>

<svelte:head>
  <title>Announcements — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">Disaster Announcements &amp; Alerts</h1>
      <p class="text-sm text-[#495057] mt-1">Publish official warnings and community updates</p>
    </div>
    <div class="flex items-center gap-3">
      {#if form?.addSuccess}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
          <Icon name="check" class="w-3.5 h-3.5" />
          Bulletin published
        </span>
      {/if}
      {#if form?.addError}
        <span class="text-xs font-semibold text-[#B91C1C]">{form.addError}</span>
      {/if}
      <button
        type="button"
        onclick={() => showForm = !showForm}
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-white text-sm bg-[#E63946] hover:bg-[#C1121F] transition-colors"
      >
        <Icon name="plus" class="w-4 h-4" />
        New Announcement
      </button>
    </div>
  </div>

  {#if showForm}
    <form
      method="POST"
      action="?/add"
      use:enhance={() => {
        submitting = true;
        return async ({ update }) => {
          await update();
          submitting = false;
        };
      }}
      class="animate-slide-in bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-4"
    >
      <h2 class="font-bold text-[#1D3557]">Compose Barangay Bulletin</h2>

      <div>
        <label for="ann-title" class="block text-sm font-medium text-[#1D3557] mb-1.5">
          Headline <span class="text-[#E63946]">*</span>
        </label>
        <input
          id="ann-title"
          name="title"
          type="text"
          required
          placeholder="e.g., Pre-emptive Evacuation Ordered for Baybay Coast"
          class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white focus:border-[#1D3557] outline-none"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label for="ann-type" class="block text-sm font-medium text-[#1D3557] mb-1.5">Hazard Type</label>
          <select id="ann-type" name="type" class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white">
            <option value="typhoon">Typhoon</option>
            <option value="flood">Flood</option>
            <option value="storm-surge">Storm Surge</option>
            <option value="earthquake">Earthquake</option>
            <option value="landslide">Landslide</option>
            <option value="fire">Fire</option>
            <option value="preparedness">Preparedness</option>
          </select>
        </div>
        <div>
          <label for="ann-sev" class="block text-sm font-medium text-[#1D3557] mb-1.5">Severity</label>
          <select id="ann-sev" name="severity" class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white">
            <option value="high">High Alert</option>
            <option value="medium">Advisory</option>
            <option value="low">All Clear</option>
            <option value="info">Notice</option>
          </select>
        </div>
        <div>
          <label for="ann-zone" class="block text-sm font-medium text-[#1D3557] mb-1.5">Target Zone</label>
          <select id="ann-zone" name="affectedZones" class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white">
            <option value="All Zones">All Zones</option>
            <option value="Zone A (Manlurip)">Zone A (Manlurip)</option>
            <option value="Zone B (Baybay Coast)">Zone B (Baybay Coast)</option>
            <option value="Zone C (Cogon)">Zone C (Cogon)</option>
            <option value="Zone D (Upland)">Zone D (Upland)</option>
          </select>
        </div>
      </div>

      <div>
        <label for="ann-content" class="block text-sm font-medium text-[#1D3557] mb-1.5">
          Details &amp; Instructions <span class="text-[#E63946]">*</span>
        </label>
        <textarea
          id="ann-content"
          name="content"
          required
          rows="4"
          placeholder="Provide clear evacuation instructions, open shelters, and affected streets…"
          class="w-full px-3.5 py-3 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white focus:border-[#1D3557] outline-none resize-none"
        ></textarea>
      </div>

      <div class="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm bg-[#E63946] hover:bg-[#C1121F] disabled:opacity-50"
        >
          {submitting ? 'Publishing…' : 'Publish Bulletin'}
        </button>
        <button
          type="button"
          onclick={() => showForm = false}
          class="px-5 py-2.5 rounded-xl font-semibold text-sm border border-[#DEE2E6] text-[#495057] hover:text-[#0D1117]"
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}

  <div class="space-y-3 stagger">
    {#each data.announcements as ann}
      {@const sev = severityMap[ann.severity] ?? severityMap.info}
      <div class="animate-fade-up flex items-start gap-4 p-5 bg-white rounded-2xl border border-[#DEE2E6]">
        <span class="w-2.5 h-2.5 rounded-full mt-2 shrink-0" style="background: {sev.color};"></span>
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2.5 mb-1">
            <span class="text-xs font-mono text-[#495057]">{ann.id}</span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md" style="background: {sev.bg}; color: {sev.color};">{sev.label}</span>
            <span class="text-xs tabular text-[#495057]">{ann.date} · {ann.time}</span>
          </div>
          <h3 class="font-semibold text-sm text-[#0D1117] text-balance">{ann.title}</h3>
          <p class="text-xs text-[#495057] mt-1 leading-relaxed">{ann.content}</p>
        </div>
        <form method="POST" action="?/delete" use:enhance class="shrink-0">
          <input type="hidden" name="id" value={ann.id} />
          <button
            type="submit"
            class="text-xs px-3 py-1.5 rounded-lg border border-[#DEE2E6] text-[#495057] hover:border-[#E63946] hover:text-[#E63946] transition-colors"
          >
            Remove
          </button>
        </form>
      </div>
    {/each}
  </div>
</div>
