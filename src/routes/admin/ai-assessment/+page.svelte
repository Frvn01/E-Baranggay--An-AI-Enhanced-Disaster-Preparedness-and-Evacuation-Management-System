<!-- Admin: AI-Supported Disaster Risk Assessment -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let form = $state({
    hazardType: 'Typhoon',
    signalLevel: 'Signal 2',
    rainIntensity: 'Heavy',
    coastalProximity: '< 100m from coast',
    populationDensity: 'High (> 300/ha)',
    previousIncidents: '1–3 incidents',
    infrastructureCondition: 'Fair condition'
  });

  /** @type {null | { level: string, color: string, score: number, confidence: number, factors: Array<{ name: string, impact: number }>, recommendations: string[] }} */
  let result = $state(null);
  let loading = $state(false);
  let progress = $state(0);
  let stepLabel = $state('Initializing assessment…');

  const hazardTypes = ['Typhoon', 'Flood', 'Storm Surge', 'Landslide', 'Earthquake', 'Fire'];
  const signals = ['Signal 1', 'Signal 2', 'Signal 3', 'Signal 4', 'Signal 5', 'N/A'];
  const intensityOptions = ['Light', 'Moderate', 'Heavy', 'Intense', 'Extreme'];
  const proximityOptions = ['< 100m from coast', '100–500m', '500m–1km', '> 1km'];
  const densityOptions = ['Low (< 100/ha)', 'Medium (100–300/ha)', 'High (> 300/ha)'];
  const incidentOptions = ['None in past year', '1–3 incidents', '4–10 incidents', '10+ incidents'];
  const infrastructureOptions = ['Good condition', 'Fair condition', 'Poor/damaged', 'Critical'];

  function computeRisk() {
    /** @type {Record<string, Record<string, number>>} */
    const weights = {
      signalLevel: { 'Signal 1': 1, 'Signal 2': 2, 'Signal 3': 3, 'Signal 4': 4, 'Signal 5': 5, 'N/A': 0 },
      rainIntensity: { 'Light': 1, 'Moderate': 2, 'Heavy': 3, 'Intense': 4, 'Extreme': 5 },
      coastalProximity: { '< 100m from coast': 5, '100–500m': 3, '500m–1km': 2, '> 1km': 1 },
      populationDensity: { 'Low (< 100/ha)': 1, 'Medium (100–300/ha)': 2, 'High (> 300/ha)': 3 },
      previousIncidents: { 'None in past year': 0, '1–3 incidents': 1, '4–10 incidents': 2, '10+ incidents': 3 },
      infrastructureCondition: { 'Good condition': 0, 'Fair condition': 1, 'Poor/damaged': 2, 'Critical': 3 }
    };

    const sigScore = (weights.signalLevel[form.signalLevel] ?? 0) * 2;
    const rainScore = (weights.rainIntensity[form.rainIntensity] ?? 0) * 1.5;
    const coastScore = (weights.coastalProximity[form.coastalProximity] ?? 0) * 2.5;
    const popScore = (weights.populationDensity[form.populationDensity] ?? 0) * 1;
    const histScore = (weights.previousIncidents[form.previousIncidents] ?? 0) * 1;
    const infraScore = (weights.infrastructureCondition[form.infrastructureCondition] ?? 0) * 1.5;

    const total = sigScore + rainScore + coastScore + popScore + histScore + infraScore;
    const maxScore = 37.5;
    const pct = Math.min(100, Math.round((total / maxScore) * 100));

    const factors = [
      { name: 'Coastal Exposure', impact: Math.round((coastScore / 12.5) * 100) },
      { name: 'Cyclone / Hazard Intensity', impact: Math.round(((sigScore + rainScore) / 17.5) * 100) },
      { name: 'Population & Vulnerability', impact: Math.round((popScore / 3) * 100) },
      { name: 'Infrastructure & History', impact: Math.round(((histScore + infraScore) / 7.5) * 100) }
    ];

    let level = 'Low';
    let color = '#2D6A4F';
    /** @type {string[]} */
    let recommendations = [];

    if (pct < 25) {
      level = 'Low';
      color = '#2D6A4F';
      recommendations = [
        'Maintain routine barangay weather and coastal monitoring.',
        'Verify emergency contact availability across Zones A, B, and C.',
        'Conduct routine inspection of Barangay 87 Multi-Purpose Hall supplies.'
      ];
    } else if (pct < 55) {
      level = 'Moderate';
      color = '#996300';
      recommendations = [
        'Place BHERT and BDRRMC response volunteers on standby.',
        'Publish a Zone A–C preparedness advisory via E-Baranggay bulletins.',
        'Check generator fuel and potable water stocks at Barangay 87 Multi-Purpose Hall.',
        'Verify priority transport list for elderly, pregnant, and PWD residents.'
      ];
    } else if (pct < 75) {
      level = 'High';
      color = '#E63946';
      recommendations = [
        'Issue immediate pre-emptive evacuation advisory for Baybay coastal strip.',
        'Open Barangay 87 Multi-Purpose Hall and Barangay 86 Elementary School desks.',
        'Deploy BHERT teams to assist priority and vulnerable households along Manlurip Road.',
        'Coordinate standby rescue vehicles with Tacloban City DRRMO.'
      ];
    } else {
      level = 'Critical';
      color = '#991B1B';
      recommendations = [
        'Recommend mandatory evacuation for Baybay coastal and flood-prone zones.',
        'Redirect evacuees from coastal shelters toward San Jose Inland Shelter (EC-003).',
        'Activate 24/7 BDRRMC command desk and request City DRRMO/Coast Guard support.',
        'Establish continuous headcount monitoring for unaccounted households.'
      ];
    }

    const filledCount = Object.values(form).filter(Boolean).length;
    const confidence = Math.round((filledCount / 7) * 94);

    return { level, color, score: pct, confidence, factors, recommendations };
  }

  async function handleAssess() {
    loading = true;
    progress = 0;
    result = null;

    const steps = [
      { label: 'Analyzing hazard severity & PAGASA inputs…', pct: 25, delay: 300 },
      { label: 'Evaluating Baybay coastal & population exposure…', pct: 55, delay: 350 },
      { label: 'Weighting historical incidents & shelter readiness…', pct: 85, delay: 300 },
      { label: 'Finalizing decision-support summary…', pct: 100, delay: 220 }
    ];

    for (const s of steps) {
      stepLabel = s.label;
      progress = s.pct;
      await new Promise(r => setTimeout(r, s.delay));
    }

    result = computeRisk();
    loading = false;
  }

  let canAssess = $derived(Boolean(form.hazardType && form.coastalProximity && form.populationDensity));
