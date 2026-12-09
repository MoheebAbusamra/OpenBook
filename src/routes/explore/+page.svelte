<script>
  import { goto } from '$app/navigation';
  import { Search, SlidersHorizontal, X } from '@lucide/svelte';
  import BookCard from '$lib/components/BookCard.svelte';
  let { data } = $props();

  let more = $state(false);
  const extraCount = $derived(['language', 'gender', 'max', 'when'].filter(k => data.q[k]).length);

  function apply(patch) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...data.q, ...patch })) if (v) params.set(k, v);
    goto(`/explore${params.size ? `?${params}` : ''}`, { keepFocus: true, noScroll: true, replaceState: true });
  }
  let timer;
  const typed = e => { clearTimeout(timer); const v = e.currentTarget.value; timer = setTimeout(() => apply({ q: v }), 250); };
  const clearAll = () => goto('/explore', { noScroll: true });
</script>

<svelte:head><title>Explore · Open Book</title></svelte:head>

<div class="page enter">
  <header class="top">
    <h1>Who can help</h1>
    <p class="lead">Every provider showed evidence of their experience before their listing went live.</p>
  </header>

  <div class="bar">
    <label class="search">
      <Search size={18} strokeWidth={1.5} aria-hidden="true" />
      <span class="sr-only">Search by skill or name</span>
      <input value={data.q.q} oninput={typed} placeholder="Search by skill or name" autocomplete="off" />
    </label>
    <button class="btn" class:on={more || extraCount} onclick={() => (more = !more)} aria-expanded={more}>
      <SlidersHorizontal size={18} strokeWidth={1.5} aria-hidden="true" />Filters{#if extraCount}<span class="badge">{extraCount}</span>{/if}
    </button>
    <label class="sort">
      <span class="sr-only">Sort</span>
      <select class="select" value={data.q.sort || 'best'} onchange={e => apply({ sort: e.currentTarget.value === 'best' ? '' : e.currentTarget.value })}>
        <option value="best">Best match</option>
        <option value="rating">Highest rated</option>
        <option value="soonest">Free soonest</option>
        <option value="price">Lowest price</option>
      </select>
    </label>
  </div>

  <div class="topics scroll-x" role="group" aria-label="Shelf">
    <button class="chip" aria-pressed={!data.q.topic} onclick={() => apply({ topic: '' })}>All shelves</button>
    {#each data.shelves as s}
      <button class="chip" aria-pressed={data.q.topic === s.key} onclick={() => apply({ topic: data.q.topic === s.key ? '' : s.key })}>{s.name}</button>
    {/each}
  </div>

  {#if more}
    <div class="filters">
      <label class="field"><span>Language</span>
        <select class="select" value={data.q.language} onchange={e => apply({ language: e.currentTarget.value })}>
          <option value="">Any</option><option>Arabic</option><option>English</option><option>French</option><option>German</option>
        </select>
      </label>
      <label class="field"><span>When</span>
        <select class="select" value={data.q.when} onchange={e => apply({ when: e.currentTarget.value })}>
          <option value="">Any time</option><option value="evenings">Evenings after 8</option><option value="weekends">Friday or Saturday</option>
        </select>
      </label>
      <label class="field"><span>Provider</span>
        <select class="select" value={data.q.gender} onchange={e => apply({ gender: e.currentTarget.value })}>
          <option value="">Anyone</option><option value="woman">Women only</option><option value="man">Men only</option>
        </select>
      </label>
      <label class="field"><span>Most I want to pay</span>
        <select class="select" value={data.q.max} onchange={e => apply({ max: e.currentTarget.value })}>
          <option value="">No limit</option><option value="250">EGP 250</option><option value="350">EGP 350</option><option value="500">EGP 500</option>
        </select>
      </label>
    </div>
  {/if}

  <div class="count">
    <span class="muted">{data.results.length} {data.results.length === 1 ? 'person' : 'people'}</span>
    {#if data.q.q || data.q.topic || extraCount}<button class="btn btn-ghost btn-sm" onclick={clearAll}><X size={16} strokeWidth={1.5} aria-hidden="true" />Clear</button>{/if}
  </div>

  {#if data.results.length}
    <div class="grid">
      {#each data.results as p, i (p.id)}<div class="cell" style="--i:{i}"><BookCard {p} /></div>{/each}
    </div>
  {:else}
    <div class="empty">
      <h3>Nobody on this shelf matches yet</h3>
      <p class="muted">Try fewer filters or another word for the skill.</p>
      <button class="btn" onclick={clearAll}>Show everyone</button>
    </div>
  {/if}
</div>

<style>
  .top { padding: 64px 0 40px; display: grid; gap: 16px; }
  .bar { display: flex; gap: 12px; align-items: center; }
  .search { flex: 1; display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 16px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line-2); color: var(--text-3); transition: border-color var(--fast) var(--ease); }
  .search:focus-within { border-color: var(--accent); }
  .search input { flex: 1; min-width: 0; background: none; border: 0; outline: none; font-size: 16px; color: var(--text); }
  .search input::placeholder { color: var(--text-3); }
  .bar .btn { height: 48px; }
  .bar .btn.on { border-color: var(--text-3); }
  .badge { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; background: var(--accent); color: var(--accent-ink); font-size: 12px; display: grid; place-items: center; }
  .sort .select { height: 48px; min-width: 170px; background-color: var(--card); }
  .topics { display: flex; gap: 8px; margin-top: 16px; overflow-x: auto; padding: 4px 2px 8px; }
  .topics .chip { flex: none; }
  .filters { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 12px; padding: 20px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); animation: enter var(--mid) var(--ease) both; }
  .count { display: flex; align-items: center; gap: 12px; min-height: 36px; margin: 24px 0 20px; font-size: 15px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(268px, 100%), 1fr)); gap: 40px 24px; }
  .cell { min-width: 0; display: grid; animation: rise 560ms var(--ease) backwards; animation-delay: calc(min(var(--i), 12) * 45ms); }
  @keyframes rise { from { opacity: 0; translate: 0 18px; } }
  .empty { display: grid; gap: 12px; justify-items: start; padding: 48px; border-radius: var(--r-panel); border: 1px dashed var(--line-2); }
  @media (max-width: 720px) {
    .top { padding-top: 40px; }
    .bar { flex-wrap: wrap; }
    .search { flex-basis: 100%; }
    .bar .btn, .sort { flex: 1; }
    .sort .select { min-width: 0; }
    .filters { grid-template-columns: 1fr 1fr; }
  }
</style>
