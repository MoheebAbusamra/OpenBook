<script>
  import { quote } from '$lib/pricing.js';
  import { egp } from '$lib/format.js';
  let price = $state(300);
  let perWeek = $state(4);
  let ownShare = $state(25);
  const market = $derived(quote(price));
  const own = $derived(quote(price, { starter: true }));
  const monthly = $derived(Math.round(perWeek * 4.33 * ((1 - ownShare / 100) * market.providerReceives + (ownShare / 100) * own.providerReceives)));
  const steps = [
    ['Create an account', 'Choose that you want to offer sessions.'],
    ['Describe what you have done', 'A headline, a short about, your skills and languages.'],
    ['Show evidence', 'A LinkedIn profile, a portfolio or a certificate. A person checks it.'],
    ['Set price and hours', 'Between EGP 100 and 2,000 for 30 minutes, on the hours you choose.'],
  ];
</script>

<svelte:head><title>Offer sessions · Open Book</title></svelte:head>

<div class="page enter">
  <header class="top">
    <h1>Your experience, thirty minutes at a time.</h1>
    <p class="lead">Help people who are where you were a few years ago. You set the price and the hours. We handle payments, refunds and no shows.</p>
    <a href="/signup?role=provider" class="btn btn-primary btn-lg">Start offering sessions</a>
  </header>

  <section class="calc">
    <div class="inputs">
      <h2>What you could earn</h2>
      <label class="field"><span>Your price for 30 minutes <strong>{egp(price)}</strong></span>
        <input class="range" type="range" min="100" max="1000" step="10" bind:value={price} />
      </label>
      <label class="field"><span>Sessions a week <strong>{perWeek}</strong></span>
        <input class="range" type="range" min="1" max="15" bind:value={perWeek} />
      </label>
      <label class="field"><span>Booked through your own link <strong>{ownShare}%</strong></span>
        <input class="range" type="range" min="0" max="100" step="5" bind:value={ownShare} />
      </label>
    </div>
    <div class="result">
      <span class="label">About a month, in your first six months</span>
      <strong class="big">{egp(monthly)}</strong>
      <dl>
        <div><dt>Per session through search, 20%</dt><dd>{egp(market.providerReceives)}</dd></div>
        <div><dt>Per session through your link, 10%</dt><dd>{egp(own.providerReceives)}</dd></div>
        <div><dt>Buyer pays either way</dt><dd>{egp(market.buyerPays)}</dd></div>
      </dl>
      <p class="small faint">After six months your own link moves to the standard 20%. Payouts every Thursday to InstaPay or your bank.</p>
    </div>
  </section>

  <section class="block">
    <h2>Four steps to your first booking</h2>
    <ol class="steps">
      {#each steps as [t, d], i}<li><span class="n">{i + 1}</span><h3>{t}</h3><p class="muted">{d}</p></li>{/each}
    </ol>
  </section>

  <section class="block rules">
    <div class="card"><h3>You decide</h3><p class="muted">Accept or decline each request after reading the question. Decline anything outside your experience.</p></div>
    <div class="card"><h3>You are protected</h3><p class="muted">If a buyer does not join, you are still paid. Disputes go to a person, not a bot.</p></div>
    <div class="card"><h3>You are checked</h3><p class="muted">Your listing goes live after the support desk checks your evidence. That is why buyers trust it.</p></div>
  </section>
</div>

<style>
  .top { padding: 72px 0 0; display: grid; gap: 24px; justify-items: start; max-width: 820px; }
  .calc { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 96px; }
  .inputs, .result { padding: 40px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); display: grid; gap: 28px; align-content: start; }
  .inputs h2 { font-size: 30px; }
  .field > span { display: flex; justify-content: space-between; }
  .field strong { color: var(--text); font-weight: 500; }
  .result { background: var(--paper); color: var(--paper-ink); border: 0; gap: 16px; }
  .result .label { color: var(--paper-ink-2); }
  .big { font-size: clamp(44px, 6vw, 64px); font-weight: 500; letter-spacing: -0.03em; line-height: 1; }
  dl { margin: 8px 0 0; display: grid; gap: 10px; padding-top: 16px; border-top: 1px solid rgba(42, 34, 25, 0.16); }
  dl div { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--paper-ink-2); }
  dd { margin: 0; color: var(--paper-ink); }
  .result .faint { color: var(--paper-ink-2); }
  .block { margin-top: 128px; }
  .block > h2 { margin-bottom: 32px; }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .steps li { display: grid; gap: 10px; align-content: start; padding: 28px 24px; border-top: 2px solid var(--accent); background: var(--card); border-radius: 0 0 var(--r-card) var(--r-card); }
  .n { font-size: 15px; color: var(--accent); }
  .steps h3 { font-size: 19px; }
  .rules { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .rules .card { display: grid; gap: 10px; }
  @media (max-width: 960px) { .calc { grid-template-columns: 1fr; } .steps { grid-template-columns: 1fr 1fr; } .rules { grid-template-columns: 1fr; } }
  @media (max-width: 600px) { .steps { grid-template-columns: 1fr; } .inputs, .result { padding: 28px 22px; } .top { padding-top: 40px; } }
</style>
