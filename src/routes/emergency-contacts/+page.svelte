<!-- Emergency Contacts Directory -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let categories = $derived(['All', ...new Set(data.contacts.map(c => c.category))]);
  let activeCategory = $state('All');
  let search = $state('');

  let filtered = $derived(
    data.contacts.filter(c => {
      const catOk = activeCategory === 'All' || c.category === activeCategory;
      const q = search.trim().toLowerCase();
      const searchOk = !q || c.name.toLowerCase().includes(q) || c.number.includes(q);
      return catOk && searchOk;
    })
  );
</script>

<svelte:head>
  <title>Emergency Contacts — E-Baranggay</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Emergency & Disaster Response Contacts</h1>
    <p class="mt-2 text-sm text-[#495057]">Direct hotlines for Barangay 87, Tacloban City DRRMO, Fire, Police, and Medical agencies</p>
  </div>

  <!-- 911 Callout -->
  <div class="p-5 rounded-2xl mb-8 flex flex-wrap items-center justify-between gap-4 bg-[#E63946] text-white">
    <div class="flex items-center gap-4">
      <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-white/15 shrink-0">
        <Icon name="phone" class="w-6 h-6" />
      </div>
      <div>
        <p class="text-xs font-semibold uppercase tracking-wide opacity-90">National Emergency Hotline</p>
        <a href="tel:911" class="text-3xl font-bold tabular leading-tight">911</a>
      </div>
    </div>
    <a
      href="tel:911"
      class="px-5 py-2.5 rounded-xl bg-white text-[#E63946] font-semibold text-sm hover:bg-[#FFF1F2] transition-colors"
    >
      Call 911 Now
    </a>
  </div>

  <!-- Search + Category Filter -->
  <div class="flex flex-col sm:flex-row gap-3 mb-6">
    <input
      type="search"
      bind:value={search}
      placeholder="Search hotline or agency…"
      aria-label="Search emergency contacts"
      class="sm:w-64 px-3.5 py-2 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117] focus:border-[#1D3557] outline-none"
    />
    <div class="flex flex-wrap gap-2">
      {#each categories as cat}
        <button
          type="button"
          onclick={() => activeCategory = cat}
          class="px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors"
          style={activeCategory === cat
            ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;'
            : 'background: #FFFFFF; color: #495057; border-color: #DEE2E6;'}
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  <div class="space-y-2.5 stagger">
    {#each filtered as contact}
      <div class="animate-fade-up flex items-center gap-4 p-4 bg-white rounded-xl border border-[#DEE2E6] hover:border-[#1D3557] transition-colors">
        <div class="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-[#EEF2F6] text-[#1D3557]">
          <Icon name="phone" class="w-5 h-5" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-sm text-[#0D1117]">{contact.name}</p>
          <div class="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-[#495057]">
            <span class="font-mono">{contact.id}</span>
            <span>· {contact.category}</span>
            <span class="tabular">· {contact.available}</span>
          </div>
        </div>
        <a
          href="tel:{contact.number}"
          class="text-sm font-bold tabular shrink-0 px-4 py-2 rounded-lg text-[#B91C1C] bg-[#FFF1F2] hover:bg-[#E63946] hover:text-white transition-colors"
        >
          {contact.number}
        </a>
      </div>
    {/each}
  </div>
</div>
