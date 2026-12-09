<script>
  import { enhance } from '$app/forms';
  import { CircleCheck, Info, Star, Video } from '@lucide/svelte';
  import Slip from '$lib/components/Slip.svelte';
  import Status from '$lib/components/Status.svelte';
  import { egp, first, countdown, when, METHOD_NAMES } from '$lib/format.js';
  let { data, form } = $props();
  const b = $derived(data.b);
  const name = $derived(first(b.provider.name));

  let method = $state('instapay');
  let rating = $state(0);
  let busy = $state(false);
  const go = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; };
  const methods = ['instapay', 'wallet', 'card', 'applepay', 'fawry'];
</script>

<svelte:head><title>Session with {b.provider.name} · Open Book</title></svelte:head>

<div class="page wrap enter">
  <a class="link small" href="/sessions">My sessions</a>
  <header class="top">
    <h1>Session with {b.provider.name}</h1>
    <Status status={b.status} />
  </header>

  {#if data.sent && b.status === 'requested'}
    <div class="notice" role="status"><CircleCheck size={18} strokeWidth={1.5} />Request sent. Nothing has been charged.</div>
  {/if}
  {#if form?.message}<div class="notice bad" role="alert"><Info size={18} strokeWidth={1.5} />{form.message}</div>{/if}

  <div class="layout">
    <Slip {b} />

    <section class="next">
      {#if b.status === 'requested'}
        <h2>Waiting for {name}</h2>
        <p class="muted">{name} has {countdown(b.expiresAt)} to accept or decline. If there is no answer, the request closes and nothing is charged.</p>
        <form method="POST" action="?/cancel" use:enhance={go}><button class="btn btn-ghost" disabled={busy}>Withdraw request</button></form>

      {:else if b.status === 'accepted'}
        <h2>{name} said yes. Pay to confirm.</h2>
        <p class="muted">The payment gateway holds your money until the session takes place. The meeting link appears here once you pay.</p>
        <form method="POST" action="?/pay" use:enhance={go} class="pay">
          <fieldset>
            <legend class="label">Pay with</legend>
            {#each methods as m}
              <label class="method" class:on={method === m}>
                <input type="radio" name="method" value={m} bind:group={method} />
                <span>{METHOD_NAMES[m]}</span>
              </label>
            {/each}
          </fieldset>
          <dl class="receipt">
            <div><dt>Session</dt><dd>{egp(b.quote.price)}</dd></div>
            <div><dt>Service fee</dt><dd>{egp(b.quote.fee)}</dd></div>
            <div class="total"><dt>Total</dt><dd>{egp(b.quote.buyerPays)}</dd></div>
          </dl>
          <button class="btn btn-primary btn-lg btn-block" disabled={busy}>Pay {egp(b.quote.buyerPays)}</button>
        </form>
        <form method="POST" action="?/cancel" use:enhance={go}><button class="btn btn-ghost btn-sm" disabled={busy}>Cancel instead</button></form>

      {:else if b.status === 'held' && !b.started}
        <h2>You are booked</h2>
        <p class="muted">Join from this page on {when(b.startsAt)}. Your money stays held until the session ends.</p>
        <a class="btn btn-primary btn-lg btn-block" href={b.meetingLink} target="_blank" rel="noopener"><Video size={18} strokeWidth={1.5} />Open the {b.provider.meetingTool} link</a>
        {#if b.canCancelFree}
          <form method="POST" action="?/cancel" use:enhance={go}><button class="btn btn-ghost btn-sm" disabled={busy}>Cancel for a full refund</button></form>
          <p class="small faint">Free cancelling closes 24 hours before the start.</p>
        {:else}
          <p class="small faint">Less than 24 hours to go, so cancelling is closed. If {name} does not show up, you get a full refund.</p>
        {/if}

      {:else if b.status === 'held'}
        <h2>Did the session happen</h2>
        <p class="muted">If {name} did not join, tell us. Otherwise the money is released to {name} 24 hours after the session ends.</p>
        <a class="btn btn-block" href={b.meetingLink} target="_blank" rel="noopener"><Video size={18} strokeWidth={1.5} />Open the meeting link</a>
        <form method="POST" action="?/report" use:enhance={go}><button class="btn btn-danger btn-block" disabled={busy}>{name} did not show up</button></form>

      {:else if b.status === 'reported'}
        <h2>We asked {name} what happened</h2>
        <p class="muted">If {name} does not answer within {countdown(b.reportDeadline)}, you get {egp(b.quote.buyerPays)} back automatically, fee included.</p>

      {:else if b.status === 'support'}
        <h2>The support desk is checking</h2>
        <p class="muted">{name} says the session took place. A person checks the meeting record and both accounts. We answer Sunday to Thursday, 13:00 to 21:00.</p>

      {:else if b.status === 'completed' && b.buyerNoShow}
        <h2>Marked as missed</h2>
        <p class="muted">{name} waited and you did not join, so the session was paid. Next time cancel at least 24 hours ahead for a full refund.</p>

      {:else if b.status === 'completed'}
        {#if b.review}
          <h2>Thanks for the review</h2>
          <div class="given"><span class="stars">{#each Array(5) as _, i}<Star size={16} strokeWidth={1.5} fill={i < b.review.rating ? 'currentColor' : 'none'} />{/each}</span><p>{b.review.text}</p></div>
        {:else}
          <h2>How did it go</h2>
          <p class="muted">Reviews only come from people who had a session, so yours matters.</p>
          <form method="POST" action="?/review" use:enhance={go} class="review">
            <div class="rate" role="radiogroup" aria-label="Rating">
              {#each [1, 2, 3, 4, 5] as n}
                <label class="star" class:on={n <= rating}>
                  <input type="radio" name="rating" value={n} bind:group={rating} class="sr-only" />
                  <Star size={28} strokeWidth={1.5} fill={n <= rating ? 'currentColor' : 'none'} aria-hidden="true" /><span class="sr-only">{n} stars</span>
                </label>
              {/each}
            </div>
            <textarea class="textarea" name="text" rows="4" placeholder="What changed after the session" maxlength="400" required></textarea>
            <button class="btn btn-primary" disabled={busy || !rating}>Post review</button>
          </form>
        {/if}
        {#if b.recap}
          <div class="recap"><span class="label">Written recap from {name}</span><p>{b.recap}</p></div>
        {/if}
        <a class="btn" href="/p/{b.provider.id}/book">Book {name} again</a>

      {:else}
        <h2>{({ refunded: b.refundReason === 'cancelled' ? 'Cancelled and refunded' : 'Refunded in full', declined: `${name} passed on this one`, expired: 'No answer in time', cancelled: 'Cancelled' })[b.status]}</h2>
        <p class="muted">
          {#if b.status === 'refunded'}{egp(b.quote.buyerPays)} went back to your {METHOD_NAMES[b.paymentMethod] || 'payment method'}, fee included.
          {:else if b.status === 'declined'}{name} said: {b.declineReason}. Nothing was charged.
          {:else}Nothing was charged.{/if}
        </p>
        {#if b.alternatives.length}
          <span class="label">People on the same shelf with free times</span>
          <ul class="alts">
            {#each b.alternatives as a}
              <li><a href="/p/{a.id}"><strong>{a.name}</strong><span class="muted">{a.headline}</span><span class="small">{egp(a.price)}, free {when(a.nextSlot)}</span></a></li>
            {/each}
          </ul>
        {/if}
      {/if}

      {#if ['requested', 'held', 'reported', 'support'].includes(b.status) || (b.status === 'accepted')}
        <details class="demo">
          <summary>Demo controls</summary>
          <p class="small faint">Move time forward instead of waiting. The provider sees the same booking in their studio.</p>
          <form method="POST" action="?/demo" use:enhance={go} class="demo-row">
            {#if b.status === 'held' && !b.started}<button class="btn btn-sm" name="step" value="to_session">Jump past the session time</button>{/if}
            {#if b.status === 'held' && b.started}<button class="btn btn-sm" name="step" value="next_day">Skip a day, nobody reports</button>{/if}
            {#if b.status === 'reported'}<button class="btn btn-sm" name="step" value="next_day">Skip a day, provider stays silent</button>{/if}
            {#if b.status === 'requested'}<button class="btn btn-sm" name="step" value="next_day">Skip 12 hours, no answer</button>{/if}
            {#if b.status === 'support'}
              <button class="btn btn-sm" name="step" value="support_release">Support confirms the session</button>
              <button class="btn btn-sm" name="step" value="support_refund">Support refunds the buyer</button>
            {/if}
            {#if b.status === 'accepted'}<span class="small faint">Pay above to continue.</span>{/if}
          </form>
                <form method="POST" action="/demo/reset" class="reset"><button class="btn btn-ghost btn-sm">Reset all demo data</button></form>
      </details>
      {/if}
    </section>
  </div>
</div>

<style>
  .wrap { max-width: 1080px; padding-top: 40px; }
  .top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin: 16px 0 32px; }
  .top h1 { font-size: clamp(30px, 4vw, 44px); }
  .notice { margin-bottom: 24px; }
  .layout { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 48px; align-items: start; }
  .next { display: grid; gap: 16px; padding: 32px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); }
  .next h2 { font-size: 26px; }
  .pay { display: grid; gap: 16px; }
  fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: 8px; }
  legend { margin-bottom: 8px; }
  .method { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: var(--r); border: 1px solid var(--line-2); cursor: pointer; font-size: 15px; }
  .method.on { border-color: var(--accent); background: var(--accent-soft); }
  .method input { accent-color: var(--accent); width: 18px; height: 18px; margin: 0; }
  .receipt { margin: 0; display: grid; gap: 8px; padding: 16px 0 0; border-top: 1px solid var(--line); }
  .receipt div { display: flex; justify-content: space-between; font-size: 15px; color: var(--text-2); }
  .receipt dd { margin: 0; color: var(--text); }
  .receipt .total { font-size: 17px; color: var(--text); padding-top: 8px; border-top: 1px solid var(--line); }
  .review { display: grid; gap: 12px; }
  .rate { display: flex; gap: 6px; }
  .star { color: var(--text-3); cursor: pointer; transition: transform var(--fast) var(--ease), color var(--fast) var(--ease); }
  .star:hover { transform: scale(1.15); }
  .star.on { color: var(--lamp); }
  .star:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
  .given { display: grid; gap: 8px; padding: 16px; border-radius: var(--r); background: var(--raised); }
  .stars { display: flex; gap: 2px; color: var(--lamp); }
  .recap { display: grid; gap: 6px; padding: 16px; border-radius: var(--r); background: var(--raised); font-size: 15px; }
  .alts { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .alts a { display: grid; gap: 2px; padding: 14px 16px; border-radius: var(--r); background: var(--raised); text-decoration: none; color: var(--text); font-size: 15px; transition: transform var(--fast) var(--ease); }
  .alts a:hover { transform: scale(1.02); }
  .demo { margin-top: 8px; padding-top: 16px; border-top: 1px dashed var(--line-2); }
  .reset { margin-top: 8px; }
  .demo summary { cursor: pointer; font-size: 14px; color: var(--text-3); }
  .demo summary:hover { color: var(--text); }
  .demo p { margin: 8px 0 12px; }
  .demo-row { display: flex; flex-wrap: wrap; gap: 8px; }
  @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } .next { padding: 24px; } }
</style>
