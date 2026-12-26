<!-- Footer Component -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';

  const config = $derived(
    page.data?.config ?? {
      barangayName: 'Barangay 87 (Manlurip)',
      municipality: 'Tacloban City',
      province: 'Leyte',
      hotline: '(053) 321-8700',
      drrmoHotline: '(053) 321-2365'
    }
  );
</script>

<footer class="border-t border-[#DEE2E6] bg-white mt-16">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div>
        <div class="flex items-center gap-2.5 mb-3">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1D3557] text-white">
            <Icon name="shield" class="w-4 h-4" />
          </div>
          <span class="font-bold text-sm text-[#1D3557]">E-Baranggay</span>
        </div>
        <p class="text-sm text-[#495057] leading-relaxed">
          AI-Enhanced Disaster Preparedness and Evacuation Management System for {config.barangayName}, {config.municipality}, {config.province}.
        </p>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-[#1D3557] mb-3">Public Modules</h3>
        <ul class="space-y-2 text-sm text-[#495057]">
          <li><a href="/announcements" class="hover:text-[#1D3557] transition-colors">Disaster Announcements</a></li>
          <li><a href="/evacuation-centers" class="hover:text-[#1D3557] transition-colors">Evacuation Centers</a></li>
          <li><a href="/evacuation-routes" class="hover:text-[#1D3557] transition-colors">Evacuation Routes &amp; Map</a></li>
          <li><a href="/preparedness" class="hover:text-[#1D3557] transition-colors">6-Hazard Preparedness Guides</a></li>
          <li><a href="/about" class="hover:text-[#1D3557] transition-colors">System &amp; Research Context</a></li>
          <li><a href="/privacy" class="hover:text-[#1D3557] transition-colors">Privacy Notice</a></li>
        </ul>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-[#1D3557] mb-3">Emergency Lines</h3>
        <div class="space-y-2 text-sm">
          <a href="tel:911" class="inline-flex items-center gap-2 font-bold text-[#E63946] hover:text-[#C1121F] tabular">
            <Icon name="phone" class="w-4 h-4" />
            911 National Emergency
          </a>
          <p class="text-[#495057] tabular">Barangay Hotline: {config.hotline}</p>
          <p class="text-[#495057] tabular">City DRRMO: {config.drrmoHotline}</p>
        </div>
      </div>
    </div>

    <div class="border-t border-[#DEE2E6] mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#495057]">
      <p>© 2026 E-Baranggay · {config.barangayName}, {config.municipality} · Functional Research Prototype (Sample Records)</p>
      <p>Aligned with Republic Act No. 10121 (Philippine DRRM Act of 2010)</p>
    </div>
  </div>
</footer>
