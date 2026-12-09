<script>
  import '../app.css';
  import { page } from '$app/state';
  import { onNavigate } from '$app/navigation';
  import { onMount } from 'svelte';
  import { buttonTouches } from '$lib/motion.js';
  import Nav from '$lib/components/Nav.svelte';
  import Footer from '$lib/components/Footer.svelte';

  let { data, children } = $props();
  const inStudio = $derived(page.url.pathname.startsWith('/studio'));

  onMount(() => buttonTouches());

  // Cross fade between pages where the browser supports view transitions
  onNavigate(navigation => {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return new Promise(resolve => {
      document.startViewTransition(async () => { resolve(); await navigation.complete; });
    });
  });
</script>

{#if inStudio}
  {@render children()}
{:else}
  <Nav user={data.user} />
  <main id="main">{@render children()}</main>
  {#if data.user?.role === 'buyer'}<Footer user={data.user} />{/if}
{/if}
