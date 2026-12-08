<script>
  import { enhance } from '$app/forms';
  import { Plus, Trash2, Info, Check } from '@lucide/svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import { DAYS, dateLong, time, dayKey } from '$lib/format.js';
  let { data, form } = $props();

  const ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first, as the Egyptian week runs
  const TIMES = Array.from({ length: 34 }, (_, i) => { const m = 7 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${m % 60 ? '30' : '00'}`; });
  // svelte-ignore state_referenced_locally
  let hours = $state(structuredClone(data.o.provider.weeklyHours));
  let busy = $state(false);
  const blocks = d => hours.map((h, i) => ({ ...h, i })).filter(h => h.day === d);
  const add = d => { const prev = blocks(d).at(-1); hours.push(prev ? { day: d, from: prev.to, to: TIMES[Math.min(TIMES.indexOf(prev.to) + 4, TIMES.length - 1)] } : { day: d, from: '18:00', to: '20:00' }); };
  const remove = i => hours.splice(i, 1);
  const total = $derived(hours.reduce((s, h) => s + Math.max(0, TIMES.indexOf(h.to) - TIMES.indexOf(h.from)), 0));

  const upcoming = $derived(data.o.bookings.filter(b => ['accepted', 'held'].includes(b.status) && !b.started));
  const byDay = $derived(Object.entries(Object.groupBy ? Object.groupBy(upcoming, b => dayKey(b.startsAt)) : upcoming.reduce((m, b) => ((m[dayKey(b.startsAt)] ||= []).push(b), m), {})));
</script>

<svelte:head><title>Schedule · Studio</title></svelte:head>

<h1>Schedule</h1>
<p class="muted sub">Set the hours you are free each week. Buyers can only pick 30 minute slots inside them, at least 3 hours ahead.</p>

<div class="cols">
  <form method="POST" class="week" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
    <input type="hidden" name="hours" value={JSON.stringify(hours)} />
    {#each ORDER as d}
      <div class="day" class:off={!blocks(d).length}>
        <span class="name">{DAYS[d]}</span>
        <div class="blocks">
          {#each blocks(d) as h (h.i)}
            <div class="block">
              <label><span class="sr-only">{DAYS[d]} from</span><select class="select" bind:value={hours[h.i].from}>{#each TIMES as t}<option>{t}</option>{/each}</select></label>
              <span class="faint">to</span>
              <label><span class="sr-only">{DAYS[d]} until</span><select class="select" bind:value={hours[h.i].to}>{#each TIMES as t}<option>{t}</option>{/each}</select></label>
              <button type="button" class="icon" onclick={() => remove(h.i)} aria-label="Remove this block"><Trash2 size={16} strokeWidth={1.5} /></button>
            </div>
          {:else}
            <span class="faint small">Not available</span>
          {/each}
        </div>
        <button type="button" class="icon" onclick={() => add(d)} aria-label="Add hours on {DAYS[d]}"><Plus size={18} strokeWidth={1.5} /></button>
      </div>
    {/each}
    <div class="foot">
      <span class="muted small">{total} slots a week</span>
      {#if form?.message}<span class="error"><Info size={14} strokeWidth={1.5} /> {form.message}</span>{/if}
      {#if form?.saved && !busy}<span class="saved"><Check size={14} strokeWidth={2} /> Saved</span>{/if}
      <button class="btn btn-primary" disabled={busy}>Save hours</button>
    </div>
  </form>

  <aside class="agenda">
    <h2 class="h">Booked</h2>
    {#if byDay.length}
      {#each byDay as [key, list]}
        <div class="aday">
          <span class="label">{dateLong(list[0].startsAt)}</span>
          {#each list as b}
            <a href="/studio/requests/{b.id}" class="slot"><span class="t">{time(b.startsAt)}</span><Avatar name={b.buyer.name} size={28} /><span>{b.buyer.name}</span></a>
          {/each}
        </div>
      {/each}
    {:else}
      <p class="muted small">No sessions booked yet.</p>
    {/if}
  </aside>
</div>

<style>
  h1 { font-size: clamp(32px, 4vw, 44px); }
  .sub { margin: 8px 0 32px; max-width: 60ch; }
  .cols { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 32px; align-items: start; }
  .week { border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line); }
  .day { display: grid; grid-template-columns: 120px 1fr 40px; gap: 16px; align-items: start; padding: 16px 20px; border-bottom: 1px solid var(--line); }
  .name { padding-top: 10px; font-weight: 500; }
  .off .name { color: var(--text-3); }
  .blocks { display: grid; gap: 8px; }
  .blocks > .small { padding-top: 12px; }
  .block { display: flex; align-items: center; gap: 10px; }
  .block .select { min-height: 40px; width: 110px; }
  .icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: var(--r); background: none; border: 1px solid transparent; color: var(--text-2); cursor: pointer; transition: transform var(--fast) var(--ease), background-color var(--fast) var(--ease), color var(--fast) var(--ease); }
  .icon:hover { transform: scale(1.08); background: var(--raised); color: var(--text); }
  .foot { display: flex; align-items: center; justify-content: flex-end; gap: 16px; padding: 16px 20px; }
  .foot > .small { margin-right: auto; }
  .error, .saved { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
  .saved { color: var(--accent); }
  .agenda { display: grid; gap: 20px; padding: 24px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line); }
  .h { font-size: 20px; }
  .aday { display: grid; gap: 8px; }
  .slot { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: var(--r); background: var(--raised); text-decoration: none; color: var(--text); font-size: 15px; transition: transform var(--fast) var(--ease); }
  .slot:hover { transform: scale(1.02); }
  .t { color: var(--accent); min-width: 48px; }
  @media (max-width: 1100px) { .cols { grid-template-columns: 1fr; } }
  @media (max-width: 600px) { .day { grid-template-columns: 1fr 40px; } .name { grid-column: 1 / -1; padding: 0; } .block .select { width: 96px; } }
</style>
