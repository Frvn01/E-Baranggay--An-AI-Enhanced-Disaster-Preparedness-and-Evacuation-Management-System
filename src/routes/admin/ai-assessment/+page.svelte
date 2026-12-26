<!-- Admin: AI-Supported Disaster Risk Assessment (Hybrid Weighted Criteria + Live Barangay Data) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let hazardType = $state('Typhoon');
  let signalLevel = $state('Signal 2');
  let rainIntensity = $state('Heavy');
  let coastalProximity = $state('< 100m from coast');
  let populationDensity = $state('High (> 300/ha)');
  let previousIncidents = $state('1–3 incidents');
  let infrastructureCondition = $state('Fair condition');

  let loading = $state(false);
  let progress = $state(0);
  let stepLabel = $state('Initializing assessment…');

  let result = $derived(form?.assessment ?? null);
  let liveCtx = $derived(result?.liveContext ?? data.liveContext);

  const hazardTypes = ['Typhoon', 'Flood', 'Storm Surge', 'Landslide', 'Earthquake', 'Fire'];
  const signals = ['Signal 1', 'Signal 2', 'Signal 3', 'Signal 4', 'Signal 5', 'N/A'];
  const intensityOptions = ['Light', 'Moderate', 'Heavy', 'Intense', 'Extreme'];
  const proximityOptions = ['< 100m from coast', '100–500m', '500m–1km', '> 1km'];
  const densityOptions = ['Low (< 100/ha)', 'Medium (100–300/ha)', 'High (> 300/ha)'];
  const incidentOptions = ['None in past year', '1–3 incidents', '4–10 incidents', '10+ incidents'];
  const infrastructureOptions = ['Good condition', 'Fair condition', 'Poor/damaged', 'Critical'];

  let canAssess = $derived(Boolean(hazardType && coastalProximity && populationDensity));

  /** @type {ReturnType<typeof setInterval> | null} */
  let timer = null;

  function startProgressAnimation() {
    loading = true;
    progress = 18;
    stepLabel = 'Validating defined hazard & exposure criteria…';

    const stages = [
      { pct: 46, label: 'Incorporating Barangay 87 open incidents & shelter records…' },
      { pct: 76, label: 'Computing multi-factor risk & operational pressure…' },
      { pct: 92, label: data.geminiConfigured ? 'Synthesizing Gemini AI decision-support briefing…' : 'Finalizing decision-support summary…' }
    ];
    let idx = 0;

    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      if (idx < stages.length) {
        progress = stages[idx].pct;
        stepLabel = stages[idx].label;
        idx += 1;
      }
    }, 280);
  }

  function stopProgressAnimation() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    progress = 100;
    loading = false;
  }
</script>

