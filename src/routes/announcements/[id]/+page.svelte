<!-- Single announcement -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { alertSeverity } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let ann = $derived(data.announcements.find((a) => a.id === page.params.id));
</script>

<svelte:head>
  <title>{ann?.title ?? 'Announcement'} — E-Baranggay</title>
</svelte:head>

<div class="page page-narrow">
  <a href="/announcements" class="btn btn-ghost btn-sm -ml-3 mb-4"><Icon name="arrowLeft" class="w-4 h-4" /> All announcements</a>

  {#if ann}
    {@const sev = alertSeverity(ann.severity)}
    <article class="card overflow-hidden">
      <div class="p-5 sm:p-7" style="background: {sev.bg}; border-bottom: 1px solid {sev.border};">
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <span class="badge badge-dot" style="--badge: {sev.color}; --badge-bg: #ffffff">{sev.label}</span>
          <span class="text-xs text-subtle tabular">{ann.date} · {ann.time}</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-ink">{ann.title}</h1>
        <p class="text-sm text-subtle mt-2">Issued by {ann.issuedBy}</p>
      </div>
      <div class="p-5 sm:p-7 space-y-6">
        <p class="text-base leading-relaxed text-ink whitespace-pre-line">{ann.content}</p>
        {#if ann.affectedZones?.length}
          <div>
            <p class="label">Affected zones</p>
            <div class="flex flex-wrap gap-2">
              {#each ann.affectedZones as zone}<span class="badge">{zone}</span>{/each}
            </div>
          </div>
        {/if}
      </div>
    </article>

    <div class="mt-4 grid sm:grid-cols-2 gap-3">
      <a href="/evacuation-routes" class="btn btn-primary"><Icon name="mapPin" class="w-4 h-4" /> Find the nearest open center</a>
      <a href="/emergency-contacts" class="btn btn-secondary"><Icon name="phone" class="w-4 h-4" /> Hotlines</a>
    </div>

    <div class="notice notice-warning mt-4">
      <Icon name="info" class="w-5 h-5 shrink-0" />
      <p>Confirm urgent evacuation orders with Barangay 87 DRRM officials, PAGASA bulletins and Tacloban City DRRMO advisories.</p>
    </div>
  {:else}
    <div class="card card-pad text-center space-y-3">
      <p class="text-sm text-subtle">Announcement not found.</p>
      <a href="/announcements" class="btn btn-secondary btn-sm">Back to announcements</a>
    </div>
  {/if}
</div>
