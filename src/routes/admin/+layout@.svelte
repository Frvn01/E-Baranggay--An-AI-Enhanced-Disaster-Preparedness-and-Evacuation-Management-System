<!-- Admin Root Layout (resets public layout via +layout@.svelte) -->
<script>
  import '../layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { enhance } from '$app/forms';

  /**
   * @type {{
   *   children: import('svelte').Snippet,
   *   data: { user?: { username: string, displayName: string, role: string } | null, config?: { barangayName: string } | null }
   * }}
   */
  let { children, data } = $props();

  const user = $derived(data?.user ?? null);
  const barangayName = $derived(data?.config?.barangayName ?? 'Barangay 87');

  const allNavItems = [
    { href: '/admin', label: 'Dashboard', icon: 'grid', roles: ['admin', 'official', 'bhert'] },
    { href: '/admin/announcements', label: 'Announcements', icon: 'bell', roles: ['admin', 'official'] },
    { href: '/admin/residents', label: 'Evacuation Monitoring', icon: 'users', roles: ['admin', 'official', 'bhert'] },
    { href: '/admin/evacuation-centers', label: 'Evacuation Centers', icon: 'building', roles: ['admin', 'official', 'bhert'] },
    { href: '/admin/incidents', label: 'Incident Reports', icon: 'alert', roles: ['admin', 'official', 'bhert'] },
    { href: '/admin/content', label: 'Contacts & Guides', icon: 'phone', roles: ['admin', 'official'] },
    { href: '/admin/ai-assessment', label: 'AI Risk Assessment', icon: 'cpu', roles: ['admin', 'official'] },
    { href: '/admin/reports', label: 'Report Generation', icon: 'document', roles: ['admin', 'official'] },
    { href: '/admin/settings', label: 'Barangay Config', icon: 'cog', roles: ['admin'] }
  ];

  const navItems = $derived(
    user ? allNavItems.filter(item => item.roles.includes(user.role)) : allNavItems
  );

  let mobileOpen = $state(false);

  /** @param {string} href */
  function isActive(href) {
    if (href === '/admin') return page.url.pathname === '/admin';
    return page.url.pathname.startsWith(href);
  }

  /** @type {Record<string,string>} */
  const roleLabel = { admin: 'Administrator', official: 'BDRRMC Official', bhert: 'BHERT Responder' };
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<div class="min-h-screen flex bg-[#F8F9FA]">
  <!-- Desktop Sidebar -->
  <aside class="hidden lg:flex flex-col w-64 shrink-0 bg-[#1D3557] min-h-screen sticky top-0 h-screen">
    <div class="p-5 border-b border-white/10">
      <a href="/admin" class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center bg-white/15 text-white">
          <Icon name="shield" class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <span class="text-sm font-bold text-white block leading-tight">E-Baranggay DRRM</span>
          <span class="text-xs text-white/75 block truncate">{barangayName}</span>
        </div>
      </a>
    </div>

    <nav class="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Admin sidebar navigation">
      {#each navItems as item}
        <a
          href={item.href}
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
          style={isActive(item.href)
            ? 'background: rgba(255,255,255,0.16); color: #FFFFFF;'
            : 'color: rgba(255,255,255,0.75);'}
        >
          <Icon name={item.icon} class="w-4 h-4 shrink-0" />
          <span class="truncate">{item.label}</span>
        </a>
      {/each}
    </nav>

    <!-- User Identity & Logout -->
    <div class="p-4 border-t border-white/10 space-y-3">
      {#if user}
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0 text-white">
            <Icon name="user" class="w-4 h-4" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-white truncate">{user.displayName}</p>
            <p class="text-xs text-white/60 truncate">{roleLabel[user.role] ?? user.role}</p>
          </div>
        </div>
        <form method="POST" action="/admin/logout" use:enhance class="w-full">
          <button
            type="submit"
            class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Icon name="logout" class="w-4 h-4" />
            Sign Out
          </button>
        </form>
      {/if}
      <a href="/" class="flex items-center gap-2 text-xs font-medium text-white/70 hover:text-white transition-colors">
        <Icon name="arrowLeft" class="w-4 h-4" />
        Back to Resident Portal
      </a>
    </div>
  </aside>

  <!-- Main Workspace -->
  <div class="flex-1 min-w-0 flex flex-col">
    <header class="sticky top-0 z-20 bg-white border-b border-[#DEE2E6] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="lg:hidden p-1.5 rounded-lg text-[#0D1117] hover:bg-[#F8F9FA]"
          onclick={() => mobileOpen = !mobileOpen}
          aria-label="Toggle admin sidebar"
        >
          <Icon name={mobileOpen ? 'x' : 'bars'} class="w-5 h-5" />
        </button>
        <span class="text-sm font-semibold text-[#1D3557] truncate">
          {barangayName} · BDRRMC Operations
        </span>
      </div>

      <div class="flex items-center gap-3">
        <a href="/" class="lg:hidden text-xs font-semibold text-[#1D3557] hover:underline">Public Site</a>
        {#if user}
          <span class="hidden sm:inline text-xs text-[#495057] font-medium truncate max-w-[140px]">{user.displayName}</span>
          <form method="POST" action="/admin/logout" use:enhance>
            <button type="submit" class="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#DEE2E6] text-[#495057] hover:bg-[#F8F9FA] transition-colors">
              Sign Out
            </button>
          </form>
        {/if}
        <div class="flex items-center gap-2 text-xs font-medium text-[#1B4332] bg-[#ECFDF5] px-2.5 py-1 rounded-md">
          <span class="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]"></span>
          DRRM Active
        </div>
      </div>
    </header>

    {#if mobileOpen}
      <div class="lg:hidden bg-[#1D3557] p-3 space-y-1 animate-slide-down">
        {#each navItems as item}
          <a
            href={item.href}
            onclick={() => mobileOpen = false}
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium"
            style={isActive(item.href) ? 'background: rgba(255,255,255,0.16); color: #FFFFFF;' : 'color: rgba(255,255,255,0.8);'}
          >
            <Icon name={item.icon} class="w-4 h-4" />
            {item.label}
          </a>
        {/each}
        {#if user}
          <div class="pt-2 mt-2 border-t border-white/10">
            <form method="POST" action="/admin/logout" use:enhance>
              <button type="submit" class="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:text-white">
                <Icon name="logout" class="w-4 h-4" />
                Sign Out ({user.username})
              </button>
            </form>
          </div>
        {/if}
      </div>
    {/if}

    <main class="flex-1 p-4 sm:p-6 lg:p-8">
      {@render children()}
    </main>
  </div>
</div>
