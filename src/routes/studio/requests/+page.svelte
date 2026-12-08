<script>
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import Avatar from '$lib/components/Avatar.svelte';
  import Status from '$lib/components/Status.svelte';
  import { egp, when, countdown } from '$lib/format.js';
  let { data } = $props();
  const all = $derived(data.o.bookings);
  const groups = $derived({
    new: all.filter(b => b.status === 'requested'),
    attention: all.filter(b => b.status === 'reported' || (b.status === 'held' && b.started) || b.status === 'support'),
    booked: all.filter(b => b.status === 'accepted' || (b.status === 'held' && !b.started)),
    past: all.filter(b => ['completed', 'refunded', 'declined', 'expired', 'cancelled'].includes(b.status)).reverse(),
  });
  const tabs = [['new', 'New'], ['attention', 'To close'], ['booked', 'Booked'], ['past', 'Past']];
  const tab = $derived(page.url.searchParams.get('tab') || (groups.new.length ? 'new' : groups.attention.length ? 'attention' : 'booked'));
</script>

<svelte:head><title>Requests · Studio</title></svelte:head>

<h1>Requests</h1>
<p class="muted sub">Read the question, then accept or decline. Unanswered requests close after 12 hours.</p>

<div class="tabs" role="tablist">
  {#each tabs as [key, label]}
    <button role="tab" aria-selected={tab === key} class="tab" onclick={() => goto(`?tab=${key}`, { replaceState: true, noScroll: true, keepFocus: true })}>{label}<span class="n">{groups[key].length}</span></button>
  {/each}
</div>

{#if groups[tab].length}
  <ul class="list">
    {#each groups[tab] as b (b.id)}
      <li>
        <a href="/studio/requests/{b.id}" class="row">
          <Avatar name={b.buyer.name} size={44} />
          <span class="main">
            <span class="line"><strong>{b.buyer.name}</strong><span class="faint small">{when(b.startsAt)}</span></span>
            <span class="q">{b.question}</span>
          </span>
          <span class="side">
            <Status status={b.status} side="provider" />
            {#if b.status === 'requested'}<span class="small faint">{countdown(b.expiresAt)} left</span>{/if}
            <span class="earn">{egp(b.quote.providerReceives)}</span>
          </span>
        </a>
      </li>
    {/each}
  </ul>
{:else}
  <p class="empty muted">Nothing here.</p>
{/if}

<style>
  h1 { font-size: clamp(32px, 4vw, 44px); }
  .sub { margin: 8px 0 32px; }
  .tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--line); margin-bottom: 24px; overflow-x: auto; }
  .tab { display: inline-flex; align-items: center; gap: 8px; padding: 12px 16px; background: none; border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 16px; color: var(--text-2); cursor: pointer; white-space: nowrap; transition: color var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .tab:hover { color: var(--text); }
  .tab[aria-selected='true'] { color: var(--text); border-color: var(--accent); }
  .n { min-width: 24px; height: 22px; padding: 0 7px; border-radius: 11px; background: var(--raised); font-size: 13px; display: grid; place-items: center; }
  .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .row { display: grid; grid-template-columns: 44px 1fr auto; gap: 20px; align-items: center; padding: 18px 20px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); border-left: 3px solid var(--accent); text-decoration: none; color: var(--text); transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease); }
  .row:hover { transform: scale(1.01); }
  .main { display: grid; gap: 4px; min-width: 0; }
  .line { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
  .line strong { font-weight: 500; }
  .q { font-size: 15px; color: var(--text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .side { display: grid; gap: 4px; justify-items: end; }
  .earn { font-size: 16px; }
  .empty { padding: 32px; border-radius: var(--r-card); border: 1px dashed var(--line-2); }
  @media (max-width: 640px) { .row { grid-template-columns: 44px 1fr; } .side { grid-column: 2; justify-items: start; } }
</style>
