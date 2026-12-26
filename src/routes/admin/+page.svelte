<!-- Admin Dashboard — uses server-loaded data (no PII in public bundle) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import { incidentStatus, isOpenIncident } from '#lib/constants.js';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let evacuatedCount = $derived(data.residents.filter(r => r.status === 'evacuated').length);
  let unaccountedCount = $derived(data.residents.filter(r => r.status === 'unaccounted').length);
  let openCentersCount = $derived(data.centers.filter(c => c.status === 'open').length);
  let highAlertsCount = $derived(data.announcements.filter(a => a.severity === 'high').length);
  let ongoingIncidentsCount = $derived(data.incidents.filter(isOpenIncident).length);

  /** @type {Record<string, string>} */
  const severityColor = { high: '#B91C1C', medium: '#996300', low: '#2D6A4F' };
  /** @type {Record<string, string>} */
  const residentColor = { home: '#495057', evacuated: '#2D6A4F', unaccounted: '#B91C1C' };
  /** @type {Record<string, string>} */
  const residentLabel = { home: 'At Home', evacuated: 'Evacuated', unaccounted: 'Unaccounted' };
</script>

<svelte:head>
  <title>Admin Dashboard — E-Baranggay</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <h1 class="page-title text-balance">BDRRMC Operations Dashboard</h1>
      <p class="text-sm text-subtle mt-1">Centralized disaster preparedness and manually updated evacuation status for {data.config.barangayName}</p>
    </div>
    <a
      href="/admin/ai-assessment"
      class="btn btn-primary shrink-0"
    >
      <Icon name="cpu" class="w-4 h-4" />
      Run AI Risk Assessment
    </a>
  </div>

  <!-- Active Alert Strip -->
  <div class="p-4 rounded-2xl flex flex-wrap items-center gap-4 bg-danger-soft border border-[#f3c4c4]">
    <span class="animate-pulse-dot shrink-0 w-2.5 h-2.5 rounded-full bg-accent"></span>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-bold text-danger">{data.config.activeAlertLevel}</p>
      <p class="text-xs text-danger mt-0.5">
        {highAlertsCount} high-severity bulletin active · {unaccountedCount} unaccounted household entries require BHERT verification
      </p>
    </div>
    <a href="/admin/announcements" class="btn btn-accent btn-sm">
      Manage Alerts
    </a>
  </div>

  <!-- KPI Grid -->
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 stagger">
    <div class="animate-fade-up"><StatCard label="Registered Households" value={data.residents.length} sub="Monitored sample" color="#1D3557" /></div>
    <div class="animate-fade-up"><StatCard label="Evacuated" value={evacuatedCount} sub="Confirmed safe" color="#2D6A4F" /></div>
    <div class="animate-fade-up"><StatCard label="Unaccounted" value={unaccountedCount} sub="Needs BHERT check" color="#E63946" /></div>
    <div class="animate-fade-up"><StatCard label="Open Shelters" value="{openCentersCount}/{data.centers.length}" sub="Operational" color="#2D6A4F" /></div>
    <div class="animate-fade-up"><StatCard label="Active Alerts" value={highAlertsCount} sub="High priority" color="#E63946" /></div>
    <div class="animate-fade-up"><StatCard label="Open Incidents" value={ongoingIncidentsCount} sub="Not yet resolved" color="#996300" /></div>
  </div>

  <!-- Main Operational Panels -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Shelter Occupancy -->
    <div class="card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-primary">Evacuation Center Occupancy</h2>
        <a href="/admin/evacuation-centers" class="text-xs font-semibold text-accent hover:underline">Update counts →</a>
      </div>
      <div class="space-y-4">
        {#each data.centers as center}
          <div class="p-3 rounded-xl bg-surface border border-line">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-sm font-semibold text-ink truncate">{center.name}</span>
              <span class="font-mono text-xs text-subtle shrink-0">{center.id}</span>
            </div>
            <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} compact={true} />
          </div>
        {/each}
      </div>
    </div>

    <!-- Resident Evacuation Status -->
    <div class="card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-primary">Resident Evacuation Monitoring</h2>
        <a href="/admin/residents" class="text-xs font-semibold text-accent hover:underline">Manage registry →</a>
      </div>
      <div class="space-y-2">
        {#each data.residents.slice(0, 5) as r}
          <div
            class="flex items-center gap-3 p-2.5 rounded-xl border border-line"
            style="background: {r.status === 'unaccounted' ? '#FFF1F2' : '#FFFFFF'};"
          >
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background: {residentColor[r.status]};">
              {r.name[0]}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-ink truncate">{r.name}</p>
              <p class="text-xs text-subtle truncate">{r.zone} · {r.address}</p>
            </div>
            {#if r.vulnerable}
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-danger-soft text-danger shrink-0">Priority</span>
            {/if}
            <span class="text-xs font-semibold shrink-0" style="color: {residentColor[r.status]};">
              {residentLabel[r.status]}
            </span>
          </div>
        {/each}
      </div>
    </div>

    <!-- Recent Incidents -->
    <div class="card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-primary">Recent Field Incidents</h2>
        <a href="/admin/incidents" class="text-xs font-semibold text-accent hover:underline">All incidents →</a>
      </div>
      <div class="space-y-3">
        {#each data.incidents.slice(0, 4) as inc}
          <div class="flex items-start gap-3 p-3 rounded-xl border border-line">
            <span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style="background: {severityColor[inc.severity] ?? '#495057'};"></span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-mono text-subtle">{inc.id}</span>
                <span class="text-xs font-semibold" style="color: {incidentStatus(inc.status).color};">{incidentStatus(inc.status).label}</span>
                <span class="text-xs tabular text-subtle">{inc.date} · {inc.time}</span>
              </div>
              <p class="text-sm font-semibold text-ink mt-0.5">{inc.type} — {inc.location}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Quick Operations -->
    <div class="card p-5">
      <h2 class="font-bold text-primary mb-4">Administrative Shortcuts</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {#each [
          { href: '/admin/announcements', label: 'Publish Alert', desc: 'Notify residents', icon: 'bell', color: '#E63946' },
          { href: '/admin/residents', label: 'Evacuee Check-In', desc: 'Update household status', icon: 'users', color: '#2D6A4F' },
          { href: '/admin/reports', label: 'Export DRRM Report', desc: 'CSV & print summary', icon: 'document', color: '#1D3557' },
          { href: '/admin/settings', label: 'Barangay Settings', desc: 'Adapt local profile', icon: 'cog', color: '#1D3557' }
        ] as action}
          <a href={action.href} class="flex items-start gap-3 p-3.5 rounded-xl border border-line hover:border-primary transition-colors group">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style="background: {action.color}14; color: {action.color};">
              <Icon name={action.icon} class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-ink group-hover:text-primary">{action.label}</p>
              <p class="text-xs text-subtle mt-0.5">{action.desc}</p>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </div>
</div>
