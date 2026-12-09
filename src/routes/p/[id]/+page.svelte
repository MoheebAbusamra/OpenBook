<script>
  import { BadgeCheck, Clock, Languages, MapPin, Video } from '@lucide/svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import Stars from '$lib/components/Stars.svelte';
  import { SHELF_COLORS, SHELF_NAMES, egp, dateShort, time, first } from '$lib/format.js';
  let { data } = $props();
  const p = $derived(data.p);
  const bookHref = $derived(`/p/${p.id}/book${data.ownLink ? '?ref=own' : ''}`);
  const nextThree = $derived(p.slots.slice(0, 3));
</script>

<svelte:head><title>{p.name} · Open Book</title></svelte:head>

<div class="band" style="--c:{SHELF_COLORS[p.topic]}" aria-hidden="true"></div>
<div class="page layout enter">
  <article class="main">
    <a class="link back" href="/explore?topic={p.topic}">{SHELF_NAMES[p.topic]} shelf</a>
    <header class="who">
      <Avatar name={p.name} topic={p.topic} size={88} />
      <div>
        <h1>{p.name}</h1>
        <p class="lead">{p.headline}</p>
      </div>
    </header>

    <ul class="facts">
      <li><Stars rating={p.rating} count={p.reviewCount} /></li>
      <li><MapPin size={16} strokeWidth={1.5} aria-hidden="true" />{p.city}</li>
      <li><Languages size={16} strokeWidth={1.5} aria-hidden="true" />{p.languages.join(', ')}</li>
      <li><Video size={16} strokeWidth={1.5} aria-hidden="true" />{p.meetingTool}</li>
      <li><Clock size={16} strokeWidth={1.5} aria-hidden="true" />Answers within {p.responseHours} hours</li>
    </ul>

    <section>
      <h2 class="h">About</h2>
      <p class="about">{p.about}</p>
      <div class="skills">{#each p.skills as s}<span class="tag">{s}</span>{/each}</div>
    </section>

    <section>
      <h2 class="h">Evidence we checked</h2>
      <ul class="evidence">
        {#each p.evidence as e}
          <li><BadgeCheck size={20} strokeWidth={1.5} aria-hidden="true" />{e.label}</li>
        {/each}
      </ul>
    </section>

    <section>
      <h2 class="h">What people said</h2>
      {#if p.reviews.length}
        <div class="reviews">
          {#each p.reviews as r}
            <figure class="review">
              <Stars rating={r.rating} />
              <blockquote>{r.text}</blockquote>
              <figcaption class="faint small">{r.author}, {new Date(r.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</figcaption>
            </figure>
          {/each}
        </div>
      {:else}
        <p class="muted">No reviews yet. Reviews come only from people who had a session.</p>
      {/if}
    </section>
  </article>

  <aside class="side">
    <div class="booking">
      <div class="price">
        <strong>{egp(p.price)}</strong>
        <span class="muted">for 30 minutes</span>
      </div>
      <p class="small faint">Plus a 7.5% service fee, so you pay {egp(data.quote.buyerPays)}. Nothing is charged until {first(p.name)} accepts.</p>
      <hr class="hairline" />
      <span class="label">Next free times</span>
      {#if nextThree.length}
        <ul class="slots">
          {#each nextThree as s}<li><span>{dateShort(s)}</span><span>{time(s)}</span></li>{/each}
        </ul>
        {#if data.user?.role === 'provider'}
          <span class="btn btn-primary btn-lg btn-block" aria-disabled="true">Buyers book from here</span>
        {:else}
          <a class="btn btn-primary btn-lg btn-block" href={bookHref}>Book a session</a>
        {/if}
      {:else}
        <p class="muted">Fully booked for the next two weeks.</p>
      {/if}
      <p class="small faint guarantee">If {first(p.name)} does not show up, you get a full refund.</p>
    </div>
  </aside>
</div>

<style>
  .band { height: 140px; background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.02) 0 2px, transparent 2px 5px), var(--c); opacity: 0.55; mask-image: linear-gradient(#000, transparent); }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 64px; margin-top: -88px; }
  .main { display: grid; gap: 48px; align-content: start; }
  .back { font-size: 14px; }
  .who { display: flex; gap: 24px; align-items: center; margin-top: -24px; }
  .who h1 { font-size: clamp(36px, 4.6vw, 52px); }
  .who .lead { margin-top: 8px; }
  .facts { list-style: none; margin: -16px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 10px 24px; font-size: 15px; color: var(--text-2); }
  .facts li { display: inline-flex; align-items: center; gap: 6px; }
  .h { font-size: 22px; margin-bottom: 16px; }
  .about { font-size: 17px; color: var(--text-2); max-width: 62ch; line-height: 1.65; }
  .skills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
  .evidence { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .evidence li { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line); }
  .evidence :global(svg) { color: var(--accent); flex: none; }
  .reviews { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .review { margin: 0; display: grid; gap: 12px; align-content: start; padding: 24px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  blockquote { margin: 0; font-size: 16px; line-height: 1.55; }

  .side { position: relative; }
  .booking { position: sticky; top: 88px; display: grid; gap: 12px; padding: 28px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line-2); }
  .price { display: flex; align-items: baseline; gap: 10px; }
  .price strong { font-size: 34px; font-weight: 500; letter-spacing: -0.02em; }
  .booking .hairline { margin: 8px 0; }
  .slots { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 6px; }
  .slots li { display: flex; justify-content: space-between; padding: 10px 14px; border-radius: var(--r-sm); background: var(--raised); font-size: 15px; }
  .guarantee { text-align: center; }
  @media (max-width: 960px) {
    .layout { grid-template-columns: 1fr; gap: 40px; }
    .reviews { grid-template-columns: 1fr; }
    .booking { position: static; }
  }
  @media (max-width: 560px) { .who { flex-direction: column; align-items: start; } }
</style>
