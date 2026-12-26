<!-- Submit Incident Report (server-validated & rate-limited via +page.server.js) -->
<script>
  import { enhance } from '$app/forms';
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
  let { data, form } = $props();

  let selectedType = $state('');
  let selectedSeverity = $state('');
  let anonymous = $state(false);
  let location = $state('');
  let description = $state('');
  let name = $state('');
  let loading = $state(false);
  let dismissedSuccess = $state(false);

  const showSuccess = $derived(Boolean(form?.success) && !dismissedSuccess);

  const hazardTypes = [
    'Flooding', 'Storm Surge', 'Fire', 'Power Outage',
    'Tree Fall', 'Landslide', 'Road Damage', 'Medical Emergency', 'Missing Person'
  ];

  const severities = [
    { value: 'low', label: 'Low — Minor hazard, no immediate threat', color: '#2D6A4F' },
    { value: 'medium', label: 'Medium — Requires barangay inspection soon', color: '#996300' },
    { value: 'high', label: 'High — Urgent emergency dispatch required', color: '#E63946' }
  ];

  function resetForm() {
    dismissedSuccess = true;
    selectedType = '';
    selectedSeverity = '';
    anonymous = false;
    location = '';
    description = '';
    name = '';
  }
</script>

<svelte:head>
  <title>Submit Incident Report — E-Baranggay</title>
</svelte:head>

