<!-- Navbar Component (Heroicons only, WCAG AAA text, no filler badges) -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';

  const config = $derived(page.data?.config ?? { barangayName: 'Barangay 87 (Manlurip)' });
  const isStaff = $derived(Boolean(page.data?.isStaff));

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/announcements', label: 'Alerts' },
    { href: '/evacuation-centers', label: 'Shelters' },
    { href: '/evacuation-routes', label: 'Map' },
    { href: '/preparedness', label: 'Guides' },
    { href: '/emergency-contacts', label: 'Contacts' },
    { href: '/about', label: 'About' }
  ];

  let mobileOpen = $state(false);

  /** @param {string} href */
  function isActive(href) {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }
</script>

<header class="sticky top-0 z-50 bg-white border-b border-[#DEE2E6]">
  <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
    <div class="flex items-center justify-between h-16">
      <!-- Brand -->
      <a href="/" class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center bg-[#1D3557] text-white">
          <Icon name="shield" class="w-5 h-5" />
        </div>
        <div>
          <span class="font-bold text-sm leading-tight text-[#1D3557] block">E-Baranggay</span>
          <span class="block text-xs leading-tight text-[#495057]">{config.barangayName}</span>
        </div>
      </a>

      <!-- Desktop links -->
      <div class="hidden lg:flex items-center gap-1">
        {#each navItems as item}
          <a
            href={item.href}
            class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            style={isActive(item.href)
              ? 'color: #1D3557; background: #EEF2F6;'
              : 'color: #495057;'}
          >
            {item.label}
          </a>
        {/each}
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2.5">
        <a
          href="/submit-report"
          class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-[#E63946] hover:bg-[#C1121F] transition-colors"
        >
          <Icon name="alert" class="w-4 h-4" />
          Report Incident
        </a>
        <a
          href="/admin"
          class="hidden sm:inline-flex items-center px-3 py-2 rounded-lg text-xs font-semibold border border-[#DEE2E6] text-[#0D1117] hover:border-[#1D3557] hover:text-[#1D3557] transition-colors"
        >
          {isStaff ? 'DRRM Desk' : 'Officials Login'}
        </a>

        <button
          type="button"
          class="lg:hidden p-2 rounded-lg text-[#0D1117] hover:bg-[#F8F9FA]"
          onclick={() => mobileOpen = !mobileOpen}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <Icon name={mobileOpen ? 'x' : 'bars'} class="w-5 h-5" />
        </button>
      </div>
    </div>

    {#if mobileOpen}
      <div class="lg:hidden py-3 border-t border-[#DEE2E6] space-y-1 animate-slide-down">
        {#each navItems as item}
          <a
            href={item.href}
            class="block px-3 py-2.5 rounded-lg text-sm font-medium"
            style={isActive(item.href) ? 'color: #1D3557; background: #EEF2F6;' : 'color: #0D1117;'}
            onclick={() => mobileOpen = false}
          >
            {item.label}
          </a>
        {/each}
        <div class="pt-2 flex gap-2">
          <a
            href="/submit-report"
            onclick={() => mobileOpen = false}
            class="flex-1 text-center px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#E63946]"
          >
            Report Incident
          </a>
          <a
            href="/admin"
            onclick={() => mobileOpen = false}
            class="px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#DEE2E6] text-[#0D1117]"
          >
            {isStaff ? 'DRRM Desk' : 'Officials'}
          </a>
        </div>
      </div>
    {/if}
  </nav>
</header>
