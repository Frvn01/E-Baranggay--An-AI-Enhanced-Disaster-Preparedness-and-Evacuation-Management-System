<!-- Admin Dashboard — uses server-loaded data (no PII in public bundle) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let evacuatedCount = $derived(data.residents.filter(r => r.status === 'evacuated').length);
  let unaccountedCount = $derived(data.residents.filter(r => r.status === 'unaccounted').length);
  let openCentersCount = $derived(data.centers.filter(c => c.status === 'open').length);
  let highAlertsCount = $derived(data.announcements.filter(a => a.severity === 'high').length);
  let ongoingIncidentsCount = $derived(data.incidents.filter(i => i.status === 'ongoing').length);

  /** @type {Record<string, string>} */
  const severityColor = { high: '#B91C1C', medium: '#996300', low: '#2D6A4F' };
  /** @type {Record<string, string>} */
  const statusColor = { ongoing: '#B91C1C', resolved: '#2D6A4F' };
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
      <h1 class="text-2xl font-bold text-[#1D3557] text-balance">BDRRMC Operations Dashboard</h1>
      <p class="text-sm text-[#495057] mt-1">Centralized disaster preparedness and manually updated evacuation status for {data.config.barangayName}</p>
    </div>
    <a
      href="/admin/ai-assessment"
      class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#14263F] transition-colors shrink-0"
    >
      <Icon name="cpu" class="w-4 h-4" />
      Run AI Risk Assessment
    </a>
  </div>

  <!-- Active Alert Strip -->
  <div class="p-4 rounded-2xl flex flex-wrap items-center gap-4 bg-[#FFF1F2] border border-[#FECACA]">
    <span class="animate-pulse-dot shrink-0 w-2.5 h-2.5 rounded-full bg-[#E63946]"></span>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-bold text-[#B91C1C]">{data.config.activeAlertLevel}</p>
      <p class="text-xs text-[#9F1239] mt-0.5">
        {highAlertsCount} high-severity bulletin active · {unaccountedCount} unaccounted household entries require BHERT verification
      </p>
    </div>
    <a href="/admin/announcements" class="text-xs font-semibold px-3.5 py-2 rounded-lg bg-[#E63946] text-white hover:bg-[#C1121F] transition-colors">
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
    <div class="animate-fade-up"><StatCard label="Open Incidents" value={ongoingIncidentsCount} sub="Ongoing response" color="#996300" /></div>
  </div>

  <!-- Main Operational Panels -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Shelter Occupancy -->
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-[#1D3557]">Evacuation Center Occupancy</h2>
        <a href="/admin/evacuation-centers" class="text-xs font-semibold text-[#E63946] hover:underline">Update counts →</a>
      </div>
      <div class="space-y-4">
        {#each data.centers as center}
          <div class="p-3 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-sm font-semibold text-[#0D1117] truncate">{center.name}</span>
              <span class="font-mono text-xs text-[#495057] shrink-0">{center.id}</span>
            </div>
            <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} compact={true} />
          </div>
        {/each}
      </div>
    </div>

    <!-- Resident Evacuation Status -->
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-[#1D3557]">Resident Evacuation Monitoring</h2>
        <a href="/admin/residents" class="text-xs font-semibold text-[#E63946] hover:underline">Manage registry →</a>
      </div>
      <div class="space-y-2">
        {#each data.residents.slice(0, 5) as r}
          <div
            class="flex items-center gap-3 p-2.5 rounded-xl border border-[#DEE2E6]"
            style="background: {r.status === 'unaccounted' ? '#FFF1F2' : '#FFFFFF'};"
          >
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background: {residentColor[r.status]};">
              {r.name[0]}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-[#0D1117] truncate">{r.name}</p>
              <p class="text-xs text-[#495057] truncate">{r.zone} · {r.address}</p>
            </div>
            {#if r.vulnerable}
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#FFF1F2] text-[#B91C1C] shrink-0">Priority</span>
            {/if}
            <span class="text-xs font-semibold shrink-0" style="color: {residentColor[r.status]};">
              {residentLabel[r.status]}
            </span>
          </div>
        {/each}
      </div>
    </div>

    <!-- Recent Incidents -->
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-[#1D3557]">Recent Field Incidents</h2>
        <a href="/admin/incidents" class="text-xs font-semibold text-[#E63946] hover:underline">All incidents →</a>
      </div>
      <div class="space-y-3">
        {#each data.incidents.slice(0, 4) as inc}
          <div class="flex items-start gap-3 p-3 rounded-xl border border-[#DEE2E6]">
            <span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style="background: {severityColor[inc.severity] ?? '#495057'};"></span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-mono text-[#495057]">{inc.id}</span>
                <span class="text-xs font-semibold capitalize" style="color: {statusColor[inc.status] ?? '#495057'};">{inc.status}</span>
                <span class="text-xs tabular text-[#495057]">{inc.date} · {inc.time}</span>
              </div>
              <p class="text-sm font-semibold text-[#0D1117] mt-0.5">{inc.type} — {inc.location}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Quick Operations -->
    <div class="bg-white rounded-2xl border border-[#DEE2E6] p-5">
      <h2 class="font-bold text-[#1D3557] mb-4">Administrative Shortcuts</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {#each [
          { href: '/admin/announcements', label: 'Publish Alert', desc: 'Notify residents', icon: 'bell', color: '#E63946' },
          { href: '/admin/residents', label: 'Evacuee Check-In', desc: 'Update household status', icon: 'users', color: '#2D6A4F' },
          { href: '/admin/reports', label: 'Export DRRM Report', desc: 'CSV & print summary', icon: 'document', color: '#1D3557' },
          { href: '/admin/settings', label: 'Barangay Settings', desc: 'Adapt local profile', icon: 'cog', color: '#1D3557' }
        ] as action}
          <a href={action.href} class="flex items-start gap-3 p-3.5 rounded-xl border border-[#DEE2E6] hover:border-[#1D3557] transition-colors group">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style="background: {action.color}14; color: {action.color};">
              <Icon name={action.icon} class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-[#0D1117] group-hover:text-[#1D3557]">{action.label}</p>
              <p class="text-xs text-[#495057] mt-0.5">{action.desc}</p>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </div>
</div>
