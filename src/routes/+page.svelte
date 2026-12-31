<!-- Home: what a resident needs first in an emergency -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import EvacuationMap from '#lib/components/features/EvacuationMap.svelte';
  import { centerStatus, alertSeverity } from '#lib/constants.js';
  import { countUp, reveal } from '#lib/motion.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let alertDismissed = $state(false);

  let highAlert = $derived(data.announcements.find((a) => a.severity === 'high'));
  let usableCenters = $derived(data.centers.filter((c) => c.status === 'open' || c.status === 'partial'));
  let spacesLeft = $derived(usableCenters.reduce((s, c) => s + Math.max(0, c.capacity - c.current), 0));
  let activeAlertCount = $derived(data.announcements.filter((a) => a.severity === 'high' || a.severity === 'medium').length);

  /** @param {string} n */
  const tel = (n) => 'tel:' + String(n ?? '').replace(/[^\d+]/g, '');

  const services = [
    { href: '/announcements', label: 'Announcements', desc: 'Official warnings and bulletins', icon: 'bell', color: '#c81e32' },
    { href: '/evacuation-centers', label: 'Evacuation centers', desc: 'Space left and facilities', icon: 'building', color: '#14294a' },
    { href: '/evacuation-routes', label: 'Evacuation map', desc: 'Safe routes and hazard zones', icon: 'map', color: '#166534' },
    { href: '/preparedness', label: 'Preparedness guides', desc: 'What to do before, during, after', icon: 'clipboard', color: '#92400e' },
    { href: '/emergency-contacts', label: 'Hotlines', desc: 'Barangay, BHERT, fire, police', icon: 'phone', color: '#1d4ed8' },
    { href: '/submit-report', label: 'Report an incident', desc: 'Flooding, fire, blocked roads', icon: 'alert', color: '#c81e32' }
  ];
</script>

<svelte:head>
  <title>E-Baranggay — {data.config.barangayName} disaster preparedness</title>
  <meta name="description" content="Disaster preparedness and evacuation information for Barangay 87, Tacloban City, Leyte." />
</svelte:head>

