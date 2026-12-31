<!-- Emergency hotlines (maintained in Admin → Contacts & Guides) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { reveal } from '#lib/motion.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let categories = $derived(['All', ...new Set(data.contacts.map((c) => c.category))]);
  let activeCategory = $state('All');
  let search = $state('');

  let filtered = $derived(
    data.contacts.filter((c) => {
      const catOk = activeCategory === 'All' || c.category === activeCategory;
      const q = search.trim().toLowerCase();
      return catOk && (!q || c.name.toLowerCase().includes(q) || c.number.includes(q));
    })
  );

  /** @param {string} n */
  const tel = (n) => 'tel:' + String(n ?? '').replace(/[^\d+]/g, '');
</script>

<svelte:head>
  <title>Hotlines — E-Baranggay</title>
</svelte:head>

<div class="page page-narrow">
  <header class="page-header">
    <div>
      <p class="eyebrow"><Icon name="phone" class="w-4 h-4" /> Hotlines</p>
      <h1 class="page-title mt-1">Emergency contacts</h1>
      <p class="page-lead">Tap a number to call. Barangay 87, Tacloban City DRRMO, fire, police and medical services.</p>
    </div>
  </header>

  <a href="tel:911" class="card card-hover flex items-center gap-4 p-5 mb-6 bg-accent text-white border-accent">
    <span class="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/15 shrink-0"><Icon name="phone" class="w-6 h-6" /></span>
    <span class="flex-1">
      <span class="block text-xs font-bold uppercase tracking-wider text-white/85">National emergency hotline</span>
      <span class="block text-3xl font-extrabold tabular leading-tight">911</span>
    </span>
    <span class="btn bg-white text-accent hover:bg-white/90">Call now</span>
  </a>

  <div class="space-y-3 mb-5">
    <label class="sr-only" for="contact-search">Search hotlines</label>
    <input id="contact-search" type="search" bind:value={search} placeholder="Search by office or number" class="input" />
    <div class="chip-row" role="group" aria-label="Filter by category">
      {#each categories as cat}
        <button type="button" class="chip" aria-pressed={activeCategory === cat} onclick={() => (activeCategory = cat)}>{cat}</button>
      {/each}
    </div>
  </div>

  <ul class="card divide-y divide-line overflow-hidden">
    {#each filtered as contact, i (contact.id)}
      <li use:reveal={{ delay: Math.min(i, 5) * 40 }} class="reveal flex items-center gap-3 sm:gap-4 p-4">
        <span class="icon-tile hidden sm:inline-flex"><Icon name="phone" class="w-5 h-5" /></span>
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-ink">{contact.name}</p>
          <p class="text-xs text-subtle mt-0.5">{contact.category} · {contact.available}</p>
        </div>
        <a href={tel(contact.number)} class="btn btn-sm btn-secondary tabular shrink-0" aria-label="Call {contact.name} at {contact.number}">
          <Icon name="phone" class="w-4 h-4 text-accent" /> {contact.number}
        </a>
      </li>
    {:else}
      <li class="p-8 text-center text-sm text-subtle">No hotlines match your search.</li>
    {/each}
  </ul>
</div>
