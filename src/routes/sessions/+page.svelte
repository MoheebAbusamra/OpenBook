<script>
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import Avatar from '$lib/components/Avatar.svelte';
  import Status from '$lib/components/Status.svelte';
  import { egp, dayNum, month, time, dayShort } from '$lib/format.js';
  let { data } = $props();

  const needsYou = b => b.status === 'accepted' || (b.status === 'held' && b.started) || (b.status === 'completed' && !b.review && !b.buyerNoShow);
  const comingUp = b => !needsYou(b) && (['requested', 'reported', 'support'].includes(b.status) || (b.status === 'held' && !b.started));
  const groups = $derived({
    needs: data.bookings.filter(needsYou).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    upcoming: data.bookings.filter(comingUp).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    history: data.bookings.filter(b => !needsYou(b) && !comingUp(b)),
  });
  const tabs = [['needs', 'Needs you'], ['upcoming', 'Coming up'], ['history', 'History']];
  const tab = $derived(page.url.searchParams.get('tab') || (groups.needs.length ? 'needs' : 'upcoming'));
  const hint = b => ({ accepted: 'Pay to confirm', held: 'Did it happen', completed: 'Leave a review' })[b.status] || null;
</script>

<svelte:head><title>My sessions · Open Book</title></svelte:head>

<div class="page wrap enter">
  <header class="top">
    <h1>My sessions</h1>
    <a href="/explore" class="btn">Book another</a>
  </header>

  <div class="tabs" role="tablist">
    {#each tabs as [key, label]}
      <button role="tab" aria-selected={tab === key} class="tab" onclick={() => goto(`?tab=${key}`, { replaceState: true, noScroll: true, keepFocus: true })}>
        {label}<span class="n">{groups[key].length}</span>
      </button>
    {/each}
  </div>

  {#if groups[tab].length}
    <ul class="list">
      {#each groups[tab] as b (b.id)}
        <li>
          <a class="row" href="/sessions/{b.id}">
            <span class="date"><small>{dayShort(b.startsAt)}</small><strong>{dayNum(b.startsAt)}</strong><small>{month(b.startsAt)}</small></span>
            <Avatar name={b.provider.name} topic={b.provider.topic} size={44} />
            <span class="what">
              <strong>{b.provider.name}</strong>
              <span class="muted">{time(b.startsAt)}, {b.provider.headline}</span>
            </span>
            <span class="state">
              <Status status={b.status} />
              {#if hint(b) && tab === 'needs'}<span class="todo">{hint(b)}</span>{/if}
            </span>
            <span class="price">{egp(b.quote.buyerPays)}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="empty">
      <h3>{tab === 'needs' ? 'Nothing needs you right now' : tab === 'upcoming' ? 'No sessions coming up' : 'No past sessions yet'}</h3>
      <a href="/explore" class="btn btn-primary">Find someone</a>
    </div>
  {/if}
</div>

<style>
  .wrap { max-width: 980px; }
  .top { display: flex; justify-content: space-between; align-items: end; gap: 16px; padding: 64px 0 32px; }
  .tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--line); margin-bottom: 24px; }
  .tab { display: inline-flex; align-items: center; gap: 8px; padding: 12px 16px; background: none; border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 16px; color: var(--text-2); cursor: pointer; transition: color var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .tab:hover { color: var(--text); }
  .tab[aria-selected='true'] { color: var(--text); border-color: var(--accent); }
  .n { min-width: 24px; height: 22px; padding: 0 7px; border-radius: 11px; background: var(--raised); font-size: 13px; display: grid; place-items: center; }
  .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .row { display: grid; grid-template-columns: 64px 44px 1fr auto auto; gap: 20px; align-items: center; padding: 16px 20px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); text-decoration: none; color: var(--text); transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease); }
  .row:hover { transform: scale(1.01); border-color: var(--line-2); }
  .date { display: grid; justify-items: center; padding: 6px 0; border-radius: var(--r); background: var(--raised); line-height: 1.15; }
  .date small { font-size: 12px; color: var(--text-3); }
  .date strong { font-size: 22px; font-weight: 500; }
  .what { display: grid; gap: 2px; min-width: 0; }
  .what strong { font-weight: 500; }
  .what .muted { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .state { display: grid; gap: 4px; justify-items: end; }
  .todo { font-size: 14px; color: var(--accent); }
  .price { min-width: 96px; text-align: right; font-size: 16px; }
  .empty { display: grid; gap: 16px; justify-items: start; padding: 48px; border-radius: var(--r-panel); border: 1px dashed var(--line-2); }
  @media (max-width: 720px) {
    .top { padding-top: 40px; }
    .row { grid-template-columns: 56px 1fr; gap: 12px 16px; }
    .row :global(.plate) { display: none; }
    .state { grid-column: 2; justify-items: start; }
    .price { grid-column: 2; text-align: left; }
  }
</style>
