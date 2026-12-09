<!-- The home page moment: people on a shelf, like the Human Library the plan adapts.
     Each spine is one provider. Hover or focus a spine and it rises, and the index card beside the shelf shows who it is. -->
<script>
  import { SHELF_COLORS, egp, when } from '$lib/format.js';
  import Stars from './Stars.svelte';

  let { people } = $props();
  let current = $state(0);
  const heights = [292, 268, 300, 252, 284, 276, 300, 260, 288, 270, 296, 258];
  const widths = [58, 52, 64, 50, 60, 54, 62, 52, 58, 56, 60, 50];
  const p = $derived(people[current]);
</script>

<div class="scene">
  <div class="light" aria-hidden="true"></div>
  <nav class="shelf" aria-label="People on the shelf">
    {#each people as person, i}
      <a
        href="/p/{person.id}"
        class="spine"
        class:on={i === current}
        style="--i:{i}; --c:{SHELF_COLORS[person.topic]}; --h:{heights[i % heights.length]}px; --w:{widths[i % widths.length]}px"
        onmouseenter={() => (current = i)}
        onfocus={() => (current = i)}
        aria-label="{person.name}, {person.headline}"
      >
        <span class="band top"></span>
        <span class="title">{person.skills[0]}</span>
        <span class="band bottom"></span>
        <span class="mono">{person.name.split(' ').map(s => s[0]).join('')}</span>
      </a>
    {/each}
  </nav>
  <div class="plank" aria-hidden="true"></div>

  {#if p}
    <div class="index-card" aria-live="polite">
      <div class="hole" aria-hidden="true"></div>
      <span class="shelf-name">{p.skills.slice(0, 2).join(' and ')}</span>
      <h3>{p.name}</h3>
      <p class="line">{p.headline}</p>
      <div class="facts">
        <Stars rating={p.rating} count={p.reviewCount} />
        <span>{p.languages.join(', ')}</span>
      </div>
      <div class="ruled">
        <span>30 minutes</span><strong>{egp(p.price)}</strong>
      </div>
      {#if p.nextSlot}<p class="next">Next free {when(p.nextSlot)}</p>{/if}
      <a class="btn btn-light btn-block" href="/p/{p.id}">See {p.name.split(' ')[0]}</a>
    </div>
  {/if}
</div>

<style>
  .scene { position: relative; display: grid; grid-template-columns: 1fr 260px; grid-template-rows: auto 18px; column-gap: 32px; align-items: end; padding-top: 4px; }
  .light { position: absolute; left: 10%; right: 30%; top: -40px; height: 380px; pointer-events: none;
    background: radial-gradient(ellipse 50% 60% at 50% 30%, rgba(242, 198, 109, 0.16), transparent 70%); }
  .shelf { position: relative; display: flex; align-items: flex-end; gap: 4px; padding: 36px 12px 0; overflow-x: auto; scrollbar-width: none; }
  .shelf::-webkit-scrollbar { display: none; }
  .spine {
    position: relative; flex: none; width: var(--w); height: var(--h); border-radius: 4px 4px 2px 2px; text-decoration: none;
    display: flex; flex-direction: column; align-items: center; padding: 14px 0 12px;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.28), rgba(255, 255, 255, 0.06) 18%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.22)),
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 4px),
      var(--c);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
    transition: transform var(--mid) var(--ease), filter var(--mid) var(--ease);
    filter: brightness(0.82) saturate(0.9);
    animation: place 640ms var(--ease) backwards; animation-delay: calc(120ms + var(--i) * 55ms);
  }
  @keyframes place { from { opacity: 0; translate: 0 -28px; } 55% { opacity: 1; } }
  .spine.on, .spine:focus-visible { transform: translateY(-20px); filter: none; }
  .band { width: 70%; height: 6px; border-top: 1px solid rgba(242, 198, 109, 0.7); border-bottom: 1px solid rgba(242, 198, 109, 0.7); flex: none; }
  .band.bottom { margin-top: auto; }
  .title { writing-mode: vertical-rl; transform: rotate(180deg); margin: 16px 0; font-size: 14px; color: #efd9a8; letter-spacing: 0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-height: calc(var(--h) - 110px); }
  .mono { margin-top: 12px; font-size: 12px; color: #efd9a8; opacity: 0.85; }
  .plank { grid-column: 1; height: 18px; border-radius: 3px; background: linear-gradient(#4a3826, #2c2118); box-shadow: 0 1px 0 rgba(255, 230, 190, 0.12) inset; }

  .index-card {
    grid-row: 1 / span 2; grid-column: 2; position: relative; align-self: center; padding: 28px 24px 24px; border-radius: 6px;
    background: var(--paper); color: var(--paper-ink);
    background-image: repeating-linear-gradient(180deg, transparent 0 31px, rgba(162, 65, 44, 0.14) 31px 32px);
    background-position: 0 62px; box-shadow: 0 24px 48px -24px rgba(0, 0, 0, 0.8);
    display: grid; gap: 8px; transform: rotate(1.2deg);
  }
  .hole { position: absolute; top: 12px; left: 50%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--bg); }
  .shelf-name { font-size: 13px; color: var(--stamp); margin-top: 8px; }
  .index-card h3 { font-size: 26px; color: var(--paper-ink); }
  .line { font-size: 15px; color: var(--paper-ink-2); line-height: 1.45; }
  .facts { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 14px; color: var(--paper-ink-2); }
  .facts :global(.stars) { color: #9a6a12; }
  .facts :global(.faint) { color: var(--paper-ink-2); }
  .ruled { display: flex; justify-content: space-between; align-items: baseline; padding: 8px 0; margin-top: 4px; border-top: 1px dashed rgba(42, 34, 25, 0.25); font-size: 15px; color: var(--paper-ink-2); }
  .ruled strong { font-size: 22px; font-weight: 500; color: var(--paper-ink); }
  .next { font-size: 14px; color: var(--paper-ink-2); margin-bottom: 8px; }
  .index-card .btn-light { background: var(--paper-ink); color: var(--paper); }
  .index-card .btn-light:hover { background: #000; }

  @media (max-width: 900px) {
    .scene { grid-template-columns: 1fr; grid-template-rows: auto 18px auto; }
    .index-card { grid-row: 3; grid-column: 1; margin-top: 32px; transform: none; }
  }
</style>
