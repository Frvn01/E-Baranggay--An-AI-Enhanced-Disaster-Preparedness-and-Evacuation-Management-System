<!-- Preparedness Guides Page (Covers all 6 hazards from Scope & Limitations) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let activeId = $state('');
  let activeGuide = $derived(data.guides.find(g => g.id === activeId) ?? data.guides[0]);
  let activeTab = $state('before');
</script>

<svelte:head>
  <title>Disaster Preparedness Guides — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">6-Hazard Disaster Preparedness Guides</h1>
    <p class="mt-2 text-sm text-[#495057]">Action checklists before, during, and after Typhoon, Flood, Storm Surge, Earthquake, Landslide, and Fire</p>
  </div>

  <div class="flex flex-col lg:flex-row gap-6">
    <!-- Hazard selector (Heroicons only) -->
    <aside class="lg:w-60 shrink-0">
      <p class="text-xs font-semibold uppercase tracking-wide text-[#495057] mb-3">Hazard Type</p>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
        {#each data.guides as guide}
          <button
            type="button"
            onclick={() => { activeId = guide.id; activeTab = 'before'; }}
            class="flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors w-full"
            style={activeGuide?.id === guide.id
              ? 'background: #1D3557; border-color: #1D3557; color: #FFFFFF;'
              : 'background: #FFFFFF; border-color: #DEE2E6; color: #0D1117;'}
          >
            <Icon name={guide.icon} class="w-5 h-5 shrink-0" />
            <span class="text-sm font-medium">{guide.hazard}</span>
          </button>
        {/each}
      </div>
    </aside>

    <!-- Guide content -->
    <div class="flex-1 min-w-0">
      {#if activeGuide}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] overflow-hidden">
          <div class="px-6 py-5 border-b border-[#DEE2E6] flex items-start gap-4">
            <div class="w-11 h-11 rounded-xl bg-[#EEF2F6] text-[#1D3557] flex items-center justify-center shrink-0">
              <Icon name={activeGuide.icon} class="w-6 h-6" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-[#1D3557] text-balance">{activeGuide.hazard} Preparedness Checklist</h2>
              <p class="text-sm text-[#495057] mt-0.5">{activeGuide.summary}</p>
            </div>
          </div>

          <div class="border-b border-[#DEE2E6]">
            <div class="flex">
              {#each [['before', 'Before'], ['during', 'During'], ['after', 'After']] as [key, label]}
                <button
                  type="button"
                  onclick={() => activeTab = key}
                  class="flex-1 py-3 text-sm font-semibold transition-colors border-b-2"
                  style={activeTab === key
                    ? 'color: #1D3557; border-color: #1D3557;'
                    : 'color: #495057; border-color: transparent;'}
                >
                  {label}
                </button>
              {/each}
            </div>
          </div>

          <div class="p-6">
            {#if activeTab === 'before'}
              <h3 class="font-bold text-[#1D3557] mb-4">{activeGuide.beforeTitle}</h3>
              <ul class="space-y-3">
                {#each activeGuide.before as step, i}
                  <li class="flex items-start gap-3 animate-fade-up">
                    <span class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white tabular bg-[#1D3557]">{i + 1}</span>
                    <span class="text-sm leading-relaxed text-[#0D1117]">{step}</span>
                  </li>
                {/each}
              </ul>
            {:else if activeTab === 'during'}
              <h3 class="font-bold text-[#E63946] mb-4">{activeGuide.duringTitle}</h3>
              <ul class="space-y-3">
                {#each activeGuide.during as step, i}
                  <li class="flex items-start gap-3 animate-fade-up">
                    <span class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white tabular bg-[#E63946]">{i + 1}</span>
                    <span class="text-sm leading-relaxed text-[#0D1117]">{step}</span>
                  </li>
                {/each}
              </ul>
            {:else}
              <h3 class="font-bold text-[#2D6A4F] mb-4">{activeGuide.afterTitle}</h3>
              <ul class="space-y-3">
                {#each activeGuide.after as step, i}
                  <li class="flex items-start gap-3 animate-fade-up">
                    <span class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white tabular bg-[#2D6A4F]">{i + 1}</span>
                    <span class="text-sm leading-relaxed text-[#0D1117]">{step}</span>
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
        </div>

        <div class="mt-4 p-4 rounded-xl flex items-start gap-3 bg-[#FFF1F2] border border-[#FECACA]">
          <Icon name="alert" class="w-5 h-5 shrink-0 mt-0.5 text-[#B91C1C]" />
          <p class="text-xs leading-relaxed text-[#9F1239]">
            Prioritize direct evacuation instructions from Barangay 87 BDRRMC, BHERT personnel, and Tacloban City DRRMO over general checklists during an active emergency.
          </p>
        </div>
      {/if}
    </div>
  </div>
</div>
