<!-- Public navigation: top bar on every screen, bottom tab bar on phones -->
<script>
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';

  const config = $derived(page.data?.config ?? { barangayName: 'Barangay 87 (Manlurip)' });
  const isStaff = $derived(Boolean(page.data?.isStaff));

  const navItems = [
    { href: '/', label: 'Home', icon: 'home' },
    { href: '/announcements', label: 'Alerts', icon: 'bell' },
    { href: '/evacuation-centers', label: 'Shelters', icon: 'building' },
    { href: '/evacuation-routes', label: 'Map', icon: 'map' },
    { href: '/preparedness', label: 'Guides', icon: 'clipboard' },
    { href: '/emergency-contacts', label: 'Hotlines', icon: 'phone' },
    { href: '/about', label: 'About', icon: 'info' }
  ];

  /** The five most-used pages, for the phone tab bar. */
  const tabItems = [
    { href: '/', label: 'Home', icon: 'home' },
    { href: '/announcements', label: 'Alerts', icon: 'bell' },
    { href: '/evacuation-routes', label: 'Map', icon: 'map' },
    { href: '/evacuation-centers', label: 'Shelters', icon: 'building' },
    { href: '/emergency-contacts', label: 'Hotlines', icon: 'phone' }
  ];

  let menuOpen = $state(false);

  // Header gets a soft shadow once the page has scrolled.
  let scrolled = $state(false);

  /** @param {string} href */
  function isActive(href) {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }
</script>

<svelte:window onscroll={() => (scrolled = window.scrollY > 8)} />

<header class="sticky top-0 z-[1000] bg-white/90 backdrop-blur border-b border-line transition-shadow duration-300 [view-transition-name:site-header] {scrolled ? 'shadow-[0_6px_20px_-12px_rgb(17_24_39/0.25)]' : ''}">
  <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
    <div class="flex items-center justify-between h-16 gap-3">
      <a href="/" class="flex items-center gap-2.5 min-w-0">
        <span class="w-9 h-9 rounded-xl flex items-center justify-center bg-primary text-white shrink-0">
          <Icon name="shield" class="w-5 h-5" />
        </span>
        <span class="min-w-0">
          <span class="block font-extrabold text-[15px] leading-tight text-ink">E-Baranggay</span>
          <span class="block text-xs leading-tight text-subtle truncate">{config.barangayName}</span>
        </span>
      </a>

      <div class="hidden lg:flex items-center gap-0.5">
        {#each navItems as item}
          <a
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            class="relative px-3 py-2 rounded-lg text-sm font-semibold transition-colors {isActive(item.href) ? 'text-primary' : 'text-subtle hover:text-ink hover:bg-surface'}"
          >
            {#if isActive(item.href)}<span class="absolute inset-0 rounded-lg bg-primary-soft [view-transition-name:nav-pill]" aria-hidden="true"></span>{/if}
            <span class="relative">{item.label}</span>
          </a>
        {/each}
      </div>

      <div class="flex items-center gap-2">
        <a href="/submit-report" class="btn btn-accent btn-sm">
          <Icon name="alert" class="w-4 h-4" />
          <span class="hidden sm:inline">Report incident</span>
          <span class="sm:hidden">Report</span>
        </a>
        <a href="/admin" class="hidden lg:inline-flex btn btn-secondary btn-sm">
          {isStaff ? 'Staff desk' : 'Staff login'}
        </a>
        <button
          type="button"
          class="lg:hidden btn btn-ghost btn-sm px-2.5"
          onclick={() => (menuOpen = !menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <Icon name={menuOpen ? 'x' : 'bars'} class="w-5 h-5" />
        </button>
      </div>
    </div>

    {#if menuOpen}
      <div class="lg:hidden pb-4 animate-fade-up">
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-line">
          {#each navItems as item}
            <a
              href={item.href}
              onclick={() => (menuOpen = false)}
              aria-current={isActive(item.href) ? 'page' : undefined}
              class="flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold {isActive(item.href) ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-surface'}"
            >
              <Icon name={item.icon} class="w-4.5 h-4.5" />
              {item.label}
            </a>
          {/each}
          <a href="/admin" onclick={() => (menuOpen = false)} class="flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold text-ink hover:bg-surface">
            <Icon name="user" class="w-4.5 h-4.5" />
            {isStaff ? 'Staff desk' : 'Staff login'}
          </a>
        </div>
      </div>
    {/if}
  </nav>
</header>

<!-- Phone tab bar -->
<nav
  class="lg:hidden fixed bottom-0 inset-x-0 z-[1000] bg-white/95 backdrop-blur border-t border-line [view-transition-name:site-tabbar]"
  style="padding-bottom: env(safe-area-inset-bottom);"
  aria-label="Quick navigation"
>
  <div class="grid grid-cols-5">
    {#each tabItems as item}
      {@const active = isActive(item.href)}
      <a
        href={item.href}
        aria-current={active ? 'page' : undefined}
        class="flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] font-semibold {active ? 'text-primary' : 'text-muted'}"
      >
        <span class="relative flex items-center justify-center w-12 h-7 rounded-full">
          {#if active}<span class="absolute inset-0 rounded-full bg-primary-soft [view-transition-name:tab-pill]" aria-hidden="true"></span>{/if}
          <Icon name={item.icon} class="relative w-5 h-5" />
        </span>
        {item.label}
      </a>
    {/each}
  </div>
</nav>
