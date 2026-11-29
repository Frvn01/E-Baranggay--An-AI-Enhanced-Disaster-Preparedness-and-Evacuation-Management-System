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

  /**
   * Neutralize spreadsheet formula injection (CWE-1236)
   * @param {string | number | boolean | null | undefined} val
   */
  function safeCsvCell(val) {
    const raw = String(val ?? '').replace(/\r?\n/g, ' ');
    const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    generating = true;
    /** @type {Array<Array<string | number>>} */
    let rows = [];
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (reportType === 'evacuation') {
      rows = [
        ['ID', 'Name', 'Zone', 'Address', 'HouseholdSize', 'Status', 'Center', 'Vulnerable'],
        ...data.residents.map(r => [r.id, r.name, r.zone, r.address, r.householdSize, r.status, r.center ?? '', r.vulnerable ? 'Yes' : 'No'])
      ];
    } else if (reportType === 'incidents') {
      rows = [
        ['ID', 'Type', 'Location', 'Severity', 'Status', 'Date', 'Time', 'ReportedBy'],
        ...data.incidents.map(i => [i.id, i.type, i.location, i.severity, i.status, i.date, i.time, i.reportedBy])
      ];
    } else {
      rows = [
        ['CenterID', 'CenterName', 'Address', 'Capacity', 'Occupied', 'Available', 'Status'],
        ...data.centers.map(c => [c.id, c.name, c.address, c.capacity, c.current, c.capacity - c.current, c.status])
      ];
    }

    const csv = rows.map(r => r.map(safeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ebarangay-${reportType}-${dateStamp}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    generating = false;
    generatedMsg = `Downloaded ebarangay-${reportType}-${dateStamp}.csv`;
    setTimeout(() => generatedMsg = '', 3500);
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
    <h1 class="text-2xl font-bold text-[#1D3557] text-balance">DRRM Report Generation</h1>
    <p class="text-sm text-[#495057] mt-1">Export structured CSV datasets or print official situation reports for {data.config.barangayName}</p>
  </div>

  <!-- Summary KPIs -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
    <StatCard label="Registered Households" value={data.residents.length} color="#1D3557" />
    <StatCard label="Evacuated" value={data.residents.filter(r => r.status === 'evacuated').length} color="#2D6A4F" />
    <StatCard label="Total Shelter Capacity" value={data.centers.reduce((s, c) => s + c.capacity, 0).toLocaleString()} color="#1D3557" />
    <StatCard label="Field Incidents" value={data.incidents.length} sub="{data.incidents.filter(i => i.status === 'resolved').length} resolved" color="#996300" />
  </div>

  <!-- Report Selector -->
  <div class="bg-white rounded-2xl border border-[#DEE2E6] p-6 no-print">
    <h2 class="font-bold text-[#1D3557] mb-4">Select Report Dataset</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
      {#each reportTypes as rt}
        <button
          type="button"
          onclick={() => reportType = rt.id}
          class="flex items-start gap-3 p-4 rounded-xl border text-left transition-colors"
          style={reportType === rt.id ? 'background: #EEF2F6; border-color: #1D3557;' : 'background: #FFFFFF; border-color: #DEE2E6;'}
        >
          <span class="w-4 h-4 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center" style="border-color: {reportType === rt.id ? '#1D3557' : '#ADB5BD'};">
            {#if reportType === rt.id}
              <span class="w-2 h-2 rounded-full bg-[#1D3557]"></span>
            {/if}
          </span>
          <div>
            <p class="text-sm font-semibold text-[#0D1117]">{rt.label}</p>
            <p class="text-xs text-[#495057] mt-0.5">{rt.desc}</p>
          </div>
        </button>
      {/each}
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onclick={exportCsv}
        disabled={generating}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm bg-[#1D3557] hover:bg-[#14263F] transition-colors"
      >
        <Icon name="download" class="w-4 h-4" />
        Export CSV
      </button>
      <button
        type="button"
        onclick={printReport}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-[#0D1117] text-sm border border-[#DEE2E6] hover:border-[#1D3557] transition-colors"
      >
        <Icon name="printer" class="w-4 h-4" />
        Print / Save PDF
      </button>

      {#if generatedMsg}
        <span class="animate-check inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#ECFDF5] text-[#1B4332]">
          <Icon name="check" class="w-3.5 h-3.5" />
          {generatedMsg}
        </span>
      {/if}
    </div>
  </div>

  <!-- Live Printable Preview Table -->
  <div class="bg-white rounded-2xl border border-[#DEE2E6] overflow-x-auto">
    <div class="px-5 py-4 border-b border-[#DEE2E6] flex items-center justify-between">
      <h2 class="font-bold text-[#1D3557]">Evacuation Center Utilization Preview</h2>
      <span class="text-xs tabular text-[#495057]">Generated {new Date().toLocaleDateString()}</span>
    </div>
    <table class="w-full min-w-[540px]">
      <thead>
        <tr class="bg-[#F8F9FA] border-b border-[#DEE2E6]">
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Center</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Capacity</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Occupied</th>
          <th class="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Available</th>
          <th class="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#495057]">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#DEE2E6]">
        {#each data.centers as c}
          <tr>
            <td class="px-5 py-3.5">
              <p class="text-sm font-semibold text-[#0D1117]">{c.name}</p>
              <p class="text-xs font-mono text-[#495057]">{c.id}</p>
            </td>
            <td class="px-5 py-3.5 text-sm tabular text-right text-[#0D1117]">{c.capacity.toLocaleString()}</td>
            <td class="px-5 py-3.5 text-sm tabular text-right text-[#0D1117]">{c.current.toLocaleString()}</td>
            <td class="px-5 py-3.5 text-sm tabular text-right font-semibold text-[#2D6A4F]">{(c.capacity - c.current).toLocaleString()}</td>
            <td class="px-5 py-3.5 text-xs font-semibold capitalize text-[#1D3557]">{c.status}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
