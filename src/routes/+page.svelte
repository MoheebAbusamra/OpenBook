<script>
  import { Search } from '@lucide/svelte';
  import Shelf from '$lib/components/Shelf.svelte';
  import { SHELF_COLORS, egp } from '$lib/format.js';
  let { data } = $props();

  const steps = [
    ['Find a person', 'Browse four shelves of people who have done the thing you are stuck on.'],
    ['Send your question', 'Pick a free half hour and write what you need. Nothing is charged yet.'],
    ['Pay once they accept', 'Your money is held by the payment gateway, not by the provider.'],
    ['Meet for thirty minutes', 'A video call. If they do not show up, you get every pound back.'],
  ];
</script>

<svelte:head><title>Open Book · Borrow thirty minutes of experience</title></svelte:head>

<section class="hero page enter">
  <div class="copy">
    <h1>Borrow thirty minutes from someone who has done it.</h1>
    <p class="lead">Short video sessions with people across Egypt. Your payment waits until the session happens.</p>
    <form action="/explore" class="search" role="search">
      <Search size={20} strokeWidth={1.5} aria-hidden="true" />
      <label class="sr-only" for="hero-q">What do you need help with</label>
      <input id="hero-q" name="q" placeholder="CV review, Excel, pricing, interview English" autocomplete="off" />
      <button class="btn btn-primary">Search</button>
    </form>
  </div>
  <Shelf people={data.people} />
</section>

<section class="page block">
  <div class="head">
    <h2>How a session works</h2>
    <a href="/how-it-works" class="btn">See every step</a>
  </div>
  <ol class="steps">
    {#each steps as [title, text], i}
      <li>
        <span class="n">{i + 1}</span>
        <h3>{title}</h3>
        <p class="muted">{text}</p>
      </li>
    {/each}
  </ol>
</section>

<section class="page block">
  <div class="head">
    <h2>Four shelves</h2>
    <a href="/explore" class="btn">Browse everyone</a>
  </div>
  <div class="shelves">
    {#each data.shelves as s}
      <a href="/explore?topic={s.key}" class="cloth" style="--c:{SHELF_COLORS[s.key]}">
        <span class="count">{s.count} people</span>
        <h3>{s.name}</h3>
        <p>{s.blurb}</p>
        <span class="price">Around {egp(s.expected)}</span>
      </a>
    {/each}
  </div>
</section>

<section class="page block doors">
  <a href="/explore" class="door">
    <span class="label">Start here</span>
    <h2>I have a question</h2>
    <p class="muted">Search by skill, language and time. Read what others said after their session.</p>
    <span class="btn btn-primary">Find someone</span>
  </a>
  <a href="/sessions" class="door">
    <span class="label">Already booked</span>
    <h2>My sessions</h2>
    <p class="muted">Pay for accepted requests, join your call, and leave a review afterwards.</p>
    <span class="btn">Open my sessions</span>
  </a>
</section>

<style>
  .hero { padding: 72px 0 0; display: grid; gap: 40px; }
  .copy { display: grid; gap: 24px; max-width: 760px; }
  .search { display: flex; align-items: center; gap: 12px; padding: 6px 6px 6px 18px; max-width: 620px; border-radius: 14px; background: var(--card); border: 1px solid var(--line-2); color: var(--text-3); transition: border-color var(--fast) var(--ease); }
  .search:focus-within { border-color: var(--accent); }
  .search input { flex: 1; min-width: 0; height: 48px; background: none; border: 0; outline: none; font-size: 17px; color: var(--text); }
  .search input::placeholder { color: var(--text-3); }

  .block { margin-top: 128px; }
  .head { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin-bottom: 40px; }

  .steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; counter-reset: s; }
  .steps li { display: grid; gap: 12px; align-content: start; padding: 28px 24px 32px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  .n { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--accent); color: var(--accent); font-size: 15px; margin-bottom: 12px; }
  .steps h3 { font-size: 19px; }
  .steps p { font-size: 15px; }

  .shelves { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .cloth {
    position: relative; display: grid; gap: 10px; align-content: start; min-height: 280px; padding: 28px 24px; border-radius: var(--r-card); text-decoration: none; color: #f4eddf; overflow: hidden;
    background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 5px), var(--c);
    transition: transform var(--mid) var(--ease);
  }
  .cloth::before { content: ''; position: absolute; left: 14px; top: 0; bottom: 0; width: 1px; background: rgba(239, 217, 168, 0.35); }
  .cloth:hover { transform: scale(1.03); }
  .count { font-size: 14px; color: rgba(244, 237, 223, 0.7); }
  .cloth h3 { font-size: 24px; color: #efd9a8; margin-top: 32px; }
  .cloth p { font-size: 15px; color: rgba(244, 237, 223, 0.78); }
  .price { margin-top: auto; padding-top: 24px; font-size: 14px; color: rgba(244, 237, 223, 0.7); }

  .doors { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .door { display: grid; gap: 16px; justify-items: start; padding: 48px 40px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); text-decoration: none; color: var(--text); transition: border-color var(--mid) var(--ease); }
  .door:hover { border-color: var(--line-2); }
  .door:hover .btn { transform: scale(1.03); }
  .door:hover :global(.btn-label) { transform: translateY(calc(-1 * var(--roll))); }
  .door p { max-width: 36ch; }
  .door .btn { margin-top: 16px; }

  @media (max-width: 960px) { .steps, .shelves { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 640px) {
    .hero { padding-top: 40px; }
    .steps, .shelves, .doors { grid-template-columns: 1fr; }
    .block { margin-top: 96px; }
    .head { flex-direction: column; align-items: start; }
    .search { flex-wrap: wrap; padding: 6px 12px; }
    .search .btn { width: 100%; margin-bottom: 6px; }
    .door { padding: 32px 24px; }
  }
</style>
