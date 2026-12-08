<script>
  import { Star } from '@lucide/svelte';
  let { rating, count = null } = $props();
</script>

{#if rating}
  <span class="stars" aria-label="{rating} out of 5 from {count} reviews"><Star size={15} strokeWidth={1.5} fill="currentColor" aria-hidden="true" /> {rating.toFixed(1)}{#if count !== null}<span class="faint">&nbsp;({count})</span>{/if}</span>
{:else}
  <span class="stars faint">New</span>
{/if}

<style>
  .stars { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; color: var(--lamp); }
</style>
