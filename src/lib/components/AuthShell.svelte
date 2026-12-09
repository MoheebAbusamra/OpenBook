<!-- Shared frame for log in and sign up: the form on one side, the lamplit shelf on the other -->
<script>
  import ShelfArt from './ShelfArt.svelte';
  let { children, quote = 'Thirty minutes with someone who has done it.', sub = 'People across Egypt, on four shelves: career, creative work, small business and language.' } = $props();
</script>

<div class="auth">
  <section class="form-side">{@render children()}</section>
  <aside class="art-side" aria-hidden="true">
    <div class="art"><ShelfArt /></div>
    <p class="quote">{quote}</p>
    <p class="sub">{sub}</p>
  </aside>
</div>

<style>
  .auth { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); min-height: calc(100vh - 64px); }
  .form-side { display: grid; align-content: center; justify-items: center; padding: 56px 24px; }
  .form-side > :global(*) { width: min(100%, 440px); }
  .art-side { position: relative; display: grid; align-content: center; gap: 16px; padding: 56px clamp(24px, 4vw, 64px); background: var(--bg-0); border-left: 1px solid var(--line); overflow: hidden; }
  .art { margin-bottom: 16px; }
  .quote { font-size: clamp(26px, 2.6vw, 34px); line-height: 1.2; letter-spacing: -0.02em; font-weight: 500; max-width: 20ch; animation: enter 700ms var(--ease) 900ms backwards; }
  .sub { color: var(--text-2); max-width: 44ch; animation: enter 700ms var(--ease) 1000ms backwards; }
  @media (max-width: 900px) {
    .auth { grid-template-columns: 1fr; }
    .art-side { order: -1; border-left: 0; border-bottom: 1px solid var(--line); padding: 32px 24px; }
    .quote, .sub { display: none; }
    .art { margin: 0; max-width: 460px; }
    .form-side { padding-top: 32px; }
  }
</style>
