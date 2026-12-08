<!-- A provider as a clothbound book with a library pocket. Hover opens the cover a little and shows the pages behind it. -->
<script>
  import { BadgeCheck, Star } from '@lucide/svelte';
  import { SHELF_COLORS, SHELF_NAMES, egp, dateShort, time, initials } from '$lib/format.js';
  let { p } = $props();
  const checked = $derived(p.evidence?.some(e => e.checked));
</script>

<a class="book" href="/p/{p.id}" style="--c:{SHELF_COLORS[p.topic]}">
  <div class="volume">
    <div class="pages" aria-hidden="true"></div>
    <div class="cover">
      <span class="hinge" aria-hidden="true"></span>
      <div class="top">
        <span class="shelf">{SHELF_NAMES[p.topic]}</span>
        {#if checked}<span class="checked" title="Evidence checked by Open Book"><BadgeCheck size={16} strokeWidth={1.5} aria-hidden="true" />Checked</span>{/if}
      </div>
      <h3>{p.headline}</h3>
      <div class="author">
        <span class="plate" aria-hidden="true">{initials(p.name)}</span>
        <span><strong>{p.name}</strong><small>{p.city}</small></span>
      </div>
    </div>
  </div>
  <div class="pocket">
    <div class="row">
      <span class="price">{egp(p.price)}</span>
      {#if p.rating}
        <span class="rating"><Star size={14} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />{p.rating.toFixed(1)} <span>({p.reviewCount})</span></span>
      {:else}
        <span class="rating new">New</span>
      {/if}
    </div>
    <div class="row meta">
      <span>{p.languages.join(', ')}</span>
      <span>{p.nextSlot ? `${dateShort(p.nextSlot)}, ${time(p.nextSlot)}` : 'Fully booked'}</span>
    </div>
  </div>
</a>

<style>
  .book { min-width: 0; display: grid; text-decoration: none; color: var(--text); perspective: 1400px; transition: transform var(--mid) var(--ease); }
  .book:hover { transform: translateY(-4px); }
  .volume { position: relative; aspect-ratio: 5 / 4.4; }
  .pages {
    position: absolute; inset: 6px 4px 6px 10px; border-radius: 4px 12px 12px 4px; background: var(--paper);
    background-image: repeating-linear-gradient(90deg, transparent 0 3px, rgba(42, 34, 25, 0.08) 3px 4px);
    box-shadow: inset 8px 0 16px -10px rgba(0, 0, 0, 0.5);
  }
  .cover {
    position: absolute; inset: 0; display: flex; flex-direction: column; gap: 14px; padding: 22px 22px 20px 34px; border-radius: 6px 14px 14px 6px; color: #f4eddf;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.32) 0 18px, rgba(255, 255, 255, 0.07) 19px, transparent 26px),
      repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.022) 0 2px, transparent 2px 5px),
      var(--c);
    box-shadow: 0 18px 32px -20px rgba(0, 0, 0, 0.9), inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    transform-origin: left center; transition: transform 380ms var(--ease);
  }
  .book:hover .cover, .book:focus-visible .cover { transform: rotateY(-16deg); }
  .hinge { position: absolute; left: 18px; top: 0; bottom: 0; width: 1px; background: rgba(239, 217, 168, 0.4); }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; color: rgba(244, 237, 223, 0.72); }
  .checked { display: inline-flex; align-items: center; gap: 4px; color: #efd9a8; }
  h3 { font-size: 21px; line-height: 1.22; color: #efd9a8; font-weight: 500; letter-spacing: -0.01em; text-wrap: balance; }
  .author { margin-top: auto; display: flex; align-items: center; gap: 12px; }
  .author strong { display: block; font-weight: 500; font-size: 15px; }
  .author small { display: block; font-size: 13px; color: rgba(244, 237, 223, 0.68); }
  .plate { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; border: 1px solid rgba(239, 217, 168, 0.55); color: #efd9a8; }

  .pocket {
    position: relative; margin: -10px 10px 0; padding: 20px 18px 14px; border-radius: 0 0 12px 12px; background: var(--paper); color: var(--paper-ink);
    box-shadow: 0 10px 24px -18px rgba(0, 0, 0, 0.9); display: grid; gap: 6px; z-index: 1;
  }
  .pocket::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 8px; background: linear-gradient(rgba(0, 0, 0, 0.12), transparent); }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .price { font-size: 20px; font-weight: 500; }
  .rating { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; color: #8b5d0e; }
  .rating span { color: var(--paper-ink-2); }
  .rating.new { color: var(--paper-ink-2); }
  .meta { font-size: 13px; color: var(--paper-ink-2); }
  .meta span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .meta span:last-child { flex: none; white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) { .book:hover .cover { transform: none; } }
</style>
