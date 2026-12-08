<script>
  import { enhance } from '$app/forms';
  import { Check, Info } from '@lucide/svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import { egp, dayKey, dayShort, dayNum, month, time, dateLong, first } from '$lib/format.js';
  let { data, form } = $props();
  const p = $derived(data.p);
  const q = $derived(data.quote);

  const days = $derived.by(() => {
    const map = new Map();
    for (const s of p.slots) { const k = dayKey(s); if (!map.has(k)) map.set(k, []); map.get(k).push(s); }
    return [...map.entries()].map(([key, slots]) => ({ key, slots }));
  });

  let step = $state(1);
  let day = $state(null);
  let slot = $state(null);
  // svelte-ignore state_referenced_locally
  let question = $state(form?.question || '');
  let sending = $state(false);
  const activeDay = $derived(days.find(d => d.key === day) || days[0]);
  const ready = $derived(question.trim().length >= 20);
  const labels = ['Time', 'Question', 'Review'];
  $effect(() => { if (form?.message) step = form.message.includes('time') || form.message.includes('taken') ? 1 : form.message.includes('sentences') || form.message.includes('does not take') ? 2 : 3; });
</script>

<svelte:head><title>Book {p.name} · Open Book</title></svelte:head>

<div class="page wrap enter">
  <a class="link small" href="/p/{p.id}{data.ownLink ? '?ref=own' : ''}">Back to {first(p.name)}</a>
  <header class="head">
    <Avatar name={p.name} topic={p.topic} size={56} />
    <div>
      <h1>Book {first(p.name)}</h1>
      <p class="muted">{p.headline}</p>
    </div>
  </header>

  <ol class="stepper" aria-label="Booking steps">
    {#each labels as label, i}
      <li class:done={step > i + 1} class:now={step === i + 1} aria-current={step === i + 1 ? 'step' : undefined}>
        <span class="dot">{#if step > i + 1}<Check size={14} strokeWidth={2} />{:else}{i + 1}{/if}</span>{label}
      </li>
    {/each}
  </ol>

  {#if form?.message}<div class="notice bad" role="alert"><Info size={18} strokeWidth={1.5} />{form.message}</div>{/if}

  <form method="POST" use:enhance={() => { sending = true; return async ({ update }) => { await update({ reset: false }); sending = false; }; }}>
    <input type="hidden" name="startsAt" value={slot || ''} />
    <input type="hidden" name="ownLink" value={data.ownLink ? '1' : '0'} />

    {#if step === 1}
      <section class="stage">
        <h2>When suits you</h2>
        <p class="muted">Times are in Cairo time. Each session is 30 minutes.</p>
        {#if days.length}
          <div class="days scroll-x" role="group" aria-label="Day">
            {#each days as d}
              <button type="button" class="day" aria-pressed={activeDay.key === d.key} onclick={() => { day = d.key; }}>
                <span class="wd">{dayShort(d.slots[0])}</span>
                <span class="dn">{dayNum(d.slots[0])}</span>
                <span class="mo">{month(d.slots[0])}</span>
              </button>
            {/each}
          </div>
          <div class="times" role="group" aria-label="Time on {dateLong(activeDay.slots[0])}">
            {#each activeDay.slots as s}
              <button type="button" class="time" aria-pressed={slot === s} onclick={() => (slot = s)}>{time(s)}</button>
            {/each}
          </div>
        {:else}
          <p class="muted">{first(p.name)} is fully booked for the next two weeks.</p>
        {/if}
        <div class="actions">
          <span class="muted small">{slot ? `${dateLong(slot)} at ${time(slot)}` : 'Pick a time'}</span>
          <button type="button" class="btn btn-primary btn-lg" disabled={!slot} onclick={() => (step = 2)}>Continue</button>
        </div>
      </section>
    {:else if step === 2}
      <section class="stage">
        <h2>What do you want to get out of it</h2>
        <p class="muted">{first(p.name)} reads this before accepting. The more specific, the better the half hour.</p>
        <label class="field">
          <span class="sr-only">Your question</span>
          <textarea class="textarea" name="question" bind:value={question} maxlength="600" rows="7"
            placeholder="I applied to 20 marketing jobs and got no calls. I will share my CV and one job ad. What should I change first?"></textarea>
        </label>
        <div class="row small">
          <span class="faint">Open Book does not cover medical, legal or financial advice, therapy or exam help.</span>
          <span class="faint">{question.length} of 600</span>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-ghost" onclick={() => (step = 1)}>Back</button>
          <button type="button" class="btn btn-primary btn-lg" disabled={!ready} onclick={() => (step = 3)}>Review</button>
        </div>
      </section>
    {:else}
      <input type="hidden" name="question" value={question} />
      <section class="stage review">
        <div class="slip">
          <div class="slip-head">
            <span>Borrowing slip</span>
            <span>Request</span>
          </div>
          <dl>
            <div><dt>With</dt><dd>{p.name}</dd></div>
            <div><dt>When</dt><dd>{dateLong(slot)}, {time(slot)}</dd></div>
            <div><dt>Where</dt><dd>{p.meetingTool}, link shared after payment</dd></div>
            <div class="q"><dt>Your question</dt><dd>{question}</dd></div>
          </dl>
        </div>

        <div class="summary">
          <h2>Review and send</h2>
          <dl class="receipt">
            <div><dt>Session, 30 minutes</dt><dd>{egp(q.price)}</dd></div>
            <div><dt>Service fee 7.5%</dt><dd>{egp(q.fee)}</dd></div>
            <div class="total"><dt>You pay once accepted</dt><dd>{egp(q.buyerPays)}</dd></div>
          </dl>
          <ul class="terms">
            <li>Nothing is charged now. {first(p.name)} has up to 12 hours to answer.</li>
            <li>When you pay, the money is held until the session takes place.</li>
            <li>Cancel up to 24 hours before for a full refund.</li>
            <li>If {first(p.name)} does not show up, every pound comes back to you.</li>
          </ul>
          <div class="actions">
            <button type="button" class="btn btn-ghost" onclick={() => (step = 2)}>Back</button>
            <button class="btn btn-primary btn-lg" disabled={sending}>{sending ? 'Sending' : 'Send request'}</button>
          </div>
        </div>
      </section>
    {/if}
  </form>
</div>

<style>
  .wrap { max-width: 920px; padding-top: 40px; }
  .head { display: flex; align-items: center; gap: 20px; margin: 20px 0 40px; }
  .head h1 { font-size: clamp(32px, 4vw, 44px); }
  .stepper { list-style: none; margin: 0 0 32px; padding: 0; display: flex; gap: 8px; }
  .stepper li { flex: 1; display: flex; align-items: center; gap: 10px; padding: 12px 0 0; border-top: 2px solid var(--line-2); font-size: 15px; color: var(--text-3); transition: border-color var(--mid) var(--ease), color var(--mid) var(--ease); }
  .stepper li.now, .stepper li.done { border-color: var(--accent); color: var(--text); }
  .dot { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; border: 1px solid currentColor; }
  .done .dot { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  .notice { margin-bottom: 24px; }
  .stage { display: grid; gap: 16px; animation: enter var(--slow) var(--ease) both; }
  .stage h2 { font-size: 28px; }
  .days { display: flex; gap: 10px; overflow-x: auto; padding: 8px 2px 10px; margin-top: 8px; }
  .day { flex: none; width: 76px; display: grid; justify-items: center; gap: 2px; padding: 12px 0; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line-2); cursor: pointer; transition: transform var(--fast) var(--ease), background-color var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .day:hover, .time:hover { transform: scale(1.04); border-color: var(--text-3); }
  .day[aria-pressed='true'] { background: var(--text); color: var(--bg); border-color: var(--text); }
  .wd, .mo { font-size: 13px; opacity: 0.7; }
  .dn { font-size: 24px; font-weight: 500; }
  .times { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; }
  .time { height: 48px; border-radius: var(--r); background: transparent; border: 1px solid var(--line-2); cursor: pointer; font-size: 16px; transition: transform var(--fast) var(--ease), background-color var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .time[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .row { display: flex; justify-content: space-between; gap: 16px; }
  .actions { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--line); }
  .actions .btn-ghost:first-child { margin-right: auto; }

  .review { grid-template-columns: 1fr 1fr; gap: 40px; align-items: start; }
  .slip { position: relative; padding: 28px; border-radius: 4px; background: var(--paper); color: var(--paper-ink); transform: rotate(-1deg); box-shadow: 0 24px 48px -28px rgba(0, 0, 0, 0.9);
    background-image: repeating-linear-gradient(180deg, transparent 0 35px, rgba(162, 65, 44, 0.12) 35px 36px); background-position: 0 72px; }
  .slip-head { display: flex; justify-content: space-between; padding-bottom: 14px; margin-bottom: 8px; border-bottom: 2px solid var(--paper-ink); font-size: 15px; font-weight: 500; }
  .slip-head span:last-child { color: var(--stamp); }
  .slip dl { margin: 0; display: grid; }
  .slip dl div { display: grid; grid-template-columns: 110px 1fr; gap: 12px; padding: 7px 0; font-size: 15px; line-height: 22px; }
  .slip dt { color: var(--paper-ink-2); }
  .slip dd { margin: 0; }
  .slip .q { grid-template-columns: 1fr; }
  .slip .q dd { display: -webkit-box; -webkit-line-clamp: 5; line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
  .summary { display: grid; gap: 20px; }
  .receipt { margin: 0; display: grid; gap: 10px; padding: 20px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  .receipt div { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--text-2); }
  .receipt dd { margin: 0; color: var(--text); }
  .receipt .total { padding-top: 12px; border-top: 1px solid var(--line); font-size: 17px; color: var(--text); }
  .receipt .total dd { font-weight: 500; }
  .terms { margin: 0; padding-left: 18px; display: grid; gap: 8px; font-size: 15px; color: var(--text-2); }
  .terms li::marker { color: var(--accent); }
  .summary .actions { margin-top: 0; }
  @media (max-width: 760px) {
    .review { grid-template-columns: 1fr; }
    .slip { transform: none; }
    .stepper li { font-size: 13px; }
  }
</style>
