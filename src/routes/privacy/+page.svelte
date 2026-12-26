<!-- Privacy Notice (Data Privacy Act of 2012, RA 10173) — DRAFT for review by the barangay and research adviser -->
<script>
  import Icon from '#lib/components/ui/Icon.svelte';

  /** @type {{ data: import('./$types').PageData }} */
  let { data } = $props();
</script>

<svelte:head>
  <title>Privacy Notice — E-Baranggay</title>
</svelte:head>

<div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
  <div>
    <h1 class="text-3xl font-bold text-[#1D3557] text-balance">Privacy Notice</h1>
    <p class="mt-2 text-sm text-[#495057]">
      How {data.config.barangayName}, {data.config.municipality}, handles personal information in E-Baranggay, under the
      Data Privacy Act of 2012 (Republic Act No. 10173).
    </p>
  </div>

  <div class="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
    <Icon name="alert" class="w-5 h-5 text-[#996300] shrink-0 mt-0.5" />
    <p class="text-xs text-[#996300] leading-relaxed">
      <strong class="text-[#0D1117]">Draft for review.</strong> This notice was prepared for the E-Baranggay research prototype.
      Before real resident data is collected, the barangay must confirm the Data Protection Officer, where the data is stored,
      how long it is kept, and who it may be shared with. The records currently shown in the system are sample data.
    </p>
  </div>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">1. What we collect</h2>
    <ul class="list-disc pl-5 text-sm text-[#0D1117] space-y-1.5 leading-relaxed">
      <li><strong>Household registration</strong> (entered by barangay staff with the household head's consent): name of the household head, zone and street address, number of household members, mobile number, whether the household has a priority member (senior citizen, person with disability, infant or pregnant member), evacuation status and evacuation center, and the date consent was given.</li>
      <li><strong>Incident reports</strong> (submitted by anyone on this website): the type, location, severity and description of the incident, and your name unless you choose to report anonymously.</li>
      <li><strong>Technical data</strong>: your connection's IP address is used briefly to limit repeated report submissions and failed staff logins. It is not used to identify you.</li>
      <li><strong>Staff accounts</strong>: username, name, role, and a log of actions taken in the system.</li>
    </ul>
  </section>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">2. Why we collect it</h2>
    <p class="text-sm text-[#0D1117] leading-relaxed">
      Only for disaster preparedness and response in the barangay, as provided by the Philippine Disaster Risk Reduction and
      Management Act (RA 10121): to plan evacuations, check that every household is accounted for during an emergency, give
      priority help to vulnerable members, respond to reported incidents, and prepare required DRRM reports. It is not used for
      any other purpose, and it is not sold.
    </p>
  </section>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">3. Who can see it</h2>
    <ul class="list-disc pl-5 text-sm text-[#0D1117] space-y-1.5 leading-relaxed">
      <li>Household details are never shown on the public website. Only authorized barangay personnel (administrators, BDRRMC officials and BHERT responders), each with their own account, can see them.</li>
      <li>Every time staff open the resident registry, export a report, or edit or delete a record, it is recorded in an audit log.</li>
      <li>During an emergency, details may be shared with authorized government responders (such as the City DRRMO, BFP or PNP) only as needed to protect life and safety.</li>
    </ul>
  </section>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">4. How long we keep it</h2>
    <p class="text-sm text-[#0D1117] leading-relaxed">
      Household records are kept while the household lives in the barangay and remains part of its evacuation planning. When a
      household moves away or asks to be removed, the record is deactivated or permanently deleted. Records are reviewed at least
      once a year.
    </p>
  </section>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">5. Your rights</h2>
    <p class="text-sm text-[#0D1117] leading-relaxed">
      Under RA 10173 you may ask to see the information kept about your household, have it corrected, withdraw your consent and
      have your record deleted, or object to how it is used. If you believe your data was mishandled, you may file a complaint
      with the National Privacy Commission (privacy.gov.ph).
    </p>
  </section>

  <section class="space-y-2">
    <h2 class="text-lg font-bold text-[#1D3557]">6. How to contact us</h2>
    <p class="text-sm text-[#0D1117] leading-relaxed">
      Visit the {data.config.barangayName} hall or call the barangay hotline
      <a href="tel:{data.config.hotline}" class="font-semibold text-[#1D3557] tabular">{data.config.hotline}</a>.
      Data Protection Officer: <em>to be designated by the barangay</em>.
    </p>
  </section>
</div>
