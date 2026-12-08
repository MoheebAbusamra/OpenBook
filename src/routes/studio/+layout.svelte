<!-- The provider studio. Its own layout and its own accent, so a provider never mistakes it for the buyer side. -->
<script>
  import { page } from '$app/state';
  import { CalendarDays, Inbox, LayoutGrid, Menu, NotebookPen, Wallet, X } from '@lucide/svelte';
  import Logo from '$lib/components/Logo.svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  let { data, children } = $props();
  const o = $derived(data.o);
  const setup = $derived(['draft', 'review'].includes(o.provider.status));
  let open = $state(false);
  $effect(() => { page.url.pathname; open = false; });

  const nav = $derived([
    ['/studio', 'Overview', LayoutGrid, 0],
    ['/studio/requests', 'Requests', Inbox, o.counts.requests + o.counts.attention],
    ['/studio/schedule', 'Schedule', CalendarDays, 0],
    ['/studio/earnings', 'Earnings', Wallet, 0],
    ['/studio/listing', 'Listing', NotebookPen, 0],
  ]);
  const on = href => (href === '/studio' ? page.url.pathname === href : page.url.pathname.startsWith(href));
</script>

<div class="studio">
  <aside class="side" class:open>
    <div class="brand"><Logo href="/studio" /><span class="tag-studio">Studio</span></div>
    {#if !setup}
      <nav aria-label="Studio">
        {#each nav as [href, label, Icon, count]}
          <a {href} class="item" class:on={on(href)} aria-current={on(href) ? 'page' : undefined}>
            <Icon size={18} strokeWidth={1.5} aria-hidden="true" />{label}{#if count}<span class="count">{count}</span>{/if}
          </a>
        {/each}
      </nav>
    {/if}
    <div class="me">
      <div class="who"><Avatar name={o.provider.name} topic={o.provider.topic} size={36} /><span><strong>{o.provider.name}</strong><small>{o.provider.status === 'live' ? 'Listing is live' : o.provider.status === 'hidden' ? 'Listing is hidden' : 'Setting up'}</small></span></div>
      {#if o.provider.status === 'live'}<a class="link small" href="/p/{o.provider.id}" target="_blank" rel="noopener">See your public page</a>{/if}
      <form method="POST" action="/logout"><button class="link small plain">Log out</button></form>
    </div>
  </aside>
  <button class="btn btn-ghost burger" onclick={() => (open = !open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
    {#if open}<X size={20} strokeWidth={1.5} />{:else}<Menu size={20} strokeWidth={1.5} />{/if}
  </button>
  <main class="body" id="main">
    {#key page.url.pathname}<div class="enter">{@render children()}</div>{/key}
  </main>
</div>

<style>
  .studio { --accent: var(--sage); --accent-ink: var(--sage-ink); --accent-soft: var(--sage-soft); display: grid; grid-template-columns: 248px 1fr; min-height: 100vh; background: var(--bg-0); }
  .side { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; gap: 32px; padding: 24px 16px; background: var(--bg); border-right: 1px solid var(--line); }
  .brand { display: flex; align-items: center; gap: 10px; padding: 0 8px; }
  .tag-studio { font-size: 13px; padding: 2px 8px; border-radius: 6px; background: var(--sage-soft); color: var(--sage); }
  nav { display: grid; gap: 2px; }
  .item { display: flex; align-items: center; gap: 12px; height: 42px; padding: 0 12px; border-radius: var(--r); text-decoration: none; color: var(--text-2); font-size: 15px; transition: background-color var(--fast) var(--ease), color var(--fast) var(--ease); }
  .item:hover { background: var(--card); color: var(--text); }
  .item.on { background: var(--raised); color: var(--text); }
  .item.on :global(svg) { color: var(--accent); }
  .count { margin-left: auto; min-width: 22px; height: 22px; padding: 0 7px; border-radius: 11px; background: var(--accent); color: var(--accent-ink); font-size: 12px; display: grid; place-items: center; }
  .me { margin-top: auto; display: grid; gap: 10px; padding: 16px 8px 0; border-top: 1px solid var(--line); }
  .who { display: flex; align-items: center; gap: 10px; }
  .who strong { display: block; font-size: 14px; font-weight: 500; }
  .who small { display: block; font-size: 13px; color: var(--text-3); }
  .plain { background: none; border: 0; padding: 0; cursor: pointer; }
  .body { padding: 48px clamp(20px, 4vw, 64px) 96px; min-width: 0; }
  .body > :global(div) { max-width: 1080px; }
  .burger { display: none; }
  @media (max-width: 900px) {
    .studio { grid-template-columns: 1fr; }
    .side { position: fixed; inset: 0 auto 0 0; width: 280px; z-index: 50; transform: translateX(-100%); transition: transform var(--mid) var(--ease); }
    .side.open { transform: none; box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.5); }
    .burger { display: inline-flex; position: fixed; top: 12px; right: 12px; z-index: 60; background: var(--raised); }
    .body { padding-top: 72px; }
  }
</style>
