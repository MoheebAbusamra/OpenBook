<script>
  import { enhance } from '$app/forms';
  import { Check, Eye, EyeOff } from '@lucide/svelte';
  import ListingFields from '$lib/components/ListingFields.svelte';
  let { data, form } = $props();
  const p = $derived(data.o.provider);
  let busy = $state(false);
  const go = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; };
  const unchecked = $derived(p.evidence.filter(e => !e.checked).length);
</script>

<svelte:head><title>Listing · Studio</title></svelte:head>

<header class="top">
  <div>
    <h1>Listing</h1>
    <p class="muted">What buyers see on your page and in search.</p>
  </div>
  <form method="POST" action="?/visible" use:enhance={go} class="vis">
    <input type="hidden" name="visible" value={p.status === 'live' ? '0' : '1'} />
    <span class="state">{#if p.status === 'live'}<Eye size={16} strokeWidth={1.5} /> Visible in search{:else}<EyeOff size={16} strokeWidth={1.5} /> Hidden from search{/if}</span>
    <button class="btn btn-sm" disabled={busy}>{p.status === 'live' ? 'Hide' : 'Show again'}</button>
  </form>
</header>

{#if unchecked}<div class="notice">{unchecked} new {unchecked === 1 ? 'piece' : 'pieces'} of evidence will be checked by the support desk. Your page stays live meanwhile.</div>{/if}

<form method="POST" action="?/save" use:enhance={go} class="card form">
  <ListingFields {p} shelves={data.o.shelves} errors={form?.errors} starter={data.o.starter.active} />
  <div class="foot">
    {#if form?.saved && !busy}<span class="saved"><Check size={14} strokeWidth={2} /> Saved</span>{/if}
    <a class="btn btn-ghost" href="/p/{p.id}" target="_blank" rel="noopener">Preview page</a>
    <button class="btn btn-primary" disabled={busy}>Save changes</button>
  </div>
</form>

<style>
  .top { display: flex; justify-content: space-between; align-items: end; gap: 16px; flex-wrap: wrap; margin-bottom: 32px; }
  h1 { font-size: clamp(32px, 4vw, 44px); margin-bottom: 8px; }
  .vis { display: flex; align-items: center; gap: 12px; }
  .state { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; color: var(--text-2); }
  .notice { margin-bottom: 24px; }
  .form { padding: 32px; max-width: 760px; }
  .foot { display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--line); }
  .saved { display: inline-flex; align-items: center; gap: 6px; margin-right: auto; font-size: 14px; color: var(--accent); }
  @media (max-width: 600px) { .form { padding: 22px; } }
</style>