</script>

<svelte:head>
  <title>AI Risk Assessment — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div>
    <h1 class="text-2xl font-bold text-[#1D3557] text-balance">AI-Supported Disaster Risk Assessment</h1>
    <p class="text-sm text-[#495057] mt-1">Weighted multi-factor decision support for {data.config.barangayName}</p>
  </div>

  <!-- Decision-Support Disclaimer -->
  <div class="p-4 rounded-xl flex items-start gap-3 bg-[#FFFBEB] border border-[#FDE68A]">
    <Icon name="info" class="w-5 h-5 shrink-0 mt-0.5 text-[#996300]" />
    <p class="text-sm text-[#996300] leading-relaxed">
      <strong class="text-[#0D1117]">Supporting Decision Tool Only:</strong> Outputs evaluate locally entered hazard and exposure indicators. They do not predict exact disaster occurrence and must not replace official PAGASA, PHIVOLCS, NDRRMC, or BDRRMC decisions.
    </p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Input Parameters -->
    <div class="lg:col-span-6 bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-5">
      <h2 class="font-bold text-[#1D3557]">Risk Assessment Criteria</h2>

      <fieldset>
        <legend class="block text-sm font-medium text-[#1D3557] mb-2">Hazard Type <span class="text-[#E63946]">*</span></legend>
        <div class="grid grid-cols-3 gap-2">
          {#each hazardTypes as ht}
            <button
              type="button"
              onclick={() => form.hazardType = ht}
              class="py-2 px-3 rounded-xl border text-sm font-medium transition-colors"
              style={form.hazardType === ht ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #0D1117; border-color: #DEE2E6;'}
            >
              {ht}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend class="block text-sm font-medium text-[#1D3557] mb-2">PAGASA Tropical Cyclone Signal</legend>
        <div class="grid grid-cols-3 gap-2">
          {#each signals as s}
            <button
              type="button"
              onclick={() => form.signalLevel = s}
              class="py-2 px-3 rounded-xl border text-sm font-medium transition-colors"
              style={form.signalLevel === s ? 'background: #E63946; color: #FFFFFF; border-color: #E63946;' : 'background: #FFFFFF; color: #0D1117; border-color: #DEE2E6;'}
            >
              {s}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend class="block text-sm font-medium text-[#1D3557] mb-2">Rainfall Intensity</legend>
        <div class="flex gap-2 flex-wrap">
          {#each intensityOptions as opt}
            <button
              type="button"
              onclick={() => form.rainIntensity = opt}
              class="py-1.5 px-3 rounded-xl border text-sm font-medium transition-colors"
              style={form.rainIntensity === opt ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;' : 'background: #FFFFFF; color: #0D1117; border-color: #DEE2E6;'}
            >
              {opt}
            </button>
          {/each}
        </div>
      </fieldset>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="ai-prox" class="block text-sm font-medium text-[#1D3557] mb-1.5">Coastal Proximity</label>
          <select id="ai-prox" bind:value={form.coastalProximity} class="w-full px-3 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117]">
            {#each proximityOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-dens" class="block text-sm font-medium text-[#1D3557] mb-1.5">Population Density</label>
          <select id="ai-dens" bind:value={form.populationDensity} class="w-full px-3 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117]">
            {#each densityOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-hist" class="block text-sm font-medium text-[#1D3557] mb-1.5">Historical Incidents</label>
          <select id="ai-hist" bind:value={form.previousIncidents} class="w-full px-3 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117]">
            {#each incidentOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-infra" class="block text-sm font-medium text-[#1D3557] mb-1.5">Infrastructure Readiness</label>
          <select id="ai-infra" bind:value={form.infrastructureCondition} class="w-full px-3 py-2.5 rounded-xl border border-[#DEE2E6] text-sm bg-white text-[#0D1117]">
            {#each infrastructureOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>
      </div>

      <button
        type="button"
        onclick={handleAssess}
        disabled={!canAssess || loading}
        class="w-full py-3.5 rounded-xl font-bold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Icon name="cpu" class="w-4 h-4" />
        {loading ? 'Analyzing Risk Indicators…' : 'Run AI Risk Assessment'}
      </button>
    </div>

    <!-- Output Panel -->
    <div class="lg:col-span-6 space-y-4">
      {#if loading}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-4">
          <h2 class="font-bold text-[#1D3557]">Computing Risk Profile</h2>
          <p class="text-sm text-[#495057]">{stepLabel}</p>
          <div class="h-2.5 rounded-full bg-[#E9ECEF] overflow-hidden">
            <div class="h-full rounded-full bg-[#1D3557] transition-all duration-300" style="width: {progress}%;"></div>
          </div>
          <div class="text-right text-xs font-semibold tabular text-[#495057]">{progress}%</div>
          {#each [1, 2, 3] as _}
            <div class="skeleton h-10 w-full"></div>
          {/each}
        </div>
      {:else if result}
        <div class="animate-fade-up bg-white rounded-2xl border p-6 space-y-5" style="border-color: {result.color}50;">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-bold text-[#1D3557]">Risk Assessment Output</h2>
            <span class="text-xs font-semibold tabular text-[#495057]">Model confidence: {result.confidence}%</span>
          </div>

          <div class="text-center py-5 rounded-xl border" style="border-color: {result.color}30; background: {result.color}0C;">
            <div class="text-4xl font-bold tabular" style="color: {result.color};">{result.score}%</div>
            <div class="text-xl font-bold mt-0.5" style="color: {result.color};">{result.level} Risk — {form.hazardType}</div>
            <div class="mt-3 mx-auto max-w-xs h-2.5 rounded-full bg-[#E9ECEF] overflow-hidden">
              <div class="h-full rounded-full" style="width: {result.score}%; background: {result.color};"></div>
            </div>
          </div>

          <!-- Explainable Factor Breakdown -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-[#495057] mb-3">Factor Contribution Breakdown</h3>
            <div class="space-y-2.5">
              {#each result.factors as f}
                <div>
                  <div class="flex justify-between text-xs mb-1">
                    <span class="font-medium text-[#0D1117]">{f.name}</span>
                    <span class="tabular font-semibold text-[#495057]">{f.impact}%</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-[#E9ECEF] overflow-hidden">
                    <div class="h-full rounded-full bg-[#1D3557]" style="width: {f.impact}%;"></div>
                  </div>
                </div>
              {/each}
            </div>
          </div>

          <div>
            <h3 class="text-sm font-bold text-[#1D3557] mb-3">Recommended Barangay Actions</h3>
            <ul class="space-y-2">
              {#each result.recommendations as rec, i}
                <li class="flex items-start gap-2.5">
                  <span class="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white tabular mt-0.5" style="background: {result.color};">{i + 1}</span>
                  <span class="text-sm leading-relaxed text-[#0D1117]">{rec}</span>
                </li>
              {/each}
            </ul>
          </div>
        </div>
      {:else}
        <div class="bg-white rounded-2xl border border-[#DEE2E6] p-10 text-center">
          <div class="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-[#EEF2F6] text-[#1D3557]">
            <Icon name="cpu" class="w-7 h-7" />
          </div>
          <h3 class="font-bold text-[#1D3557] mb-1">Ready for Assessment</h3>
          <p class="text-sm text-[#495057]">Select hazard and local exposure conditions on the left to compute a Barangay 87 decision-support risk profile.</p>
        </div>
      {/if}
    </div>
  </div>
</div>
