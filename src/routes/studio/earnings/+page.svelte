<script>
  import { egp, dateLong, dateShort, when } from '$lib/format.js';
  let { data } = $props();
  const o = $derived(data.o);
  const done = $derived(o.bookings.filter(b => b.status === 'completed').reverse());
</script>

<svelte:head><title>Earnings · Studio</title></svelte:head>

<h1>Earnings</h1>
<p class="muted sub">Money is released after each session and paid out every Thursday to your {o.provider.payout === 'bank' ? 'bank account' : 'InstaPay'}.</p>

<div class="tiles">
  <div class="tile"><span class="label">Next payout</span><strong>{egp(o.nextPayout?.net || 0)}</strong><span class="faint small">{o.nextPayout ? dateLong(o.nextPayout.date) : 'Nothing pending'}</span></div>
  <div class="tile"><span class="label">Earned so far</span><strong>{egp(o.totalNet)}</strong><span class="faint small">{o.counts.completed} sessions</span></div>
  <div class="tile"><span class="label">Your commission</span><strong>20%</strong><span class="faint small">{o.starter.active ? `10% on your own link until ${dateShort(o.starter.endsAt)}` : 'On every session'}</span></div>
</div>

<h2 class="h">Payouts</h2>
{#if o.payouts.length}
  <div class="table">
    <div class="tr th"><span>Thursday</span><span>Sessions</span><span>Price</span><span>Commission</span><span>You receive</span></div>
    {#each o.payouts as w}
      <div class="tr">
        <span>{dateShort(w.date)}<em class:paid={w.paid}>{w.paid ? 'Paid' : 'Scheduled'}</em></span>
        <span>{w.sessions}</span><span>{egp(w.gross)}</span><span>{egp(w.commission)}</span><strong>{egp(w.net)}</strong>
      </div>
    {/each}
  </div>
{:else}
  <p class="muted empty">Your first payout appears here after your first session.</p>
{/if}

<h2 class="h">Sessions</h2>
{#if done.length}
  <div class="table">
    <div class="tr th s"><span>Session</span><span>Buyer</span><span>Rate</span><span>You receive</span></div>
    {#each done as b}
      <a class="tr s" href="/studio/requests/{b.id}"><span>{when(b.startsAt)}</span><span>{b.buyer.name}{b.buyerNoShow ? ', did not join' : ''}</span><span>{Math.round(b.quote.rate * 100)}%</span><strong>{egp(b.quote.providerReceives)}</strong></a>
    {/each}
  </div>
{:else}
  <p class="muted empty">No finished sessions yet.</p>
{/if}

<style>
  h1 { font-size: clamp(32px, 4vw, 44px); }
  .sub { margin: 8px 0 32px; }
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .tile { display: grid; gap: 6px; padding: 24px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  .tile strong { font-size: 34px; font-weight: 500; letter-spacing: -0.02em; }
  .h { font-size: 20px; margin: 48px 0 16px; }
  .table { border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); overflow: hidden; }
  .tr { display: grid; grid-template-columns: 1.4fr 0.7fr 1fr 1fr 1fr; gap: 16px; align-items: center; padding: 14px 20px; border-top: 1px solid var(--line); font-size: 15px; text-decoration: none; color: var(--text); }
  .tr.s { grid-template-columns: 1.4fr 1.4fr 0.6fr 1fr; }
  a.tr { transition: background-color var(--fast) var(--ease); }
  a.tr:hover { background: var(--raised); }
  .th { border-top: 0; color: var(--text-3); font-size: 14px; }
  .tr > :last-child { text-align: right; font-weight: 500; }
  em { font-style: normal; margin-left: 10px; font-size: 13px; color: var(--text-3); }
  em.paid { color: var(--accent); }
  .empty { padding: 24px; border-radius: var(--r-card); border: 1px dashed var(--line-2); }
  @media (max-width: 760px) {
    .tiles { grid-template-columns: 1fr; }
    .tr { grid-template-columns: 1fr 1fr; }
    .tr.s { grid-template-columns: 1fr 1fr; }
    .th { display: none; }
  }
</style>
