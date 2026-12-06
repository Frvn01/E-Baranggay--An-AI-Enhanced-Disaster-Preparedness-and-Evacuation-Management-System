<!-- Homepage: Barangay 87 Disaster Preparedness & Evacuation Hub -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import CapacityMeter from '#lib/components/ui/CapacityMeter.svelte';
  import BarangayMap from '#lib/components/features/BarangayMap.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();

  let alertDismissed = $state(false);

  let latestAlert = $derived(
    data.announcements.find(a => a.severity === 'high') ?? data.announcements[0]
  );

  let totalCapacity = $derived(data.centers.reduce((s, c) => s + c.capacity, 0));
  let totalOccupied = $derived(data.centers.reduce((s, c) => s + c.current, 0));
  let openCentersCount = $derived(data.centers.filter(c => c.status === 'open').length);
  let activeAlertCount = $derived(
    data.announcements.filter(a => a.severity === 'high' || a.severity === 'medium').length
  );

  const quickLinks = [
    { href: '/announcements', label: 'Announcements & Alerts', desc: 'Official warnings and flood bulletins', icon: 'bell', color: '#E63946' },
    { href: '/evacuation-centers', label: 'Evacuation Centers', desc: 'Staff-updated shelter capacity and amenities', icon: 'building', color: '#1D3557' },
    { href: '/evacuation-routes', label: 'Barangay 87 Evacuation Map', desc: 'Manlurip & Cogon safe inland routes', icon: 'map', color: '#2D6A4F' },
    { href: '/preparedness', label: 'Preparedness Guides', desc: '6-hazard checklists before, during, after', icon: 'clipboard', color: '#996300' },
    { href: '/emergency-contacts', label: 'Emergency Contacts', desc: 'Barangay 87, BHERT, Fire, Police, 911', icon: 'phone', color: '#1D3557' },
    { href: '/submit-report', label: 'Report an Incident', desc: 'Send flooding or hazard reports directly', icon: 'alert', color: '#E63946' },
  ];

  /** @type {Record<string, { bg: string, text: string, border: string, label: string }>} */
  const severityMap = {
    high:   { bg: '#FFF1F2', text: '#B91C1C', border: '#FECACA', label: 'High Alert' },
    medium: { bg: '#FFFBEB', text: '#996300', border: '#FDE68A', label: 'Advisory' },
    low:    { bg: '#ECFDF5', text: '#1B4332', border: '#A7F3D0', label: 'All Clear' },
    info:   { bg: '#EFF6FF', text: '#1D3557', border: '#BFDBFE', label: 'Notice' }
  };
</script>

<svelte:head>
  <title>E-Baranggay — {data.config.barangayName} Evacuation &amp; Preparedness Hub</title>
  <meta name="description" content="AI-Enhanced Disaster Preparedness and Evacuation Management System for Barangay 87, Tacloban City, Leyte." />
</svelte:head>

