<!-- Top navigation for visitors and buyers. Providers get the studio sidebar instead, so the two roles never share a menu. -->
<script>
  import { page } from '$app/state';
  import { Menu, X } from '@lucide/svelte';
  import Logo from './Logo.svelte';

  let { user } = $props();
  let open = $state(false);

  const links = $derived(
    user?.role === 'buyer'
      ? [['/explore', 'Explore'], ['/sessions', 'My sessions'], ['/how-it-works', 'How it works']]
      : [['/explore', 'Explore'], ['/how-it-works', 'How it works'], ['/for-providers', 'For providers']],
  );
  const active = href => page.url.pathname === href || page.url.pathname.startsWith(href + '/');
  $effect(() => { page.url.pathname; open = false; });
</script>

<header class="nav">
  <nav class="page bar" aria-label="Main">
    <Logo />
    <div class="links" class:open>
      {#each links as [href, label]}
        <a {href} class="link nav-link" class:on={active(href)} aria-current={active(href) ? 'page' : undefined}>{label}</a>
      {/each}
      <div class="mobile-account">
        {#if user}
          <form method="POST" action="/logout"><button class="btn btn-ghost">Log out</button></form>
        {:else}
          <a href="/login" class="btn btn-ghost">Log in</a>
          <a href="/signup" class="btn btn-primary">Sign up</a>
        {/if}
      </div>
    </div>
    <div class="right">
      {#if user?.role === 'provider'}
        <a href="/studio" class="btn btn-sm">Open your studio</a>
      {:else if user}
        <span class="who">{user.name.split(' ')[0]}</span>
        <form method="POST" action="/logout"><button class="btn btn-ghost btn-sm">Log out</button></form>
      {:else}
        <a href="/login" class="link">Log in</a>
        <a href="/signup" class="btn btn-primary btn-sm">Sign up</a>
      {/if}
    </div>
    <button class="btn btn-ghost toggle-menu" onclick={() => (open = !open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
      {#if open}<X size={20} strokeWidth={1.5} />{:else}<Menu size={20} strokeWidth={1.5} />{/if}
    </button>
  </nav>
</header>

<style>
  .nav { position: sticky; top: 0; z-index: 40; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
  .bar { display: flex; align-items: center; gap: 40px; height: 64px; }
  .links { display: flex; gap: 28px; }
  .nav-link { font-size: 15px; position: relative; padding: 6px 0; }
  .nav-link.on { color: var(--text); }
  .nav-link.on::after { content: ''; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px; border-radius: 2px; background: var(--accent); }
  .right { margin-left: auto; display: flex; align-items: center; gap: 20px; }
  .who { font-size: 15px; color: var(--text-2); }
  .toggle-menu, .mobile-account { display: none; }
  @media (max-width: 820px) {
    .bar { gap: 16px; }
    .right { display: none; }
    .toggle-menu { display: inline-flex; margin-left: auto; padding: 0 10px; }
    .links { display: none; position: absolute; top: 64px; left: 0; right: 0; flex-direction: column; gap: 4px; padding: 16px 24px 24px; background: var(--bg); border-bottom: 1px solid var(--line); }
    .links.open { display: flex; }
    .nav-link { padding: 10px 0; font-size: 17px; }
    .mobile-account { display: flex; gap: 12px; margin-top: 12px; }
  }
</style>