<svelte:head>
  <title>AI Risk Assessment — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div>
      <h1 class="page-title text-balance">AI-Supported Disaster Risk Assessment</h1>
      <p class="text-sm text-subtle mt-1">
        Combines defined assessment criteria with recorded Barangay 87 system data for {data.config.barangayName}
      </p>
    </div>
    <span class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-primary border border-[#BFDBFE] shrink-0">
      {data.geminiConfigured ? 'Hybrid AI: Weighted Criteria + Live Data + Gemini' : 'Hybrid Engine: Weighted Criteria + Live System Data'}
    </span>
  </div>

  <!-- Decision-Support Disclaimer -->
  <div class="p-4 rounded-xl flex items-start gap-3 bg-warning-soft border border-[#f5d9a8]">
    <Icon name="info" class="w-5 h-5 shrink-0 mt-0.5 text-warning" />
    <p class="text-sm text-warning leading-relaxed">
      <strong class="text-ink">Supporting Decision Tool Only:</strong> Outputs analyze defined hazard criteria alongside manually recorded Barangay 87 shelter, household, and incident data. They do not predict exact disaster occurrence, timing, or location, and must not replace official PAGASA, PHIVOLCS, NDRRMC, or BDRRMC decisions.
    </p>
  </div>

  <!-- System Disaster Information Inputs Currently Loaded -->
  <div class="card p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <h2 class="text-xs font-semibold uppercase tracking-wide text-subtle">Available Barangay 87 System Data Included in Assessment</h2>
      <span class="text-xs text-subtle tabular">Pulled directly from server records</span>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="p-3 rounded-xl bg-surface border border-line">
        <div class="text-lg font-bold tabular text-primary">{liveCtx.ongoingIncidentsCount}</div>
        <div class="text-xs text-subtle">Ongoing Incident Reports ({liveCtx.highSeverityIncidentsCount} high)</div>
      </div>
      <div class="p-3 rounded-xl bg-surface border border-line">
        <div class="text-lg font-bold tabular text-primary">{liveCtx.shelterUtilizationPct}%</div>
        <div class="text-xs text-subtle">Shelter Occupancy ({liveCtx.availableSpaces.toLocaleString()} spaces left)</div>
      </div>
      <div class="p-3 rounded-xl bg-surface border border-line">
        <div class="text-lg font-bold tabular text-accent">{liveCtx.unaccountedCount}</div>
        <div class="text-xs text-subtle">Unaccounted Households</div>
      </div>
      <div class="p-3 rounded-xl bg-surface border border-line">
        <div class="text-lg font-bold tabular text-warning">{liveCtx.vulnerablePendingCount}</div>
        <div class="text-xs text-subtle">Priority Households Not Evacuated</div>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Input Parameters -->
    <form
      method="POST"
      action="?/assess"
      use:enhance={() => {
        startProgressAnimation();
        return async ({ update }) => {
          await update({ reset: false });
          stopProgressAnimation();
        };
      }}
      class="lg:col-span-6 card p-6 space-y-5"
    >
      <h2 class="font-bold text-primary">Risk Assessment Criteria</h2>

      <input type="hidden" name="hazardType" value={hazardType} />
      <input type="hidden" name="signalLevel" value={signalLevel} />
      <input type="hidden" name="rainIntensity" value={rainIntensity} />

      <fieldset>
        <legend class="block text-sm font-medium text-primary mb-2">Hazard Type <span class="text-accent">*</span></legend>
        <div class="grid grid-cols-3 gap-2">
          {#each hazardTypes as ht}
            <button
              type="button"
              onclick={() => (hazardType = ht)}
              class="chip" aria-pressed={hazardType === ht}
            >
              {ht}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend class="block text-sm font-medium text-primary mb-2">PAGASA Tropical Cyclone Signal</legend>
        <div class="grid grid-cols-3 gap-2">
          {#each signals as s}
            <button
              type="button"
              onclick={() => (signalLevel = s)}
              class="chip" aria-pressed={signalLevel === s}
            >
              {s}
            </button>
          {/each}
        </div>
      </fieldset>

      <fieldset>
        <legend class="block text-sm font-medium text-primary mb-2">Rainfall / Hazard Intensity</legend>
        <div class="flex gap-2 flex-wrap">
          {#each intensityOptions as opt}
            <button
              type="button"
              onclick={() => (rainIntensity = opt)}
              class="chip" aria-pressed={rainIntensity === opt}
            >
              {opt}
            </button>
          {/each}
        </div>
      </fieldset>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="ai-prox" class="label">Coastal Proximity</label>
          <select id="ai-prox" name="coastalProximity" bind:value={coastalProximity} class="w-full px-3 py-2.5 rounded-xl border border-line text-sm bg-white text-ink">
            {#each proximityOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-dens" class="label">Population Density</label>
          <select id="ai-dens" name="populationDensity" bind:value={populationDensity} class="w-full px-3 py-2.5 rounded-xl border border-line text-sm bg-white text-ink">
            {#each densityOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-hist" class="label">Historical Incidents</label>
          <select id="ai-hist" name="previousIncidents" bind:value={previousIncidents} class="w-full px-3 py-2.5 rounded-xl border border-line text-sm bg-white text-ink">
            {#each incidentOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="ai-infra" class="label">Infrastructure Readiness</label>
          <select id="ai-infra" name="infrastructureCondition" bind:value={infrastructureCondition} class="w-full px-3 py-2.5 rounded-xl border border-line text-sm bg-white text-ink">
            {#each infrastructureOptions as opt}
              <option value={opt}>{opt}</option>
            {/each}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={!canAssess || loading}
        class="btn btn-primary w-full"
      >
        <Icon name="cpu" class="w-4 h-4" />
        {loading ? 'Analyzing Criteria & System Data…' : 'Run AI Risk Assessment'}
      </button>
    </form>

    <!-- Output Panel -->
    <div class="lg:col-span-6 space-y-4">
      {#if loading}
        <div class="card p-6 space-y-4">
          <h2 class="font-bold text-primary">Computing Risk Profile</h2>
          <p class="text-sm text-subtle">{stepLabel}</p>
          <div class="h-2.5 rounded-full bg-surface-3 overflow-hidden">
            <div class="h-full rounded-full bg-primary transition-all duration-300" style="width: {progress}%;"></div>
          </div>
          <div class="text-right text-xs font-semibold tabular text-subtle">{progress}%</div>
          {#each [1, 2, 3] as _}
            <div class="skeleton h-10 w-full"></div>
          {/each}
        </div>
      {:else if result}
        <div class="animate-fade-up bg-white rounded-2xl border p-6 space-y-5" style="border-color: {result.color}50;">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-bold text-primary">Risk Assessment Output</h2>
              <p class="text-xs text-subtle mt-0.5 tabular">
                {result.engineMode === 'hybrid-gemini' ? 'Gemini AI + Weighted Criteria + System Records' : 'Weighted Criteria + System Records'} · {result.generatedAt}
              </p>
            </div>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-md bg-warning-soft text-warning">Decision support only</span>
          </div>

          <div class="text-center py-5 rounded-xl border" style="border-color: {result.color}30; background: {result.color}0C;">
            <div class="text-4xl font-bold tabular" style="color: {result.color};">{result.score}%</div>
            <div class="text-xl font-bold mt-0.5" style="color: {result.color};">{result.level} Risk — {result.criteria.hazardType}</div>
            <div class="mt-3 mx-auto max-w-xs h-2.5 rounded-full bg-surface-3 overflow-hidden">
              <div class="h-full rounded-full" style="width: {result.score}%; background: {result.color};"></div>
            </div>
          </div>

          <div class="bg-surface p-3.5 rounded-xl border border-line space-y-2">
            {#if result.aiGenerated}
              <p class="inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded bg-primary-soft text-primary">
                <Icon name="cpu" class="w-3.5 h-3.5" />
                AI-generated summary and actions (Gemini): for review by authorized officials
              </p>
            {/if}
            <p class="text-sm text-ink leading-relaxed">{result.narrative}</p>
          </div>

          <!-- Explainable Factor Breakdown -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-subtle mb-3">Factor Contribution Breakdown</h3>
            <div class="space-y-2.5">
              {#each result.factors as f}
                <div>
                  <div class="flex justify-between text-xs mb-1">
                    <span class="font-medium text-ink">{f.name}</span>
                    <span class="tabular font-semibold text-subtle">{f.impact}%</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-surface-3 overflow-hidden">
                    <div class="h-full rounded-full bg-primary" style="width: {f.impact}%;"></div>
                  </div>
                </div>
              {/each}
            </div>
          </div>

          <div>
            <h3 class="text-sm font-bold text-primary mb-3">Recommended Barangay Actions</h3>
            <ul class="space-y-2">
              {#each result.recommendations as rec, i}
                <li class="flex items-start gap-2.5">
                  <span class="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white tabular mt-0.5" style="background: {result.color};">{i + 1}</span>
                  <span class="text-sm leading-relaxed text-ink">{rec}</span>
                </li>
              {/each}
            </ul>
          </div>

          <div class="pt-4 border-t border-line">
            <h3 class="text-xs font-semibold uppercase tracking-wide text-subtle mb-2">What this score is based on</h3>
            <ul class="space-y-1.5 list-disc pl-4">
              {#each result.dataNotes as note}
                <li class="text-xs text-subtle leading-relaxed">{note}</li>
              {/each}
            </ul>
            <p class="text-xs text-subtle mt-2">
              This is a decision-support estimate. It does not predict whether, where or when a disaster will happen, and it
              does not replace official PAGASA, PHIVOLCS or NDRRMC warnings or the decisions of authorized personnel.
            </p>
          </div>
        </div>
      {:else}
        <div class="card p-10 text-center">
          <div class="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-primary-soft text-primary">
            <Icon name="cpu" class="w-7 h-7" />
          </div>
          <h3 class="font-bold text-primary mb-1">Ready for Assessment</h3>
          <p class="text-sm text-subtle">Choose the hazard and exposure criteria, then run the assessment to compute a Barangay 87 decision-support risk profile incorporating live incident, resident, and shelter records.</p>
        </div>
      {/if}
    </div>
  </div>

  <!-- Assessment history (saved on every run) -->
  <div class="card overflow-x-auto">
    <div class="px-5 py-4 border-b border-line">
      <h2 class="font-bold text-primary">Recent Assessments</h2>
      <p class="text-xs text-subtle mt-0.5">Every assessment is saved so the BDRRMC can review how the risk picture changed.</p>
    </div>
    {#if data.history.length === 0}
      <p class="px-5 py-8 text-center text-sm text-subtle">No assessments yet.</p>
    {:else}
      <table class="w-full min-w-[560px]">
        <thead>
          <tr class="bg-surface border-b border-line">
            {#each ['When', 'Hazard', 'Score', 'Level', 'Method', 'By'] as h}
              <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">{h}</th>
            {/each}
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          {#each data.history as h (h.id)}
            <tr>
              <td class="px-5 py-3 text-xs tabular text-subtle">{h.at}</td>
              <td class="px-5 py-3 text-sm text-ink">{h.hazardType}</td>
              <td class="px-5 py-3 text-sm font-semibold tabular text-ink">{h.score}%</td>
              <td class="px-5 py-3 text-sm text-ink">{h.level}</td>
              <td class="px-5 py-3 text-xs text-subtle">{h.engineMode === 'hybrid-gemini' ? 'Weighted + Gemini AI' : 'Weighted criteria'}</td>
              <td class="px-5 py-3 text-xs font-semibold text-primary">{h.actor}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>
