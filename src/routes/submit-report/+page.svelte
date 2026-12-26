<!-- Report an incident (validated and rate-limited in +page.server.js) -->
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
    { label: 'Flooding', icon: 'water' },
    { label: 'Storm Surge', icon: 'water' },
    { label: 'Fire', icon: 'fire' },
    { label: 'Power Outage', icon: 'bolt' },
    { label: 'Tree Fall', icon: 'wind' },
    { label: 'Landslide', icon: 'mountain' },
    { label: 'Road Damage', icon: 'alert' },
    { label: 'Medical Emergency', icon: 'plus' },
    { label: 'Missing Person', icon: 'user' }
  ];

  const severities = [
    { value: 'low', label: 'Low', desc: 'Minor hazard, no immediate threat', color: '#166534' },
    { value: 'medium', label: 'Medium', desc: 'Needs barangay inspection soon', color: '#92400e' },
    { value: 'high', label: 'High', desc: 'Urgent: people or homes at risk now', color: '#b91c1c' }
  ];

  let ready = $derived(Boolean(selectedType && location.trim() && selectedSeverity && description.trim() && (anonymous || name.trim())));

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
  <title>Report an incident — E-Baranggay</title>
</svelte:head>

<div class="page page-narrow">
  {#if showSuccess}
    <div class="card card-pad text-center animate-fade-up space-y-4">
      <div class="animate-check w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-success-soft text-success">
        <Icon name="check" class="w-8 h-8" strokeWidth={2.25} />
      </div>
      <h1 class="text-2xl font-extrabold text-ink">Report sent</h1>
      <p class="text-sm text-subtle">The Barangay 87 DRRM desk and BHERT will review it. Your reference number:</p>
      <p class="font-mono font-bold text-lg text-primary bg-primary-soft inline-block px-4 py-2 rounded-xl">{form?.incidentId}</p>
      <div class="notice notice-warning text-left">
        <Icon name="alert" class="w-5 h-5 shrink-0" />
        <p>If lives are in danger, call <strong>911</strong> now. Do not wait for a reply.</p>
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <button type="button" onclick={resetForm} class="btn btn-primary">Send another report</button>
        <a href="/evacuation-routes" class="btn btn-secondary">Find an evacuation center</a>
      </div>
    </div>
  {:else}
    <header class="page-header">
      <div>
        <p class="eyebrow"><Icon name="alert" class="w-4 h-4" /> Report an incident</p>
        <h1 class="page-title mt-1">Tell the barangay what is happening</h1>
        <p class="page-lead">Your report goes to the Barangay 87 DRRM desk and BHERT responders.</p>
      </div>
    </header>

    <div class="notice notice-danger mb-5">
      <Icon name="phone" class="w-5 h-5 shrink-0" />
      <p>Life-threatening emergency? Call <a href="tel:911" class="font-bold underline">911</a> or the barangay hotline <strong class="tabular">{data.config.hotline}</strong> first.</p>
    </div>

    {#if form?.error}
      <div class="notice notice-danger mb-5 animate-fade-up" role="alert">
        <Icon name="alert" class="w-5 h-5 shrink-0" />
        <p>{form.error}</p>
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
      class="card card-pad space-y-7"
    >
      <!-- Spam trap: hidden from people and screen readers; bots tend to fill it in. -->
      <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label for="rep-website">Website</label>
        <input id="rep-website" name="website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <fieldset>
        <legend class="label">1. What happened? <span class="text-accent">*</span></legend>
        <input type="hidden" name="type" value={selectedType} />
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {#each hazardTypes as t}
            {@const on = selectedType === t.label}
            <button
              type="button"
              aria-pressed={on}
              onclick={() => (selectedType = t.label)}
              class="flex items-center gap-2 min-h-12 px-3 rounded-xl border text-sm font-semibold text-left transition-colors {on ? 'bg-primary border-primary text-white' : 'bg-white border-line-strong text-ink hover:border-primary'}"
            >
              <Icon name={t.icon} class="w-4 h-4 shrink-0" /> {t.label}
            </button>
          {/each}
        </div>
      </fieldset>

      <div>
        <label for="rep-loc" class="label">2. Where? <span class="text-accent">*</span></label>
        <input id="rep-loc" name="location" type="text" bind:value={location} required maxlength="140" placeholder="e.g. Manlurip Road near Madison Park Hotel" class="input" />
      </div>

      <fieldset>
        <legend class="label">3. How serious? <span class="text-accent">*</span></legend>
        <input type="hidden" name="severity" value={selectedSeverity} />
        <div class="grid sm:grid-cols-3 gap-2">
          {#each severities as sev}
            {@const on = selectedSeverity === sev.value}
            <button
              type="button"
              aria-pressed={on}
              onclick={() => (selectedSeverity = sev.value)}
              class="flex flex-col items-start gap-0.5 p-3.5 rounded-xl border-2 text-left transition-colors"
              style={on ? `border-color: ${sev.color}; background: color-mix(in srgb, ${sev.color} 8%, white);` : 'border-color: var(--color-line); background: #fff;'}
            >
              <span class="flex items-center gap-2 text-sm font-bold" style="color: {sev.color}"><span class="w-2.5 h-2.5 rounded-full" style="background: {sev.color}"></span>{sev.label}</span>
              <span class="text-xs text-subtle">{sev.desc}</span>
            </button>
          {/each}
        </div>
      </fieldset>

      <div>
        <label for="rep-desc" class="label">4. Describe the situation <span class="text-accent">*</span></label>
        <textarea id="rep-desc" name="description" bind:value={description} required rows="4" maxlength="600" placeholder="Water depth, blocked lanes, injuries, number of households needing help…" class="input resize-y"></textarea>
      </div>

      <div class="space-y-3 pt-5 border-t border-line">
        <label class="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" name="anonymous" bind:checked={anonymous} class="w-5 h-5 rounded border-line-strong text-primary" />
          <span class="text-sm font-medium text-ink">Send without my name</span>
        </label>
        {#if !anonymous}
          <div>
            <label for="rep-name" class="label">Your name <span class="text-accent">*</span></label>
            <input id="rep-name" name="name" type="text" bind:value={name} required maxlength="80" autocomplete="name" placeholder="Juan Dela Cruz" class="input" />
            <p class="hint">Only barangay staff see your name, so they can follow up. See the <a href="/privacy" class="font-semibold text-primary underline">privacy notice</a>.</p>
          </div>
        {/if}
      </div>

      <button type="submit" disabled={loading || !ready} class="btn btn-accent btn-lg w-full">
        {#if loading}
          <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="white" stroke-width="4"></circle><path class="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
          Sending…
        {:else}
          <Icon name="send" class="w-4 h-4" /> Send report
        {/if}
      </button>
    </form>
  {/if}
</div>