<!-- Active Emergency Alert Strip -->
{#if latestAlert && !alertDismissed}
  <div class="animate-slide-down bg-[#E63946] text-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between py-2.5 gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <span class="animate-pulse-ring shrink-0 w-2.5 h-2.5 rounded-full bg-white"></span>
          <p class="text-sm font-medium truncate">
            <span class="font-bold">Alert:</span> {latestAlert.title}
          </p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <a href="/announcements/{latestAlert.id}" class="text-xs font-semibold underline underline-offset-2 hover:no-underline">
            Read bulletin
          </a>
          <button
            type="button"
            onclick={() => alertDismissed = true}
            class="p-1 rounded hover:bg-white/15 transition-colors"
            aria-label="Dismiss active alert banner"
          >
            <Icon name="x" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- Hero Section: Specific Headline + Emphasized CTA + Actual Live Product Preview (Rules 6, 7, 9, 10, 13, 16) -->
<section class="bg-white border-b border-[#DEE2E6]">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <!-- Left: Specific Headline & CTAs -->
      <div class="lg:col-span-5 space-y-6">
        <h1 class="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1D3557] leading-[1.15] tracking-tight text-balance">
          Barangay 87 Typhoon, Flood & Evacuation Command
        </h1>
        <p class="text-base text-[#495057] leading-relaxed">
          Designated evacuation center records, Manlurip–Baybay safe routes, incident reporting, and AI-supported risk assessment for {data.config.municipality}.
        </p>

        <div class="flex flex-wrap gap-3 pt-1">
          <a
            href="/evacuation-centers"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-[#E63946] hover:bg-[#C1121F] transition-colors"
          >
            <Icon name="mapPin" class="w-5 h-5" />
            Find Nearest Shelter
          </a>
          <a
            href="/submit-report"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-[#1D3557] bg-[#F8F9FA] border border-[#DEE2E6] hover:border-[#1D3557] transition-colors"
          >
            <Icon name="alert" class="w-5 h-5 text-[#E63946]" />
            Report Incident
          </a>
        </div>

        <!-- Tabular Operational Summary (Rule 18) -->
        <div class="grid grid-cols-3 gap-4 pt-4 border-t border-[#DEE2E6]">
          <div>
            <div class="text-2xl font-bold tabular text-[#1D3557]">{openCentersCount}/{data.centers.length}</div>
            <div class="text-xs text-[#495057] mt-0.5">Shelters Open</div>
          </div>
          <div>
            <div class="text-2xl font-bold tabular text-[#2D6A4F]">{(totalCapacity - totalOccupied).toLocaleString()}</div>
            <div class="text-xs text-[#495057] mt-0.5">Beds Available</div>
          </div>
          <div>
            <div class="text-2xl font-bold tabular text-[#E63946]">{activeAlertCount}</div>
            <div class="text-xs text-[#495057] mt-0.5">Active Bulletins</div>
          </div>
        </div>
      </div>

      <!-- Right: Enlarged Actual Product Preview (Barangay 87 Interactive Map) -->
      <div class="lg:col-span-7">
        <BarangayMap centers={data.centers} compact={true} />
      </div>
    </div>
  </div>
</section>

<!-- Quick Access Grid -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
  <div class="mb-6">
    <h2 class="text-2xl font-bold text-[#1D3557] text-balance">Resident Preparedness & Response Services</h2>
    <p class="mt-1 text-sm text-[#495057]">Direct tools for Barangay 87 households and BHERT responders</p>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
    {#each quickLinks as link}
      <a
        href={link.href}
        class="animate-fade-up group flex items-start gap-4 p-4 bg-white rounded-2xl border border-[#DEE2E6] hover:border-[#1D3557] transition-colors"
      >
        <div class="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center" style="background: {link.color}14; color: {link.color};">
          <Icon name={link.icon} class="w-5 h-5" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="font-semibold text-sm text-[#0D1117] group-hover:text-[#1D3557] transition-colors">{link.label}</div>
          <div class="text-xs text-[#495057] mt-1 leading-relaxed">{link.desc}</div>
        </div>
        <Icon name="chevronRight" class="w-4 h-4 shrink-0 mt-1 text-[#ADB5BD] group-hover:text-[#1D3557] group-hover:translate-x-0.5 transition-all" />
      </a>
    {/each}
  </div>
</section>

<!-- Latest Announcements -->
<section class="border-t border-[#DEE2E6] bg-white py-12">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-end justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-bold text-[#1D3557] text-balance">Recent Barangay 87 Advisories</h2>
        <p class="mt-1 text-sm text-[#495057]">Verified bulletins from BDRRMC and Tacloban City DRRMO</p>
      </div>
      <a href="/announcements" class="text-sm font-semibold text-[#E63946] hover:text-[#C1121F] transition-colors shrink-0">
        All bulletins →
      </a>
    </div>

    <div class="space-y-3 stagger">
      {#each data.announcements.slice(0, 3) as ann}
        {@const sev = severityMap[ann.severity] ?? severityMap.info}
        <a
          href="/announcements/{ann.id}"
          class="animate-fade-up flex items-start gap-4 p-4 rounded-2xl border transition-colors hover:border-[#1D3557] group"
          style="border-color: {sev.border}; background: {sev.bg};"
        >
          <div class="shrink-0 mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center" style="background: {sev.text}18; color: {sev.text};">
            <Icon name="bell" class="w-4 h-4" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2.5 mb-1">
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md" style="background: {sev.text}1A; color: {sev.text};">{sev.label}</span>
              <span class="text-xs tabular text-[#495057]">{ann.date} · {ann.time}</span>
              <span class="text-xs font-mono text-[#495057]">{ann.id}</span>
            </div>
            <h3 class="font-semibold text-sm text-[#0D1117] text-balance group-hover:text-[#1D3557]">{ann.title}</h3>
            <p class="text-xs text-[#495057] mt-1 leading-relaxed line-clamp-2">{ann.content}</p>
          </div>
          <Icon name="chevronRight" class="w-4 h-4 shrink-0 mt-1 text-[#495057] group-hover:translate-x-0.5 transition-transform" />
        </a>
      {/each}
    </div>
  </div>
</section>

<!-- Evacuation Centers Capacity (Manually Updated) -->
<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
  <div class="flex items-end justify-between gap-4 mb-6">
    <div>
      <h2 class="text-2xl font-bold text-[#1D3557] text-balance">Evacuation Center Capacity</h2>
      <p class="mt-1 text-sm text-[#495057]">Staff-updated occupancy and available slots across designated shelters (manual records, not automated sensors)</p>
    </div>
    <a href="/evacuation-centers" class="text-sm font-semibold text-[#E63946] hover:text-[#C1121F] transition-colors shrink-0">
      All shelters →
    </a>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 stagger">
    {#each data.centers as center}
      {@const statusColor = center.status === 'open' ? '#2D6A4F' : center.status === 'partial' ? '#996300' : '#B91C1C'}
      {@const statusBg = center.status === 'open' ? '#ECFDF5' : center.status === 'partial' ? '#FFFBEB' : '#FFF1F2'}
      <a
        href="/evacuation-centers/{center.id}"
        class="animate-fade-up block p-5 bg-white rounded-2xl border border-[#DEE2E6] hover:border-[#1D3557] transition-colors group"
      >
        <div class="flex items-start justify-between gap-2 mb-3">
          <span class="font-mono text-xs text-[#495057]">{center.id}</span>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-md capitalize" style="background: {statusBg}; color: {statusColor};">
            {center.status}
          </span>
        </div>
        <h3 class="font-semibold text-sm text-[#0D1117] group-hover:text-[#1D3557] text-balance mb-1">{center.name}</h3>
        <p class="text-xs text-[#495057] mb-4">{center.distance}</p>

        <CapacityMeter current={center.current} capacity={center.capacity} status={center.status} compact={true} />
      </a>
    {/each}
  </div>
</section>
