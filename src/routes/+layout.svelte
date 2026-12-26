<!-- Root layout: public pages get the navbar, tab bar and footer; staff pages (/admin) bring their own frame. -->
<script>
  import './layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';
  import Navbar from '#lib/components/layout/Navbar.svelte';
  import Footer from '#lib/components/layout/Footer.svelte';

  /** @type {{children: import('svelte').Snippet}} */
  let { children } = $props();

  // Admin pages use +layout@ / +page@ to reset to this layout, so skip the public frame there.
  const isStaffArea = $derived(page.url.pathname.startsWith('/admin'));
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
</svelte:head>

{#if isStaffArea}
  {@render children()}
{:else}
  <div class="min-h-screen flex flex-col bg-surface has-tabbar">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[2000] btn btn-primary btn-sm">Skip to content</a>
    <Navbar />
    <main id="main" class="flex-1">
      {@render children()}
    </main>
    <Footer />
  </div>
{/if}
