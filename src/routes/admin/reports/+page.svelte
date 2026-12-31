<!-- Admin: Report Generation (Live CSV Download with CWE-1236 sanitization + Print/PDF) -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let generating = $state(false);
  let generatedMsg = $state('');
  let reportType = $state('comprehensive');

  const reportTypes = [
    { id: 'evacuation', label: 'Evacuation Status Report', desc: 'Registered households, zones, vulnerable tags, and center assignments' },
    { id: 'incidents', label: 'Incident Report Summary', desc: 'All community field reports with severity and resolution state' },
    { id: 'centers', label: 'Evacuation Center Utilization', desc: 'Capacity, occupancy, and remaining beds per shelter' },
    { id: 'comprehensive', label: 'Comprehensive BDRRMC Report', desc: 'Combined summary of shelters, residents, alerts, and incidents' }
  ];

  // The CSV is built on the server (./export), which records every export in the audit log.
  function exportCsv() {
    generating = true;
    const link = document.createElement('a');
    link.href = `/admin/reports/export?type=${encodeURIComponent(reportType)}`;
    link.download = '';
    link.click();
    generating = false;
    const includesResidents = reportType === 'evacuation' || reportType === 'comprehensive';
    generatedMsg = `Downloading ${reportType} report${includesResidents ? ' (this export is recorded in the audit log)' : ''}`;
    setTimeout(() => (generatedMsg = ''), 4500);
  }

  function printReport() {
    if (typeof window !== 'undefined') window.print();
  }
</script>

<svelte:head>
  <title>Report Generation — Admin — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto space-y-6">
  <div>
    <h1 class="page-title text-balance">DRRM Report Generation</h1>
    <p class="text-sm text-subtle mt-1">Export structured CSV datasets or print official situation reports for {data.config.barangayName}</p>
  </div>

  <!-- Summary KPIs -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
    <StatCard label="Registered Households" value={data.counts.households} color="#14294a" />
    <StatCard label="Evacuated" value={data.counts.evacuated} color="#2D6A4F" />
    <StatCard label="Total Shelter Capacity" value={data.centers.reduce((s, c) => s + c.capacity, 0).toLocaleString()} color="#14294a" />
    <StatCard label="Field Incidents" value={data.counts.incidents} sub="{data.counts.resolvedIncidents} resolved" color="#996300" />
  </div>

  <!-- Report Selector -->
  <div class="card p-6 no-print">
    <h2 class="font-bold text-primary mb-4">Select Report Dataset</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
      {#each reportTypes as rt}
        <button
          type="button"
          onclick={() => reportType = rt.id}
          class="flex items-start gap-3 p-4 rounded-xl border text-left transition-colors"
          style={reportType === rt.id ? 'background: #EEF2F6; border-color: #14294a;' : 'background: #FFFFFF; border-color: #DEE2E6;'}
        >
          <span class="w-4 h-4 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center" style="border-color: {reportType === rt.id ? '#14294a' : '#ADB5BD'};">
            {#if reportType === rt.id}
              <span class="w-2 h-2 rounded-full bg-primary"></span>
            {/if}
          </span>
          <div>
            <p class="text-sm font-semibold text-ink">{rt.label}</p>
            <p class="text-xs text-subtle mt-0.5">{rt.desc}</p>
          </div>
        </button>
      {/each}
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onclick={exportCsv}
        disabled={generating}
        class="btn btn-primary"
      >
        <Icon name="download" class="w-4 h-4" />
        Export CSV
      </button>
      <button
        type="button"
        onclick={printReport}
        class="btn btn-secondary"
      >
        <Icon name="printer" class="w-4 h-4" />
        Print / Save PDF
      </button>

      {#if generatedMsg}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-success-soft text-success">
          <Icon name="check" class="w-3.5 h-3.5" />
          {generatedMsg}
        </span>
      {/if}
    </div>
  </div>

  <!-- Live Printable Preview Table -->
  <div class="card overflow-x-auto">
    <div class="px-5 py-4 border-b border-line flex items-center justify-between">
      <h2 class="font-bold text-primary">Evacuation Center Utilization Preview</h2>
      <span class="text-xs tabular text-subtle">Generated {new Date().toLocaleDateString()}</span>
    </div>
    <table class="w-full min-w-[540px]">
      <thead>
        <tr class="bg-surface border-b border-line">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Center</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Capacity</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Occupied</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Available</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-subtle">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        {#each data.centers as c}
          <tr>
            <td class="px-5 py-3.5">
              <p class="text-sm font-semibold text-ink">{c.name}</p>
              <p class="text-xs font-mono text-subtle">{c.id}</p>
            </td>
            <td class="px-5 py-3.5 text-sm tabular text-right text-ink">{c.capacity.toLocaleString()}</td>
            <td class="px-5 py-3.5 text-sm tabular text-right text-ink">{c.current.toLocaleString()}</td>
            <td class="px-5 py-3.5 text-sm tabular text-right font-semibold text-success">{(c.capacity - c.current).toLocaleString()}</td>
            <td class="px-5 py-3.5 text-xs font-semibold capitalize text-primary">{c.status}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
