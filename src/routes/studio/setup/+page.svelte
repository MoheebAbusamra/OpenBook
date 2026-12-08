<script>
  import { enhance } from '$app/forms';
  import { page } from '$app/state';
  import { Check, Clock } from '@lucide/svelte';
  import ListingFields from '$lib/components/ListingFields.svelte';
  let { data, form } = $props();
  const p = $derived(data.o.provider);
  const STEPS = [['about', 'About you'], ['skills', 'Skills and evidence'], ['price', 'Price and hours'], ['payout', 'Meetings and payouts']];
  const asked = $derived(Number(page.url.searchParams.get('step')));
  const step = $derived(form?.step || (asked && asked <= p.setupStep ? asked : Math.min(p.setupStep, 5)));
  let busy = $state(false);
  const go = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; };
</script>

<svelte:head><title>Set up your listing · Studio</title></svelte:head>

<div class="wrap">
  <h1>{step === 5 ? 'Your listing is with us' : 'Set up your listing'}</h1>
  <p class="muted sub">{step === 5 ? 'A person on the support desk checks your evidence before buyers can find you.' : 'Four short steps. Nothing is public until the support desk checks your evidence.'}</p>

  <ol class="steps">
    {#each STEPS as [key, label], i}
      {@const n = i + 1}
      <li class:done={p.setupStep > n} class:now={step === n}>
        {#if p.setupStep > n && step !== 5}<a href="?step={n}"><span class="dot"><Check size={14} strokeWidth={2} /></span>{label}</a>
        {:else}<span class="dot">{#if p.setupStep > n}<Check size={14} strokeWidth={2} />{:else}{n}{/if}</span>{label}{/if}
      </li>
    {/each}
  </ol>

  {#if step <= 4}
    {#key step}
      <form method="POST" action="?/step" use:enhance={go} class="card form enter">
        <input type="hidden" name="step" value={step} />
        <ListingFields {p} shelves={data.o.shelves} errors={form?.errors} groups={[STEPS[step - 1][0]]} starter presets={step === 3 ? data.presets : null} />
        <div class="foot">
          {#if step > 1}<a class="btn btn-ghost" href="?step={step - 1}">Back</a>{/if}
          <button class="btn btn-primary btn-lg" disabled={busy}>{step === 4 ? 'Send for checking' : 'Continue'}</button>
        </div>
      </form>
    {/key}
  {:else}
    <div class="card review enter">
      <div class="wait"><Clock size={20} strokeWidth={1.5} /><span>Usually checked within one working day, Sunday to Thursday</span></div>
      <dl>
        <div><dt>Shelf</dt><dd>{data.o.shelves.find(s => s.key === p.topic)?.name}</dd></div>
        <div><dt>Headline</dt><dd>{p.headline}</dd></div>
        <div><dt>Price</dt><dd>EGP {p.price} for 30 minutes</dd></div>
        <div><dt>Evidence</dt><dd>{p.evidence.map(e => e.label).join(', ')}</dd></div>
      </dl>
      <form method="POST" action="?/approve" use:enhance={go} class="demo">
        <p class="small faint">Demo: act as the support agent who checks the evidence.</p>
        <button class="btn" disabled={busy}>Approve the listing</button>
      </form>
    </div>
  {/if}
</div>

<style>
  .wrap { max-width: 760px; }
  h1 { font-size: clamp(32px, 4vw, 44px); }
  .sub { margin: 8px 0 32px; }
  .steps { list-style: none; margin: 0 0 32px; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .steps li { padding-top: 12px; border-top: 2px solid var(--line-2); font-size: 14px; color: var(--text-3); }
  .steps li, .steps a { display: flex; align-items: center; gap: 8px; }
  .steps a { color: inherit; text-decoration: none; }
  .steps a:hover { color: var(--text); }
  .steps .done, .steps .now { border-color: var(--accent); color: var(--text); }
  .dot { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; border: 1px solid currentColor; font-size: 12px; }
  .done .dot { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  .form, .review { padding: 32px; }
  .foot { display: flex; justify-content: flex-end; gap: 12px; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--line); }
  .wait { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: var(--r); background: var(--accent-soft); color: var(--accent); font-size: 15px; }
  dl { margin: 24px 0 0; display: grid; }
  dl div { display: grid; grid-template-columns: 120px 1fr; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 15px; }
  dt { color: var(--text-3); }
  dd { margin: 0; }
  .demo { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 24px; padding-top: 20px; border-top: 1px dashed var(--line-2); }
  @media (max-width: 640px) { .steps { grid-template-columns: 1fr 1fr; } .form, .review { padding: 22px; } }
</style>
