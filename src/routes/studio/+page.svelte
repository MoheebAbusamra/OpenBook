<script>
  import { Copy, Check } from '@lucide/svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import Status from '$lib/components/Status.svelte';
  import { egp, first, when, countdown, dateLong, dateShort } from '$lib/format.js';
  let { data } = $props();
  const o = $derived(data.o);
  const todo = $derived(o.bookings.filter(b => b.status === 'requested' || b.status === 'reported' || (b.status === 'held' && b.started)));
  const next = $derived(o.bookings.filter(b => ['accepted', 'held'].includes(b.status) && !b.started).slice(0, 3));
  let copied = $state(false);
  const ownLink = $derived(typeof location !== 'undefined' ? `${location.origin}/p/${o.provider.id}?ref=own` : `/p/${o.provider.id}?ref=own`);
  const copy = async () => { try { await navigator.clipboard.writeText(ownLink); copied = true; setTimeout(() => (copied = false), 1800); } catch {} };
  const ask = b => (b.status === 'requested' ? `Answer within ${countdown(b.expiresAt)}` : b.status === 'reported' ? 'The buyer reported a no show' : 'Close the session');
</script>

<svelte:head><title>Studio · Open Book</title></svelte:head>

<header class="hello">
  <h1>Good to see you, {first(o.provider.name)}</h1>
  <p class="muted">{todo.length ? `${todo.length} ${todo.length === 1 ? 'thing needs' : 'things need'} you today.` : 'Nothing needs you right now.'}</p>
</header>

<div class="tiles">
  <a class="tile" href="/studio/requests"><span class="label">Needs you</span><strong>{todo.length}</strong><span class="faint small">requests and sessions to close</span></a>
  <a class="tile" href="/studio/schedule"><span class="label">Coming up</span><strong>{o.counts.upcoming}</strong><span class="faint small">booked sessions</span></a>
  <a class="tile" href="/studio/earnings"><span class="label">Next payout</span><strong>{o.nextPayout ? egp(o.nextPayout.net) : egp(0)}</strong><span class="faint small">{o.nextPayout ? `Paid ${dateShort(o.nextPayout.date)}` : 'Paid every Thursday'}</span></a>
</div>

<div class="cols">
  <section>
    <h2 class="h">Needs you</h2>
    {#if todo.length}
      <ul class="list">
        {#each todo as b}
          <li><a href="/studio/requests/{b.id}" class="row">
            <Avatar name={b.buyer.name} size={40} />
            <span class="what"><strong>{b.buyer.name}</strong><span class="faint small">{when(b.startsAt)}</span></span>
            <span class="ask">{ask(b)}</span>
          </a></li>
        {/each}
      </ul>
    {:else}
      <p class="empty muted">You are all caught up.</p>
    {/if}

    <h2 class="h gap">Next sessions</h2>
    {#if next.length}
      <ul class="list">
        {#each next as b}
          <li><a href="/studio/requests/{b.id}" class="row">
            <Avatar name={b.buyer.name} size={40} />
            <span class="what"><strong>{b.buyer.name}</strong><span class="faint small">{when(b.startsAt)}</span></span>
            <Status status={b.status} side="provider" />
          </a></li>
        {/each}
      </ul>
    {:else}
      <p class="empty muted">No sessions booked yet.</p>
    {/if}
  </section>

  <aside class="own">
    <h2 class="h">Your own link</h2>
    <p class="muted small">Share it with people who already know you. {o.starter.active ? `Until ${dateLong(o.starter.endsAt)}, bookings through it cost you 10% instead of 20%.` : 'Bookings through it are tracked to you.'}</p>
    <div class="linkbox"><span>{ownLink.replace(/^https?:\/\//, '')}</span></div>
    <button class="btn btn-block" onclick={copy}>{#if copied}<Check size={16} strokeWidth={1.5} />Copied{:else}<Copy size={16} strokeWidth={1.5} />Copy link{/if}</button>
    <dl class="split">
      <div><dt>Through search</dt><dd>{egp(o.quotes.marketplace.providerReceives)}</dd></div>
      <div><dt>Through your link</dt><dd>{egp(o.quotes.ownLink.providerReceives)}</dd></div>
    </dl>
    <p class="faint small">What you receive per session at {egp(o.provider.price)}. The buyer pays the same either way.</p>
  </aside>
</div>

<style>
  .hello { display: grid; gap: 8px; margin-bottom: 40px; }
  .hello h1 { font-size: clamp(32px, 4vw, 44px); }
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .tile { display: grid; gap: 6px; padding: 24px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); text-decoration: none; color: var(--text); transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease); }
  .tile:hover { transform: scale(1.02); border-color: var(--line-2); }
  .tile strong { font-size: 36px; font-weight: 500; letter-spacing: -0.02em; }
  .cols { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 40px; margin-top: 48px; align-items: start; }
  .h { font-size: 20px; margin-bottom: 16px; }
  .gap { margin-top: 40px; }
  .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .row { display: grid; grid-template-columns: 40px 1fr auto; gap: 16px; align-items: center; padding: 14px 16px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); text-decoration: none; color: var(--text); transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease); }
  .row:hover { transform: scale(1.01); border-color: var(--line-2); }
  .what { display: grid; gap: 2px; }
  .what strong { font-weight: 500; }
  .ask { font-size: 14px; color: var(--accent); }
  .empty { padding: 20px; border-radius: var(--r-card); border: 1px dashed var(--line-2); }
  .own { display: grid; gap: 14px; padding: 24px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  .own .h { margin: 0; }
  .linkbox { padding: 12px 14px; border-radius: var(--r); background: var(--bg-0); font-size: 14px; color: var(--text-2); overflow-wrap: anywhere; }
  .split { margin: 8px 0 0; display: grid; gap: 8px; padding-top: 14px; border-top: 1px solid var(--line); }
  .split div { display: flex; justify-content: space-between; font-size: 15px; color: var(--text-2); }
  .split dd { margin: 0; color: var(--text); }
  @media (max-width: 1100px) { .cols { grid-template-columns: 1fr; } }
  @media (max-width: 640px) { .tiles { grid-template-columns: 1fr; } .row { grid-template-columns: 40px 1fr; } .row > :last-child { grid-column: 2; } }
</style>