<div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
  {#if showSuccess}
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-8 text-center animate-fade-up">
      <div class="animate-check w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-[#ECFDF5] text-[#2D6A4F]">
        <Icon name="check" class="w-8 h-8" strokeWidth={2.25} />
      </div>
      <h1 class="text-2xl font-bold text-[#1D3557] mb-2 text-balance">Incident Report Logged</h1>
      <p class="text-sm text-[#495057] mb-4">Your report has been forwarded to the Barangay 87 DRRM operations desk.</p>
      <p class="text-sm font-mono tabular mb-6 px-4 py-2 rounded-lg inline-block bg-[#EEF2F6] text-[#1D3557] font-semibold">
        {form?.incidentId}
      </p>
      <div class="p-4 rounded-xl text-left mb-6 bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#996300] leading-relaxed">
        Barangay 87 officials and BHERT responders review incoming reports continuously. Call <strong>911</strong> immediately if lives are in danger.
      </div>
      <div class="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onclick={resetForm}
          class="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors"
        >
          Submit Another Report
        </button>
        <a href="/evacuation-centers" class="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#DEE2E6] text-[#0D1117] hover:border-[#1D3557]">
          View Evacuation Centers
        </a>
      </div>
    </div>
  {:else}
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Report a Hazard or Emergency</h1>
      <p class="mt-2 text-sm text-[#495057]">Send incident locations directly to Barangay 87 DRRM and BHERT responders</p>
    </div>

    <div class="p-4 rounded-xl flex items-start gap-3 mb-6 bg-[#FFF1F2] border border-[#FECACA]">
      <Icon name="alert" class="w-5 h-5 shrink-0 mt-0.5 text-[#B91C1C]" />
      <p class="text-sm text-[#9F1239]">
        For immediate life-threatening emergencies, call <strong>911</strong> or Barangay Hotline <strong class="tabular">{data.config.hotline}</strong>.
      </p>
    </div>

    {#if form?.error}
      <div class="p-4 rounded-xl mb-6 bg-[#FFF1F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] flex items-start gap-2.5 animate-slide-in">
        <Icon name="alert" class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{form.error}</span>
      </div>
    {/if}

    <form
      method="POST"
      use:enhance={() => {
        loading = true;
        dismissedSuccess = false;
        return async ({ update }) => {
          loading = false;
          await update();
        };
      }}
      class="bg-white rounded-2xl border border-[#DEE2E6] p-6 space-y-5"
    >
      <div class="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
        <input
          type="checkbox"
          id="rep-anon"
          name="anonymous"
          bind:checked={anonymous}
          class="w-4 h-4 rounded text-[#1D3557]"
        />
        <label for="rep-anon" class="text-sm font-medium text-[#0D1117]">Submit report anonymously</label>
      </div>

      {#if !anonymous}
        <div>
          <label for="rep-name" class="block text-sm font-medium text-[#1D3557] mb-1.5">Full Name</label>
          <input
            id="rep-name"
            name="name"
            type="text"
            bind:value={name}
            required={!anonymous}
            placeholder="Juan Dela Cruz"
            class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white focus:border-[#1D3557] outline-none"
          />
          <p class="text-xs text-[#495057] mt-1">
            Your name is seen only by barangay staff. See the <a href="/privacy" class="font-semibold text-[#1D3557] underline">privacy notice</a>.
          </p>
        </div>
      {/if}

      <!-- Spam trap: hidden from people and screen readers; automated bots tend to fill it in. -->
      <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label for="rep-website">Website</label>
        <input id="rep-website" name="website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <fieldset>
        <legend class="block text-sm font-medium text-[#1D3557] mb-2">
          Incident Type <span class="text-[#E63946]">*</span>
        </legend>
        <input type="hidden" name="type" value={selectedType} />
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {#each hazardTypes as type}
            <button
              type="button"
              onclick={() => selectedType = type}
              class="px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors text-left"
              style={selectedType === type
                ? 'background: #1D3557; color: #FFFFFF; border-color: #1D3557;'
                : 'background: #FFFFFF; color: #0D1117; border-color: #DEE2E6;'}
            >
              {type}
            </button>
          {/each}
        </div>
      </fieldset>

      <div>
        <label for="rep-loc" class="block text-sm font-medium text-[#1D3557] mb-1.5">
          Location in Barangay 87 <span class="text-[#E63946]">*</span>
        </label>
        <input
          id="rep-loc"
          name="location"
          type="text"
          bind:value={location}
          required
          placeholder="e.g., Manlurip Road near Madison Park Hotel"
          class="w-full px-3.5 py-2.5 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white focus:border-[#1D3557] outline-none"
        />
      </div>

      <fieldset>
        <legend class="block text-sm font-medium text-[#1D3557] mb-2">
          Severity Level <span class="text-[#E63946]">*</span>
        </legend>
        <input type="hidden" name="severity" value={selectedSeverity} />
        <div class="space-y-2">
          {#each severities as sev}
            <button
              type="button"
              onclick={() => selectedSeverity = sev.value}
              class="w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors"
              style={selectedSeverity === sev.value
                ? `background: ${sev.color}12; border-color: ${sev.color}; color: ${sev.color};`
                : 'background: #FFFFFF; border-color: #DEE2E6; color: #0D1117;'}
            >
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background: {sev.color};"></span>
              <span class="text-sm font-medium">{sev.label}</span>
            </button>
          {/each}
        </div>
      </fieldset>

      <div>
        <label for="rep-desc" class="block text-sm font-medium text-[#1D3557] mb-1.5">
          Situation Description <span class="text-[#E63946]">*</span>
        </label>
        <textarea
          id="rep-desc"
          name="description"
          bind:value={description}
          required
          rows="4"
          placeholder="Describe water depth, blocked lanes, injuries, or number of households needing assistance…"
          class="w-full px-3.5 py-3 rounded-xl border border-[#DEE2E6] text-sm text-[#0D1117] bg-white focus:border-[#1D3557] outline-none resize-none"
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={loading || !selectedType || !location || !selectedSeverity || !description}
        class="w-full py-3.5 rounded-xl font-bold text-white bg-[#E63946] hover:bg-[#C1121F] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {#if loading}
          <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="white" stroke-width="4"></circle>
            <path class="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          Submitting Report…
        {:else}
          <Icon name="send" class="w-4 h-4" />
          Submit Incident Report
        {/if}
      </button>
    </form>
  {/if}
</div>
