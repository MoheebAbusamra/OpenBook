<!-- The provider's view of a booking: a work order with the question first and the money they receive.
     It shares no layout with the buyer's borrowing slip on purpose. -->
<script>
  import { enhance } from '$app/forms';
  import { Info, Video } from '@lucide/svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import Status from '$lib/components/Status.svelte';
  import { egp, first, when, countdown, dateShort, time, PROVIDER_STATUS, METHOD_NAMES } from '$lib/format.js';
  let { data, form } = $props();
  const b = $derived(data.b);
  const buyer = $derived(first(b.buyer.name));
  let declining = $state(false);
  let busy = $state(false);
  const go = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; declining = false; }; };
  const reasons = ['Outside my experience', 'I am not free at that time after all', 'The question needs more than 30 minutes'];
  const EVENT = { requested: 'Request received', accepted: 'You accepted', held: 'Buyer paid, money held', reported: 'Buyer reported a no show', support: 'Sent to the support desk', completed: 'Session closed', refunded: 'Refunded to the buyer', declined: 'You declined', expired: 'Expired without an answer', cancelled: 'Buyer cancelled' };
</script>

<svelte:head><title>{b.buyer.name} · Studio</title></svelte:head>

<a class="link small" href="/studio/requests">Requests</a>
{#if form?.message}<div class="notice bad" role="alert"><Info size={18} strokeWidth={1.5} />{form.message}</div>{/if}

<div class="layout">
  <article class="order">
    <header class="head">
      <Avatar name={b.buyer.name} size={52} />
      <div>
        <span class="label">Request from</span>
        <h1>{b.buyer.name}</h1>
      </div>
      <Status status={b.status} side="provider" />
    </header>

    <div class="when">
      <div><span class="label">Date</span><strong>{dateShort(b.startsAt)}</strong></div>
      <div><span class="label">Time</span><strong>{time(b.startsAt)}</strong></div>
      <div><span class="label">Length</span><strong>30 min</strong></div>
      <div><span class="label">Came from</span><strong>{b.ownLink ? 'Your link' : 'Search'}</strong></div>
    </div>

    <section>
      <span class="label">Their question</span>
      <p class="question">{b.question}</p>
    </section>

    <section class="money">
      <span class="label">What you receive</span>
      <dl>
        <div><dt>Your price</dt><dd>{egp(b.quote.price)}</dd></div>
        <div><dt>Open Book commission {Math.round(b.quote.rate * 100)}%{b.quote.starter ? ', starter rate' : ''}</dt><dd>{egp(b.quote.commission)}</dd></div>
        <div class="total"><dt>Paid to you on the Thursday after</dt><dd>{egp(b.quote.providerReceives)}</dd></div>
      </dl>
      <p class="faint small">The buyer's service fee is separate and does not come out of your share.</p>
    </section>

    <section>
      <span class="label">Log</span>
      <ol class="log">
        {#each b.history as h}<li><span>{EVENT[h.status]}{h.status === 'held' && b.paymentMethod ? ` by ${METHOD_NAMES[b.paymentMethod]}` : ''}</span><span class="faint">{when(h.at)}</span></li>{/each}
      </ol>
    </section>
  </article>

  <aside class="act">
    {#if b.status === 'requested'}
      <h2>Can you take it</h2>
      <p class="muted">Answer within {countdown(b.expiresAt)}. {buyer} pays only after you accept.</p>
      {#if !declining}
        <form method="POST" action="?/accept" use:enhance={go}><button class="btn btn-primary btn-lg btn-block" disabled={busy}>Accept</button></form>
        <button class="btn btn-block" onclick={() => (declining = true)}>Decline</button>
      {:else}
        <form method="POST" action="?/decline" use:enhance={go} class="decline">
          <fieldset>
            <legend class="label">Tell {buyer} why</legend>
            {#each reasons as r, i}
              <label class="reason"><input type="radio" name="reason" value={r} checked={i === 0} />{r}</label>
            {/each}
          </fieldset>
          <p class="faint small">{buyer} will see three other people on your shelf.</p>
          <button class="btn btn-danger btn-block" disabled={busy}>Decline request</button>
          <button type="button" class="btn btn-ghost btn-block" onclick={() => (declining = false)}>Keep it</button>
        </form>
      {/if}

    {:else if b.status === 'accepted'}
      <h2>Waiting for {buyer} to pay</h2>
      <p class="muted">The time stays reserved. You get the meeting link here once the payment is held.</p>

    {:else if b.status === 'held' && !b.started}
      <h2>Booked and paid</h2>
      <p class="muted">The money is held by the gateway and released after the session. Join on time from here.</p>
      <a class="btn btn-primary btn-lg btn-block" href={b.meetingLink} target="_blank" rel="noopener"><Video size={18} strokeWidth={1.5} />Open the {b.provider.meetingTool} link</a>

    {:else if b.status === 'held'}
      <h2>Close the session</h2>
      <p class="muted">Closing releases your money now. If you do nothing, it is released 24 hours after the session ends.</p>
      <form method="POST" action="?/done" use:enhance={go}><button class="btn btn-primary btn-lg btn-block" disabled={busy}>It happened, close it</button></form>
      <form method="POST" action="?/noshow" use:enhance={go}><button class="btn btn-block" disabled={busy}>{buyer} did not join</button></form>
      <p class="faint small">If the buyer does not join, you are still paid.</p>

    {:else if b.status === 'reported'}
      <h2>{buyer} says you did not show up</h2>
      <p class="muted">Answer within {countdown(b.reportDeadline)}. If you do not, {buyer} is refunded automatically.</p>
      <form method="POST" action="?/attended" use:enhance={go}><button class="btn btn-primary btn-block" disabled={busy}>I was there, send it to support</button></form>
      <form method="POST" action="?/missed" use:enhance={go}><button class="btn btn-block" disabled={busy}>I missed it, refund {buyer}</button></form>

    {:else if b.status === 'support'}
      <h2>The support desk is checking</h2>
      <p class="muted">A person compares the meeting record with both accounts, Sunday to Thursday, 13:00 to 21:00.</p>

    {:else if b.status === 'completed'}
      <h2>{b.buyerNoShow ? `${buyer} did not join` : 'Session done'}</h2>
      <p class="muted">{egp(b.quote.providerReceives)} goes out with your next Thursday payout.</p>
      {#if !b.buyerNoShow}
        {#if b.recap}
          <div class="recap"><span class="label">Your recap</span><p>{b.recap}</p></div>
        {:else}
          <form method="POST" action="?/recap" use:enhance={go} class="recapform">
            <label class="field"><span>Optional written recap</span>
              <textarea class="textarea" name="text" rows="4" maxlength="600" placeholder="Three things to do next"></textarea>
            </label>
            <button class="btn" disabled={busy}>Send recap to {buyer}</button>
          </form>
        {/if}
        {#if b.review}<div class="recap"><span class="label">{buyer} rated it {b.review.rating} of 5</span><p>{b.review.text}</p></div>{/if}
      {/if}

    {:else}
      <h2>{PROVIDER_STATUS[b.status][0]}</h2>
      <p class="muted">{b.status === 'declined' ? `Reason given: ${b.declineReason}.` : 'Nothing more to do here.'}</p>
    {/if}

    {#if ['requested', 'held', 'reported', 'support'].includes(b.status)}
      <details class="demo">
        <summary>Demo controls</summary>
        <form method="POST" action="?/demo" use:enhance={go} class="demo-row">
          {#if b.status === 'held' && !b.started}<button class="btn btn-sm" name="step" value="to_session">Jump past the session time</button>{/if}
          {#if b.status === 'requested'}<button class="btn btn-sm" name="step" value="next_day">Skip 12 hours, no answer</button>{/if}
          {#if b.status === 'held' && b.started}<button class="btn btn-sm" name="step" value="next_day">Skip a day, auto release</button>{/if}
          {#if b.status === 'reported'}<button class="btn btn-sm" name="step" value="next_day">Skip a day without answering</button>{/if}
          {#if b.status === 'support'}
            <button class="btn btn-sm" name="step" value="support_release">Support confirms the session</button>
            <button class="btn btn-sm" name="step" value="support_refund">Support refunds the buyer</button>
          {/if}
        </form>
              <form method="POST" action="/demo/reset" class="reset"><button class="btn btn-ghost btn-sm">Reset all demo data</button></form>
      </details>
    {/if}
  </aside>
</div>

<style>
  .notice { margin-top: 16px; }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 32px; margin-top: 20px; align-items: start; }
  .order { display: grid; gap: 28px; padding: 32px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); border-top: 3px solid var(--accent); }
  .head { display: grid; grid-template-columns: auto 1fr auto; gap: 16px; align-items: center; }
  .head h1 { font-size: 30px; margin-top: 2px; }
  .when { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--line); border-radius: var(--r); }
  .when div { display: grid; gap: 4px; padding: 14px 16px; }
  .when div + div { border-left: 1px solid var(--line); }
  .when strong { font-weight: 500; font-size: 17px; }
  .question { margin-top: 10px; padding-left: 16px; border-left: 2px solid var(--accent); font-size: 18px; line-height: 1.6; }
  .money dl { margin: 10px 0 8px; display: grid; gap: 8px; }
  .money dl div { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--text-2); }
  .money dd { margin: 0; color: var(--text); white-space: nowrap; }
  .money .total { padding-top: 10px; border-top: 1px solid var(--line); font-size: 17px; color: var(--text); }
  .money .total dd { color: var(--accent); font-weight: 500; }
  .log { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 0; }
  .log li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 15px; }
  .act { position: sticky; top: 24px; display: grid; gap: 14px; padding: 28px; border-radius: var(--r-panel); background: var(--bg); border: 1px solid var(--line-2); }
  .act h2 { font-size: 24px; }
  .decline { display: grid; gap: 12px; }
  fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: 8px; }
  legend { margin-bottom: 8px; }
  .reason { display: flex; gap: 10px; align-items: center; padding: 12px 14px; border-radius: var(--r); border: 1px solid var(--line-2); font-size: 15px; cursor: pointer; }
  .reason:has(input:checked) { border-color: var(--accent); background: var(--accent-soft); }
  .reason input { accent-color: var(--accent); margin: 0; }
  .recap { display: grid; gap: 6px; padding: 14px 16px; border-radius: var(--r); background: var(--raised); font-size: 15px; }
  .recapform { display: grid; gap: 12px; }
  .demo { margin-top: 8px; padding-top: 16px; border-top: 1px dashed var(--line-2); }
  .reset { margin-top: 8px; }
  .demo summary { cursor: pointer; font-size: 14px; color: var(--text-3); }
  .demo-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  @media (max-width: 1000px) { .layout { grid-template-columns: 1fr; } .act { position: static; } }
  @media (max-width: 600px) { .order { padding: 22px; } .when { grid-template-columns: 1fr 1fr; } .when div:nth-child(3) { border-left: 0; } .when div:nth-child(n + 3) { border-top: 1px solid var(--line); } .head { grid-template-columns: auto 1fr; } .head :global(.status) { grid-column: 1 / -1; } }
</style>
