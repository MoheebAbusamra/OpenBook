<!-- The buyer's borrowing slip. Each step of the booking gets a date stamp. The newest stamp lands once when the page opens. -->
<script>
  import { dateShort, time, dateLong, egp, METHOD_NAMES } from '$lib/format.js';
  let { b } = $props();

  const at = s => b.history.findLast(h => h.status === s)?.at;
  const met = $derived(b.ended && ['held', 'reported', 'support', 'completed'].includes(b.status) && !b.buyerNoShow ? b.endsAt : null);
  const stages = $derived([
    ['Requested', b.createdAt],
    ['Accepted', at('accepted')],
    ['Paid', at('held')],
    ['Session', b.status === 'completed' && !b.buyerNoShow ? b.startsAt : met],
    ['Done', b.status === 'completed' ? at('completed') : null],
  ]);
  const last = $derived(stages.findLastIndex(s => s[1]));
  const FINAL = { refunded: 'Refunded', declined: 'Declined', expired: 'Expired', cancelled: 'Cancelled', reported: 'Reported', support: 'Under review' };
  const final = $derived(FINAL[b.status] || (b.buyerNoShow ? 'Missed' : null));
</script>

<div class="slip">
  <div class="head">
    <span class="brand">Open Book</span>
    <span class="no">Slip {b.id.replace(/^b_/, '').slice(-6).toUpperCase()}</span>
  </div>
  <dl class="lines">
    <div><dt>With</dt><dd>{b.provider.name}</dd></div>
    <div><dt>On</dt><dd>{dateLong(b.startsAt)}</dd></div>
    <div><dt>At</dt><dd>{time(b.startsAt)} for 30 minutes, {b.provider.meetingTool}</dd></div>
    <div><dt>You pay</dt><dd>{egp(b.quote.buyerPays)}{b.paymentMethod ? ` by ${METHOD_NAMES[b.paymentMethod]}` : ''}</dd></div>
  </dl>
  <p class="question">{b.question}</p>

  <ol class="stamps" aria-label="Progress">
    {#each stages as [label, when], i}
      <li class:has={when}>
        {#if when}
          <span class="stamp" class:land={i === last && !final}>
            <small>{label}</small>
            <strong>{dateShort(when)}</strong>
          </span>
        {:else}
          <span class="empty">{label}</span>
        {/if}
      </li>
    {/each}
  </ol>
  {#if final}<span class="big-stamp land" aria-label="Status {final}">{final}</span>{/if}
</div>

<style>
  .slip { position: relative; padding: 32px; border-radius: 4px; background: var(--paper); color: var(--paper-ink); box-shadow: 0 30px 60px -32px rgba(0, 0, 0, 0.9); overflow: hidden; }
  .slip::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 10px; background: radial-gradient(circle at 8px -2px, var(--bg) 6px, transparent 7px) 0 0 / 16px 10px repeat-x; }
  .head { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 14px; border-bottom: 2px solid var(--paper-ink); }
  .brand { font-size: 20px; font-weight: 500; }
  .no { font-size: 14px; color: var(--paper-ink-2); }
  .lines { margin: 0; }
  .lines div { display: grid; grid-template-columns: 90px 1fr; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(162, 65, 44, 0.18); font-size: 15px; }
  dt { color: var(--paper-ink-2); }
  dd { margin: 0; }
  .question { margin: 18px 0 0; padding: 14px 16px; border-radius: 6px; background: var(--paper-2); font-size: 15px; line-height: 1.55; color: var(--paper-ink); }
  .stamps { list-style: none; margin: 24px 0 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .stamps li { display: grid; place-items: center; min-height: 76px; border: 1px dashed rgba(42, 34, 25, 0.22); border-radius: 6px; }
  .empty { font-size: 13px; color: rgba(42, 34, 25, 0.4); }
  .stamp { display: grid; justify-items: center; gap: 2px; padding: 8px 6px; border: 2px solid var(--stamp); border-radius: 6px; color: var(--stamp); transform: rotate(-6deg); opacity: 0.88; }
  .stamps li:nth-child(even) .stamp { transform: rotate(5deg); }
  .stamp small { font-size: 11px; }
  .stamp strong { font-size: 13px; font-weight: 500; white-space: nowrap; }
  .big-stamp { position: absolute; right: 28px; top: 112px; padding: 8px 18px; border: 3px solid var(--stamp); border-radius: 8px; color: var(--stamp); font-size: 26px; font-weight: 600; transform: rotate(-12deg); opacity: 0.85; background: rgba(244, 237, 223, 0.6); }
  .land { animation: land 420ms var(--ease) 260ms both; }
  @keyframes land { from { opacity: 0; transform: scale(1.8) rotate(-14deg); } 70% { opacity: 0.95; } }
  @media (max-width: 560px) {
    .slip { padding: 24px 20px; }
    .stamps { grid-template-columns: repeat(3, 1fr); }
    .big-stamp { font-size: 20px; top: 70px; right: 16px; }
  }
</style>
