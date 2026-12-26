<!-- Public footer -->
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

  /** @param {string} n */
  const tel = (n) => 'tel:' + String(n ?? '').replace(/[^\d+]/g, '');
</script>

<footer class="mt-12 border-t border-line bg-white">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      <div class="lg:col-span-2 max-w-sm">
        <div class="flex items-center gap-2.5 mb-3">
          <span class="w-8 h-8 rounded-lg flex items-center justify-center bg-primary text-white">
            <Icon name="shield" class="w-4 h-4" />
          </span>
          <span class="font-extrabold text-ink">E-Baranggay</span>
        </div>
        <p class="text-sm text-subtle leading-relaxed">
          Disaster preparedness and evacuation information for {config.barangayName}, {config.municipality}, {config.province}.
        </p>
      </div>

      <div>
        <h3 class="text-sm font-bold text-ink mb-3">For residents</h3>
        <ul class="space-y-2 text-sm text-subtle">
          <li><a href="/announcements" class="hover:text-primary">Announcements</a></li>
          <li><a href="/evacuation-centers" class="hover:text-primary">Evacuation centers</a></li>
          <li><a href="/evacuation-routes" class="hover:text-primary">Evacuation map</a></li>
          <li><a href="/preparedness" class="hover:text-primary">Preparedness guides</a></li>
          <li><a href="/about" class="hover:text-primary">About the system</a></li>
          <li><a href="/privacy" class="hover:text-primary">Privacy notice</a></li>
        </ul>
      </div>

      <div>
        <h3 class="text-sm font-bold text-ink mb-3">Emergency lines</h3>
        <div class="space-y-2.5 text-sm">
          <a href="tel:911" class="flex items-center gap-2 font-bold text-accent hover:text-accent-hover tabular">
            <Icon name="phone" class="w-4 h-4" /> 911 National Emergency
          </a>
          <a href={tel(config.hotline)} class="block text-subtle hover:text-primary tabular">Barangay: {config.hotline}</a>
          <a href={tel(config.drrmoHotline)} class="block text-subtle hover:text-primary tabular">City DRRMO: {config.drrmoHotline}</a>
        </div>
      </div>
    </div>

    <div class="border-t border-line mt-8 pt-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted">
      <p>© 2026 E-Baranggay · {config.barangayName} · Research prototype with sample records</p>
      <p>Aligned with RA 10121 (Philippine DRRM Act) and RA 10173 (Data Privacy Act)</p>
    </div>
  </div>
</footer>
