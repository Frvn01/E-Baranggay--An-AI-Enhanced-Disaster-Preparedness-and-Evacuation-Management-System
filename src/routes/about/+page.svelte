<!-- About E-Baranggay & Capstone Research Context -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';
  import StatCard from '#lib/components/ui/StatCard.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();
</script>

<svelte:head>
  <title>About System — E-Baranggay</title>
</svelte:head>

<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
  <div>
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">E-Baranggay: AI-Enhanced Disaster Preparedness &amp; Evacuation System</h1>
    <p class="mt-2 text-base text-[#495057] leading-relaxed max-w-3xl">
      A centralized, adaptable barangay-level information platform aligned with Republic Act No. 10121 (Philippine Disaster Risk Reduction and Management Act of 2010), piloted for {data.config.barangayName}, {data.config.municipality}, {data.config.province}.
    </p>
  </div>

  <!-- Study Setting KPIs -->
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
    <StatCard label="2024 POPCEN Population" value={data.config.population2024.toLocaleString()} sub="PSA Census baseline" color="#1D3557" />
    <StatCard label="Hazard Coverage" value="6" sub="Typhoon to Fire" color="#E63946" />
    <StatCard label="Barangay Officials" value={data.config.officialsCount} sub="BDRRMC governance" color="#1D3557" />
    <StatCard label="BHERT Responders" value={data.config.bhertCount} sub="Health &amp; rescue team" color="#2D6A4F" />
  </div>

  <!-- IPO Conceptual Framework -->
  <section class="bg-white rounded-2xl border border-[#DEE2E6] p-6">
    <h2 class="text-xl font-bold text-[#1D3557] mb-5 text-balance">Input–Process–Output Conceptual Architecture</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
        <h3 class="text-sm font-bold text-[#1D3557] mb-2">1. Input</h3>
        <ul class="space-y-1.5 text-xs text-[#495057] leading-relaxed">
          <li>Resident, BDRRMC & BHERT requirements</li>
          <li>6-hazard preparedness guidelines</li>
          <li>Evacuation center & Manlurip–Baybay GIS map data</li>
          <li>Hazard & vulnerability indicators for AI assessment</li>
        </ul>
      </div>
      <div class="p-4 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
        <h3 class="text-sm font-bold text-[#1D3557] mb-2">2. Process</h3>
        <ul class="space-y-1.5 text-xs text-[#495057] leading-relaxed">
          <li>Requirements gathering & Waterfall system design</li>
          <li>Centralized alert, shelter, and evacuee tracking</li>
          <li>AI-supported decision-support risk scoring</li>
          <li>Functionality, usability, reliability & accessibility testing</li>
        </ul>
      </div>
      <div class="p-4 rounded-xl bg-[#F8F9FA] border border-[#DEE2E6]">
        <h3 class="text-sm font-bold text-[#1D3557] mb-2">3. Output</h3>
        <ul class="space-y-1.5 text-xs text-[#495057] leading-relaxed">
          <li>Adaptable E-Baranggay web platform</li>
          <li>Centralized alerts, routes & incident reporting</li>
          <li>Administrative dashboard & CSV/Print reports</li>
          <li>Explainable AI risk score & recommended actions</li>
        </ul>
      </div>
    </div>
  </section>

  <!-- AI Scope & Limitations Notice -->
  <section class="p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
    <Icon name="info" class="w-5 h-5 shrink-0 mt-0.5 text-[#996300]" />
    <div class="text-sm text-[#996300] leading-relaxed">
      <strong class="block text-[#0D1117] mb-1">Prototype Scope &amp; Limitations</strong>
      The AI Risk Assessment module combines defined hazard criteria with available Barangay 87 system data (open incidents, shelter occupancy, and resident records) as a decision-support aid. It does not predict exact disaster occurrence or replace official PAGASA, PHIVOLCS, or NDRRMC directives. Evacuation center occupancy reflects manually updated staff records rather than automated real-time capacity sensing, and baseline entries are sample demonstration records.
    </div>
  </section>
</div>
