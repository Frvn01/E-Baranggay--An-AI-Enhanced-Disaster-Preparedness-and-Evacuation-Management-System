<!-- Evacuation center detail -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import { centerStatus } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let center = $derived(data.centers.find((c) => c.id === page.params.id));

  /** @param {string | null | undefined} iso */
  function updatedLabel(iso) {
    if (!iso) return 'not yet updated';
    return new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short' });
  }
  /** @param {string} n */
  const tel = (n) => 'tel:' + String(n ?? '').replace(/[^\d+]/g, '');
</script>

<svelte:head>
  <title>{center?.name ?? 'Evacuation center'} — E-Baranggay</title>
</svelte:head>

<div class="page page-narrow">
  <a href="/evacuation-centers" class="btn btn-ghost btn-sm -ml-3 mb-4"><Icon name="arrowLeft" class="w-4 h-4" /> All centers</a>

  {#if center}
    {@const cs = centerStatus(center.status)}
    <article class="card overflow-hidden">
      <div class="p-5 sm:p-7 border-b border-line">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-ink">{center.name}</h1>
            <p class="text-sm text-subtle mt-1">{center.address}</p>
          </div>
          <span class="badge badge-dot" style="--badge: {cs.color}; --badge-bg: {cs.bg}">{cs.label}</span>
        </div>
        <p class="text-sm mt-3" style="color: {cs.color}">{cs.hint}</p>
      </div>

      <div class="p-5 sm:p-7 space-y-7">
        <div>
          <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} />
          <p class="text-xs text-muted mt-2">Headcount updated by barangay staff · {updatedLabel(center.occupancyUpdatedAt)}</p>
        </div>

        <div class="grid sm:grid-cols-2 gap-3">
          {#if center.lat != null && center.lng != null}
            <a href="https://www.google.com/maps/dir/?api=1&destination={center.lat},{center.lng}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
              <Icon name="mapPin" class="w-4 h-4" /> Directions
            </a>
          {/if}
          {#if center.contact}
            <a href={tel(center.contact)} class="btn btn-secondary tabular"><Icon name="phone" class="w-4 h-4" /> {center.contact}</a>
          {/if}
        </div>

        <dl class="grid sm:grid-cols-2 gap-5">
          <div>
            <dt class="label">Location</dt>
            <dd class="text-sm text-ink">{center.distance || '—'}</dd>
          </div>
          <div>
            <dt class="label">Elevation and safety</dt>
            <dd class="text-sm text-ink">{center.elevationNote || '—'}</dd>
          </div>
        </dl>

        {#if center.facilities.length}
          <section>
            <h2 class="label">Facilities</h2>
            <ul class="grid sm:grid-cols-2 gap-2">
              {#each center.facilities as f}
                <li class="flex items-center gap-2 text-sm text-ink"><Icon name="check" class="w-4 h-4 text-success" /> {f}</li>
              {/each}
            </ul>
          </section>
        {/if}

        {#if center.hazardTypes.length}
          <section>
            <h2 class="label">Safe during</h2>
            <div class="flex flex-wrap gap-2">
              {#each center.hazardTypes as hz}<span class="badge" style="--badge: var(--color-primary); --badge-bg: var(--color-primary-soft)">{hz}</span>{/each}
            </div>
          </section>
        {/if}
      </div>
    </article>

    <a href="/evacuation-routes" class="btn btn-secondary w-full mt-4"><Icon name="map" class="w-4 h-4" /> See it on the evacuation map</a>
  {:else}
    <div class="card card-pad text-center space-y-3">
      <p class="text-sm text-subtle">Evacuation center not found.</p>
      <a href="/evacuation-centers" class="btn btn-secondary btn-sm">Back to centers</a>
    </div>
  {/if}
</div>
