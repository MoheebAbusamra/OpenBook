<!-- Top navigation for visitors and buyers. Providers get the studio sidebar instead, so the two roles never share a menu. -->
<script>
  import { page } from '$app/state';
  import { Menu, X } from '@lucide/svelte';
  import Logo from './Logo.svelte';

  let { user } = $props();
  let open = $state(false);

  const links = $derived(user?.role === 'buyer' ? [['/', 'Home'], ['/explore', 'Explore'], ['/sessions', 'My sessions'], ['/how-it-works', 'How it works']] : []);
  const active = href => page.url.pathname === href || (href !== '/' && (page.url.pathname.startsWith(href + '/') || (href === '/explore' && page.url.pathname.startsWith('/p/'))));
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
        {/if}
      </div>
    </div>
    <div class="right">
      {#if user?.role === 'provider'}
        <span class="faint small">Preview of your public page</span><a href="/studio" class="btn btn-sm">Back to your studio</a>
      {:else if user}
        <span class="who">{user.name.split(' ')[0]}</span>
        <form method="POST" action="/logout"><button class="btn btn-ghost btn-sm">Log out</button></form>
      {:else if page.url.pathname.startsWith('/signup')}
        <span class="faint small">Have an account?</span><a href="/login{page.url.search}" class="btn btn-sm">Log in</a>
      {:else}
        <span class="faint small">New here?</span><a href="/signup{page.url.search}" class="btn btn-sm">Sign up</a>
      {/if}
    </div>
    {#if user?.role === 'buyer'}<button class="btn btn-ghost toggle-menu" onclick={() => (open = !open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
      {#if open}<X size={20} strokeWidth={1.5} />{:else}<Menu size={20} strokeWidth={1.5} />{/if}
    </button>{/if}
  </nav>
</header>

<style>
  .nav { position: sticky; top: 0; z-index: 40; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
  .bar { display: flex; align-items: center; gap: 40px; height: 64px; }
  .links { display: flex; gap: 28px; }
  .nav-link { font-size: 15px; position: relative; padding: 6px 0; }
  .nav-link.on { color: var(--text); }
  .nav-link::after { content: ''; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px; border-radius: 2px; background: var(--text-3); scale: 0 1; transform-origin: right; transition: scale 320ms var(--ease), background-color var(--fast) var(--ease); }
  .nav-link:hover::after { scale: 1 1; transform-origin: left; }
  .nav-link.on::after { scale: 1 1; background: var(--accent); }
  .right { margin-left: auto; display: flex; align-items: center; gap: 20px; }
  .who { font-size: 15px; color: var(--text-2); }
  .toggle-menu, .mobile-account { display: none; }
  @media (max-width: 560px) { .right .faint { display: none; } }
  @media (max-width: 820px) {
    .bar { gap: 16px; }
    .right { display: none; }
    .bar:not(:has(.toggle-menu)) .right { display: flex; }
    .toggle-menu { display: inline-flex; margin-left: auto; padding: 0 10px; }
    .links { display: none; position: absolute; top: 64px; left: 0; right: 0; flex-direction: column; gap: 4px; padding: 16px 24px 24px; background: var(--bg); border-bottom: 1px solid var(--line); }
    .links.open { display: flex; }
    .nav-link { padding: 10px 0; font-size: 17px; }
    .mobile-account { display: flex; gap: 12px; margin-top: 12px; }
  }
</style>
