<!-- Staff layout (replaces the public layout via +layout@.svelte) -->
<script>
  import '../layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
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

  const navGroups = [
    {
      title: 'Operations',
      items: [
        { href: '/admin', label: 'Dashboard', icon: 'grid', roles: ['admin', 'official', 'bhert'] },
        { href: '/admin/residents', label: 'Evacuation monitoring', icon: 'users', roles: ['admin', 'official', 'bhert'] },
        { href: '/admin/evacuation-centers', label: 'Evacuation centers', icon: 'building', roles: ['admin', 'official', 'bhert'] },
        { href: '/admin/incidents', label: 'Incident reports', icon: 'alert', roles: ['admin', 'official', 'bhert'] }
      ]
    },
    {
      title: 'Planning',
      items: [
        { href: '/admin/announcements', label: 'Announcements', icon: 'bell', roles: ['admin', 'official'] },
        { href: '/admin/ai-assessment', label: 'AI risk assessment', icon: 'cpu', roles: ['admin', 'official'] },
        { href: '/admin/reports', label: 'Reports', icon: 'document', roles: ['admin', 'official'] },
        { href: '/admin/content', label: 'Contacts & guides', icon: 'phone', roles: ['admin', 'official'] }
      ]
    },
    {
      title: 'System',
      items: [{ href: '/admin/settings', label: 'Settings', icon: 'cog', roles: ['admin'] }]
    }
  ];

  const groups = $derived(
    navGroups
      .map((g) => ({ ...g, items: g.items.filter((i) => !user || i.roles.includes(user.role)) }))
      .filter((g) => g.items.length)
  );

  let mobileOpen = $state(false);
  afterNavigate(() => (mobileOpen = false));

  /** @param {string} href */
  function isActive(href) {
    if (href === '/admin') return page.url.pathname === '/admin';
    return page.url.pathname.startsWith(href);
  }

  const currentLabel = $derived(
    navGroups.flatMap((g) => g.items).find((i) => isActive(i.href))?.label ?? 'Staff desk'
  );

  /** @type {Record<string,string>} */
  const roleLabel = { admin: 'Administrator', official: 'BDRRMC official', bhert: 'BHERT responder' };
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
</svelte:head>

{#snippet navList()}
  {#each groups as g}
    <p class="px-3 pt-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/45">{g.title}</p>
    {#each g.items as item}
      {@const active = isActive(item.href)}
      <a
        href={item.href}
        aria-current={active ? 'page' : undefined}
        class="flex items-center gap-3 px-3 min-h-11 rounded-xl text-sm font-medium transition-colors {active ? 'bg-white text-primary shadow-sm' : 'text-white/80 hover:text-white hover:bg-white/10'}"
      >
        <Icon name={item.icon} class="w-[18px] h-[18px] shrink-0" />
        <span class="truncate">{item.label}</span>
      </a>
    {/each}
  {/each}
{/snippet}

{#snippet userBox()}
  {#if user}
    <div class="flex items-center gap-3 min-w-0">
      <span class="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0 text-sm font-bold text-white uppercase">
        {user.displayName.slice(0, 1)}
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-white truncate">{user.displayName}</p>
        <p class="text-xs text-white/60 truncate">{roleLabel[user.role] ?? user.role}</p>
      </div>
    </div>
    <form method="POST" action="/admin/logout" use:enhance>
      <button type="submit" class="w-full flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10">
        <Icon name="logout" class="w-4 h-4" /> Sign out
      </button>
    </form>
  {/if}
  <a href="/" class="flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/10">
    <Icon name="arrowLeft" class="w-4 h-4" /> Public site
  </a>
{/snippet}

<div class="min-h-screen flex bg-surface">
  <aside class="hidden lg:flex flex-col w-64 shrink-0 bg-primary sticky top-0 h-screen">
    <a href="/admin" class="flex items-center gap-2.5 px-5 h-16 border-b border-white/10">
      <span class="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 text-white"><Icon name="shield" class="w-5 h-5" /></span>
      <span class="min-w-0">
        <span class="block text-sm font-extrabold text-white leading-tight">E-Baranggay</span>
        <span class="block text-xs text-white/65 truncate">{barangayName} · Staff</span>
      </span>
    </a>
    <nav class="flex-1 px-3 pb-3 overflow-y-auto" aria-label="Staff navigation">{@render navList()}</nav>
    <div class="p-3 border-t border-white/10 space-y-1">{@render userBox()}</div>
  </aside>

  <div class="flex-1 min-w-0 flex flex-col">
    <header class="sticky top-0 z-[1000] bg-white/90 backdrop-blur border-b border-line h-16 px-4 sm:px-6 lg:px-8 flex items-center gap-3">
      <button
        type="button"
        class="lg:hidden btn btn-ghost btn-sm px-2.5 -ml-2"
        onclick={() => (mobileOpen = !mobileOpen)}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
      >
        <Icon name={mobileOpen ? 'x' : 'bars'} class="w-5 h-5" />
      </button>
      <p class="flex-1 min-w-0 text-sm font-bold text-ink truncate">{currentLabel}</p>
      {#if user}
        <span class="hidden sm:inline-flex badge" style="--badge: var(--color-primary); --badge-bg: var(--color-primary-soft)">{roleLabel[user.role] ?? user.role}</span>
      {/if}
    </header>

    {#if mobileOpen}
      <div class="lg:hidden fixed inset-0 top-16 z-[999] bg-primary overflow-y-auto animate-fade-up">
        <nav class="px-3 pb-3" aria-label="Staff navigation">{@render navList()}</nav>
        <div class="p-3 border-t border-white/10 space-y-1">{@render userBox()}</div>
      </div>
    {/if}

    <main class="flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      {@render children()}
    </main>
  </div>
</div>