{#if highAlert && !alertDismissed}
  <div class="bg-accent text-white animate-slide-down">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3">
      <span class="animate-pulse-ring shrink-0 w-2.5 h-2.5 rounded-full bg-white"></span>
      <a href="/announcements/{highAlert.id}" class="flex-1 min-w-0 text-sm font-medium truncate hover:underline">
        <span class="font-bold">High alert:</span> {highAlert.title}
      </a>
      <button type="button" onclick={() => (alertDismissed = true)} class="p-1.5 rounded-lg hover:bg-white/15" aria-label="Hide alert">
        <Icon name="x" class="w-4 h-4" />
      </button>
    </div>
  </div>
{/if}

<!-- Hero -->
<section class="relative overflow-hidden bg-primary text-white">
  <div class="absolute inset-0 opacity-60" style="background: radial-gradient(60rem 30rem at 85% -10%, rgb(214 40 57 / 0.35), transparent 60%), radial-gradient(40rem 25rem at -10% 110%, rgb(56 189 248 / 0.18), transparent 60%);" aria-hidden="true"></div>
  <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
    <p class="rise-in inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80">
      <Icon name="mapPin" class="w-4 h-4" /> {data.config.barangayName} · {data.config.municipality}
    </p>
    <h1 class="rise-in mt-3 text-[2rem] sm:text-6xl font-extrabold leading-[1.05] tracking-tight max-w-3xl" style="--rise-delay: 60ms">
      Know where to go before the storm arrives.
    </h1>
    <p class="rise-in mt-4 text-base sm:text-lg text-white/80 max-w-2xl" style="--rise-delay: 120ms">
      Official alerts, open evacuation centers, safe routes and hotlines for Barangay 87, kept up to date by barangay staff.
    </p>

    <div class="rise-in mt-7 grid grid-cols-1 sm:flex sm:flex-wrap gap-3" style="--rise-delay: 180ms">
      <a href="/evacuation-routes" class="btn btn-lg bg-white text-primary hover:bg-white/90">
        <Icon name="mapPin" class="w-5 h-5" /> Find the nearest open center
      </a>
      <a href="/submit-report" class="btn btn-lg btn-accent">
        <Icon name="alert" class="w-5 h-5" /> Report an incident
      </a>
      <a href="tel:911" class="btn btn-lg border-white/30 text-white hover:bg-white/10">
        <Icon name="phone" class="w-5 h-5" /> Call 911
      </a>
    </div>

    <dl class="rise-in mt-9 grid grid-cols-3 gap-3 max-w-xl" style="--rise-delay: 240ms">
      <div class="rounded-2xl bg-white/10 px-4 py-3">
        <dt class="text-xs text-white/70">Centers open</dt>
        <dd class="font-display text-2xl font-extrabold tabular"><span use:countUp={usableCenters.length}>{usableCenters.length}</span><span class="text-white/60 text-base">/{data.centers.length}</span></dd>
      </div>
      <div class="rounded-2xl bg-white/10 px-4 py-3">
        <dt class="text-xs text-white/70">Spaces left</dt>
        <dd class="font-display text-2xl font-extrabold tabular" use:countUp={spacesLeft}>{spacesLeft.toLocaleString()}</dd>
      </div>
      <div class="rounded-2xl bg-white/10 px-4 py-3">
        <dt class="text-xs text-white/70">Active alerts</dt>
        <dd class="font-display text-2xl font-extrabold tabular" use:countUp={activeAlertCount}>{activeAlertCount}</dd>
      </div>
    </dl>
  </div>
</section>

<div class="page space-y-12">
  <!-- Map -->
  <section class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="section-title">Evacuation map</h2>
        <p class="section-lead">Tap a pin for space left, or find the nearest open center from where you are.</p>
      </div>
      <a href="/evacuation-routes" class="btn btn-ghost btn-sm">Routes and hazard zones <Icon name="chevronRight" class="w-4 h-4" /></a>
    </div>
    <EvacuationMap centers={data.centers} compact />
  </section>

  <!-- Services -->
  <section class="space-y-4">
    <h2 class="section-title">Services for residents</h2>
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
      {#each services as s, i}
        <a href={s.href} class="reveal card card-hover p-4 flex flex-col sm:flex-row sm:items-center gap-3" use:reveal={{ delay: Math.min(i, 5) * 60 }}>
          <span class="icon-tile" style="--tile: {s.color}"><Icon name={s.icon} class="w-5 h-5" /></span>
          <span class="min-w-0">
            <span class="block font-semibold text-sm text-ink">{s.label}</span>
            <span class="block text-xs text-subtle mt-0.5">{s.desc}</span>
          </span>
        </a>
      {/each}
    </div>
  </section>

  <!-- Latest announcements -->
  <section class="space-y-4">
    <div class="flex items-end justify-between gap-3">
      <div>
        <h2 class="section-title">Latest announcements</h2>
        <p class="section-lead">From the Barangay 87 BDRRMC and Tacloban City DRRMO</p>
      </div>
      <a href="/announcements" class="btn btn-ghost btn-sm">See all <Icon name="chevronRight" class="w-4 h-4" /></a>
    </div>
    <div class="grid gap-3">
      {#each data.announcements.slice(0, 3) as ann, i (ann.id)}
        {@const sev = alertSeverity(ann.severity)}
        <a href="/announcements/{ann.id}" use:reveal={{ delay: i * 60 }} class="reveal card card-hover p-4 sm:p-5 flex gap-4" style="border-left: 4px solid {sev.color};">
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="badge badge-dot" style="--badge: {sev.color}; --badge-bg: {sev.bg}">{sev.label}</span>
              <span class="text-xs text-muted tabular">{ann.date} · {ann.time}</span>
            </div>
            <h3 class="font-semibold text-ink">{ann.title}</h3>
            <p class="text-sm text-subtle mt-1 line-clamp-2">{ann.content}</p>
          </div>
          <Icon name="chevronRight" class="w-5 h-5 shrink-0 self-center text-muted" />
        </a>
      {:else}
        <p class="card card-pad text-sm text-subtle">No announcements right now.</p>
      {/each}
    </div>
  </section>

  <!-- Centers -->
  <section class="space-y-4">
    <div class="flex items-end justify-between gap-3">
      <div>
        <h2 class="section-title">Evacuation centers</h2>
        <p class="section-lead">Headcounts are entered by barangay staff, not sensors.</p>
      </div>
      <a href="/evacuation-centers" class="btn btn-ghost btn-sm">All centers <Icon name="chevronRight" class="w-4 h-4" /></a>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {#each data.centers as center, i (center.id)}
        {@const cs = centerStatus(center.status)}
        <a href="/evacuation-centers/{center.id}" use:reveal={{ delay: Math.min(i, 5) * 60 }} class="reveal card card-hover p-5 flex flex-col gap-3">
          <div class="flex items-start justify-between gap-3">
            <h3 class="font-semibold text-ink">{center.name}</h3>
            <span class="badge badge-dot shrink-0" style="--badge: {cs.color}; --badge-bg: {cs.bg}">{cs.label}</span>
          </div>
          <p class="text-xs text-subtle -mt-1">{center.distance}</p>
          <div class="mt-auto"><CapacityMeter current={center.current} capacity={center.capacity} status={center.status} compact /></div>
        </a>
      {/each}
    </div>
  </section>

  <!-- Hotline strip -->
  <section use:reveal class="reveal card card-pad flex flex-col sm:flex-row sm:items-center gap-4 bg-accent-soft border-[#f3c4c4]">
    <span class="icon-tile" style="--tile: var(--color-accent)"><Icon name="phone" class="w-5 h-5" /></span>
    <div class="flex-1">
      <p class="font-bold text-ink">In immediate danger? Call for help first.</p>
      <p class="text-sm text-subtle">Barangay hotline {data.config.hotline} · City DRRMO {data.config.drrmoHotline}</p>
    </div>
    <div class="flex flex-wrap gap-2">
      <a href="tel:911" class="btn btn-accent">Call 911</a>
      <a href={tel(data.config.hotline)} class="btn btn-secondary">Call barangay</a>
    </div>
  </section>
</div>
