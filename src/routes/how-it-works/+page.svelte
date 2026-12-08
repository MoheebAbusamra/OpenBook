<script>
  import { onMount } from 'svelte';
  const steps = [
    ['Find a person', 'Browse four shelves. Every provider showed evidence of their experience, and every review comes from a real session.', 'Found'],
    ['Send your question', 'Pick a free half hour and write what you want to get out of it. Nothing is charged. The provider has 12 hours to answer.', 'Asked'],
    ['Pay to confirm', 'Once they accept, you pay by InstaPay, wallet, card, Apple Pay or Fawry. The payment gateway holds the money, not the provider.', 'Paid'],
    ['Meet for thirty minutes', 'Join the video link from your session page. Bring the CV, the spreadsheet or the job ad you want to talk about.', 'Met'],
    ['Money released', 'If nobody reports a problem within 24 hours, the money goes to the provider in their Thursday payout. Then you can leave a review.', 'Done'],
  ];
  const problems = [
    ['They do not answer', 'The request closes after 12 hours. Nothing is charged and we show you three people with free times.'],
    ['They decline', 'You see their reason and three other people on the same shelf. Nothing is charged.'],
    ['You need to cancel', 'Cancel up to 24 hours before the session for a full refund, fee included.'],
    ['They do not show up', 'Report it from your session page. If they do not answer within 24 hours, the refund is automatic.'],
    ['You do not show up', 'The provider kept the time for you, so the session is paid. Cancel early if plans change.'],
    ['Something else', 'The support desk answers Sunday to Thursday, 13:00 to 21:00 Cairo time.'],
  ];
  let reached = $state(0);
  let els = [];
  onMount(() => {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) reached = Math.max(reached, Number(e.target.dataset.i) + 1);
    }, { rootMargin: '0px 0px -45% 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  });
</script>

<svelte:head><title>How it works · Open Book</title></svelte:head>

<div class="page enter">
  <header class="top">
    <h1>How a session works</h1>
    <p class="lead">Five steps from a question to an answer. Your money only moves when the session happens.</p>
  </header>

  <div class="flow">
    <ol class="steps">
      {#each steps as [title, text], i}
        <li bind:this={els[i]} data-i={i} class:seen={reached > i}>
          <span class="n">{i + 1}</span>
          <div><h2>{title}</h2><p class="muted">{text}</p></div>
        </li>
      {/each}
    </ol>
    <aside class="sticky" aria-hidden="true">
      <div class="slip">
        <div class="head"><span>Borrowing slip</span><span>Example</span></div>
        <div class="lines"><span>With Omar Said</span><span>CV review, 30 minutes</span><span>EGP 322.50 held</span></div>
        <div class="stamps">
          {#each steps as s, i}
            <span class="box">{#if reached > i}<span class="stamp">{s[2]}</span>{:else}<span class="faint-label">{s[2]}</span>{/if}</span>
          {/each}
        </div>
      </div>
    </aside>
  </div>

  <section class="block" id="when-things-go-wrong">
    <h2>When things go wrong</h2>
    <div class="grid">
      {#each problems as [t, d]}<div class="card"><h3>{t}</h3><p class="muted">{d}</p></div>{/each}
    </div>
  </section>

  <section class="block two">
    <div>
      <h2>What you pay</h2>
      <p class="muted">The provider sets their price for 30 minutes. You add a 7.5% service fee, shown before you send anything. A provider charging EGP 300 costs you EGP 322.50 in total.</p>
    </div>
    <div>
      <h2>What we do not cover</h2>
      <p class="muted">Medical, legal or financial advice, therapy, and help during exams. For those, please see a licensed professional.</p>
    </div>
  </section>

  <section class="block cta">
    <h2>Ready to ask</h2>
    <a href="/explore" class="btn btn-primary btn-lg">Find someone</a>
  </section>
</div>

<style>
  .top { padding: 72px 0 56px; display: grid; gap: 16px; max-width: 760px; }
  .flow { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 64px; }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 0; }
  .steps li { display: grid; grid-template-columns: 56px 1fr; gap: 24px; padding: 40px 0; border-top: 1px solid var(--line); opacity: 0.45; transition: opacity var(--slow) var(--ease); }
  .steps li.seen { opacity: 1; }
  .n { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--line-2); font-size: 18px; transition: border-color var(--slow) var(--ease), color var(--slow) var(--ease); }
  .seen .n { border-color: var(--accent); color: var(--accent); }
  .steps h2 { font-size: 28px; margin-bottom: 10px; }
  .steps p { font-size: 17px; max-width: 52ch; }
  .sticky { position: relative; }
  .slip { position: sticky; top: 120px; padding: 28px; border-radius: 4px; background: var(--paper); color: var(--paper-ink); transform: rotate(1.5deg); box-shadow: 0 30px 60px -32px rgba(0, 0, 0, 0.9); }
  .head { display: flex; justify-content: space-between; padding-bottom: 12px; border-bottom: 2px solid var(--paper-ink); font-weight: 500; }
  .head span:last-child { color: var(--paper-ink-2); font-weight: 400; font-size: 14px; }
  .lines { display: grid; gap: 0; margin: 8px 0 20px; }
  .lines span { padding: 8px 0; border-bottom: 1px solid rgba(162, 65, 44, 0.18); font-size: 15px; }
  .stamps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .box { display: grid; place-items: center; height: 64px; border: 1px dashed rgba(42, 34, 25, 0.22); border-radius: 6px; }
  .faint-label { font-size: 13px; color: rgba(42, 34, 25, 0.4); }
  .stamp { padding: 6px 12px; border: 2px solid var(--stamp); border-radius: 6px; color: var(--stamp); font-weight: 500; transform: rotate(-7deg); animation: land 380ms var(--ease) both; }
  .box:nth-child(even) .stamp { transform: rotate(6deg); }
  @keyframes land { from { opacity: 0; scale: 1.8; } }
  .block { margin-top: 128px; }
  .block > h2 { margin-bottom: 32px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .grid .card { display: grid; gap: 10px; align-content: start; }
  .grid h3 { font-size: 19px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
  .two h2 { margin-bottom: 16px; font-size: 28px; }
  .two p { font-size: 17px; }
  .cta { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding: 48px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); }
  @media (max-width: 960px) { .flow { grid-template-columns: 1fr; } .sticky { display: none; } .steps li { opacity: 1; } .grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 640px) { .grid, .two { grid-template-columns: 1fr; } .cta { flex-direction: column; align-items: start; padding: 32px 24px; } .top { padding-top: 40px; } .steps li { grid-template-columns: 1fr; gap: 16px; } }
</style>
