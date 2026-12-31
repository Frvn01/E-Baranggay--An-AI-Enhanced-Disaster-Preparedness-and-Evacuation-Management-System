<!-- Preparedness guides: before / during / after for the six hazards -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let activeId = $state('');
  let activeTab = $state('before');
  let activeGuide = $derived(data.guides.find((g) => g.id === activeId) ?? data.guides[0]);

  const phases = [
    { key: 'before', label: 'Before', color: 'var(--color-primary)' },
    { key: 'during', label: 'During', color: 'var(--color-accent)' },
    { key: 'after', label: 'After', color: 'var(--color-success)' }
  ];
  let phase = $derived(phases.find((p) => p.key === activeTab) ?? phases[0]);
  let steps = $derived(activeGuide ? /** @type {string[]} */ (activeGuide[/** @type {'before'|'during'|'after'} */ (activeTab)]) : []);
  let stepTitle = $derived(activeGuide ? activeGuide[/** @type {'beforeTitle'|'duringTitle'|'afterTitle'} */ (`${activeTab}Title`)] : '');
</script>

<svelte:head>
  <title>Preparedness guides — E-Baranggay</title>
</svelte:head>

<div class="page">
  <header class="page-header">
    <div>
      <p class="eyebrow"><Icon name="clipboard" class="w-4 h-4" /> Preparedness guides</p>
      <h1 class="page-title mt-1">What to do before, during and after</h1>
      <p class="page-lead">Checklists for typhoon, flood, storm surge, earthquake, landslide and fire.</p>
    </div>
  </header>

  <div class="chip-row mb-5 lg:hidden" role="group" aria-label="Choose a hazard">
    {#each data.guides as g (g.id)}
      <button type="button" class="chip inline-flex items-center gap-1.5" aria-pressed={activeGuide?.id === g.id} onclick={() => { activeId = g.id; activeTab = 'before'; }}>
        <Icon name={g.icon ?? 'shield'} class="w-4 h-4" /> {g.hazard}
      </button>
    {/each}
  </div>

  <div class="flex flex-col lg:flex-row gap-6 items-start">
    <nav class="hidden lg:block w-60 shrink-0 card p-2" aria-label="Hazards">
      {#each data.guides as g (g.id)}
        {@const active = activeGuide?.id === g.id}
        <button
          type="button"
          onclick={() => { activeId = g.id; activeTab = 'before'; }}
          aria-current={active ? 'true' : undefined}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-colors {active ? 'bg-primary text-white' : 'text-ink hover:bg-surface'}"
        >
          <Icon name={g.icon ?? 'shield'} class="w-5 h-5 shrink-0" /> {g.hazard}
        </button>
      {/each}
    </nav>

    {#if activeGuide}
      <article class="flex-1 min-w-0 card overflow-hidden w-full">
        <div class="p-5 sm:p-6 border-b border-line flex items-start gap-4">
          <span class="icon-tile"><Icon name={activeGuide.icon ?? 'shield'} class="w-6 h-6" /></span>
          <div>
            <h2 class="text-xl font-extrabold text-ink">{activeGuide.hazard}</h2>
            <p class="text-sm text-subtle mt-0.5">{activeGuide.summary}</p>
          </div>
        </div>

        <div class="px-5 sm:px-6 pt-4">
          <div class="segmented w-full grid grid-cols-3" role="tablist" aria-label="Phase">
            {#each phases as p}
              <button type="button" role="tab" aria-selected={activeTab === p.key} onclick={() => (activeTab = p.key)}>{p.label}</button>
            {/each}
          </div>
        </div>

        <div class="p-5 sm:p-6" role="tabpanel">
          <h3 class="font-bold mb-4" style="color: {phase.color}">{stepTitle}</h3>
          {#key stepTitle + steps.join('|')}
          <ol class="space-y-3">
            {#each steps as step, i}
              <li class="rise-in flex items-start gap-3" style="--rise-delay: {Math.min(i, 5) * 50}ms">
                <span class="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white tabular" style="background: {phase.color}">{i + 1}</span>
                <span class="text-[15px] leading-relaxed text-ink pt-0.5">{step}</span>
              </li>
            {/each}
          </ol>
          {/key}
        </div>
      </article>
    {/if}
  </div>

  <div class="notice notice-danger mt-6">
    <Icon name="alert" class="w-5 h-5 shrink-0" />
    <p>During an emergency, follow direct instructions from the Barangay 87 BDRRMC, BHERT and Tacloban City DRRMO over these general checklists.</p>
  </div>
</div>
