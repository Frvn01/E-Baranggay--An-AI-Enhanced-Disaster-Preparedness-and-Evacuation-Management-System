<!-- Root layout: public pages get the navbar, tab bar and footer; staff pages (/admin) bring their own frame. -->
<script>
  import '@fontsource-variable/inter';
  import '@fontsource-variable/plus-jakarta-sans';
  import '@fontsource/jetbrains-mono/latin-500.css';
  import '@fontsource/jetbrains-mono/latin-700.css';
  import './layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
  import { onNavigate } from '$app/navigation';
  import { prefersReducedMotion } from '#lib/motion.js';
  import Navbar from '#lib/components/layout/Navbar.svelte';
  import Footer from '#lib/components/layout/Footer.svelte';

  /** @type {{children: import('svelte').Snippet}} */
  let { children } = $props();

  // Admin pages use +layout@ / +page@ to reset to this layout, so skip the public frame there.
  const isStaffArea = $derived(page.url.pathname.startsWith('/admin'));

  // The app code is running: reveal animations take over from the CSS failsafe (layout.css).
  onMount(() => document.documentElement.classList.add('hydrated'));

  // Cross-fade between pages where the browser supports View Transitions; elsewhere pages just change.
  onNavigate((nav) => {
    if (!document.startViewTransition || prefersReducedMotion() || nav.from?.url.pathname === nav.to?.url.pathname) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await nav.complete;
      });
    });
  });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

{#if isStaffArea}
  {@render children()}
{:else}
  <div class="min-h-screen flex flex-col bg-bg has-tabbar">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[2000] btn btn-primary btn-sm">Skip to content</a>
    <Navbar />
    <main id="main" class="flex-1">
      {@render children()}
    </main>
    <Footer />
  </div>
{/if}
