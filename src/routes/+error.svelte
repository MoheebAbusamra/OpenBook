<!-- Error page. For a missing page the old sage leafs through a book with you, finds the page gone and a stamp says so.
     The sequence plays once (about four seconds) and can be replayed. Other errors use the same scene with a different stamp. -->
<script>
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import Sage from '$lib/components/Sage.svelte';

  const missing = $derived(page.status === 404);
  const user = $derived(page.data?.user);

  let run = $state(0);
  let look = $state('front');
  let brows = $state(false);
  let blink = $state(false);
  let timers = [];

  function play() {
    timers.forEach(clearTimeout);
    run += 1;
    look = 'front';
    brows = false;
    blink = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const steps = reduce
      ? [[0, () => { look = 'front'; brows = true; }]]
      : [
          [350, () => (look = 'left')],
          [1500, () => (look = 'right')],
          [2200, () => (look = 'down-left')],
          [2750, () => { brows = true; blink = true; }],
          [3600, () => { look = 'front'; blink = false; }],
        ];
    timers = steps.map(([ms, fn]) => setTimeout(fn, ms));
  }

  onMount(() => {
    play();
    return () => timers.forEach(clearTimeout);
  });

  const actions = $derived(
    user?.role === 'provider'
      ? [['/studio', 'Back to your studio', true]]
      : user
        ? [['/', 'Go home', true], ['/explore', 'Explore', false]]
        : [['/login', 'Log in', true], ['/signup', 'Sign up', false]],
  );
</script>

<svelte:head><title>{missing ? 'Page not found' : 'Something went wrong'} · Open Book</title></svelte:head>

<div class="wrap" class:studio={page.url.pathname.startsWith('/studio')}>
  <div class="scene" aria-hidden="true">
    {#key run}
      <div class="book">
        <div class="cloth"></div>
        <div class="leaf-page left">
          <span class="line w9"></span><span class="line w7"></span><span class="line w8"></span><span class="line w6"></span>
          <span class="line w9"></span><span class="line w5"></span>
          <span class="folio">{missing ? 403 : 499}</span>
        </div>
        <div class="leaf-page right">
          <span class="torn"></span>
          <span class="folio">{missing ? 405 : 501}</span>
          <span class="stamp">{missing ? 'Missing' : 'Torn'}</span>
        </div>
        {#each [0, 1, 2] as i}
          <div class="leaf" style="--i:{i}">
            <div class="face front"><span class="line w8"></span><span class="line w9"></span><span class="line w6"></span><span class="line w7"></span></div>
            <div class="face back"><span class="line w7"></span><span class="line w9"></span><span class="line w5"></span><span class="line w8"></span></div>
          </div>
        {/each}
      </div>
    {/key}
    <button class="sage-btn" onclick={play} tabindex="-1" title="Look again">
      <Sage {look} {brows} {blink} size={150} />
    </button>
  </div>

  <div class="copy">
    <span class="code">{missing ? 'Error 404' : `Error ${page.status}`}</span>
    <h1>{missing ? 'This page is not on our shelves' : 'Something went wrong on our side'}</h1>
    <p class="lead">
      {#if missing}
        We searched every page. The one you asked for was moved, removed, or never existed.
      {:else}
        {page.error?.message || 'Please try again in a moment.'}
      {/if}
    </p>
    <div class="row">
      {#each actions as [href, label, primary]}
        <a {href} class="btn {primary ? 'btn-primary' : ''}">{label}</a>
      {/each}
      <button class="btn btn-ghost" onclick={play}>Look again</button>
    </div>
  </div>
</div>

<style>
  .wrap { width: min(100% - 48px, 1100px); margin-inline: auto; min-height: calc(100vh - 64px); display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; gap: 56px; padding: 48px 0; }
  .wrap.studio { min-height: 100vh; }
  .copy { display: grid; gap: 20px; justify-items: start; }
  .code { font-size: 15px; color: var(--accent); }
  h1 { font-size: clamp(36px, 4.6vw, 56px); max-width: 14ch; }
  .row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }

  /* the scene: an open book on a dark cloth, the sage beside it */
  .scene { position: relative; display: flex; align-items: flex-end; justify-content: center; gap: 8px; padding-top: 24px; }
  .book { position: relative; width: 340px; height: 230px; perspective: 1400px; transform: rotateX(8deg); transform-style: preserve-3d; animation: arrive 600ms var(--ease) both; }
  .cloth { position: absolute; inset: -10px -12px -14px; border-radius: 10px; background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 5px), #6b2f2c; box-shadow: 0 30px 50px -28px rgba(0, 0, 0, 0.9); }
  .leaf-page, .face { position: absolute; top: 0; bottom: 0; width: 50%; padding: 26px 22px; display: flex; flex-direction: column; gap: 11px; background: var(--paper); }
  .left { left: 0; border-radius: 6px 2px 2px 6px; box-shadow: inset -14px 0 18px -14px rgba(0, 0, 0, 0.35); }
  .right { right: 0; border-radius: 2px 6px 6px 2px; box-shadow: inset 14px 0 18px -14px rgba(0, 0, 0, 0.35); }
  .line { display: block; height: 6px; border-radius: 3px; background: rgba(42, 34, 25, 0.16); }
  .w5 { width: 50%; } .w6 { width: 60%; } .w7 { width: 72%; } .w8 { width: 84%; } .w9 { width: 94%; }
  .folio { position: absolute; bottom: 14px; font-family: Georgia, serif; font-size: 13px; color: var(--paper-ink-2); }
  .left .folio { left: 22px; }
  .right .folio { right: 22px; }

  /* the missing page: a torn stub along the spine */
  .torn { position: absolute; left: 0; top: 0; bottom: 0; width: 18px; background: var(--paper-2);
    clip-path: polygon(0 0, 70% 0, 100% 6%, 60% 13%, 95% 21%, 55% 30%, 100% 38%, 62% 47%, 96% 55%, 58% 64%, 100% 72%, 64% 81%, 98% 89%, 70% 100%, 0 100%); }

  /* three leaves flip from right to left, one after another, then stop */
  .leaf { position: absolute; top: 0; bottom: 0; left: 50%; width: 50%; transform-origin: left center; transform-style: preserve-3d;
    animation: flip 900ms cubic-bezier(0.45, 0.05, 0.25, 1) both; animation-delay: calc(500ms + var(--i) * 420ms); z-index: calc(3 - var(--i)); }
  .face { width: 100%; left: 0; backface-visibility: hidden; }
  .front { border-radius: 2px 6px 6px 2px; box-shadow: inset 14px 0 18px -14px rgba(0, 0, 0, 0.3); }
  .back { transform: rotateY(180deg); border-radius: 6px 2px 2px 6px; box-shadow: inset -14px 0 18px -14px rgba(0, 0, 0, 0.3); }
  @keyframes flip { to { transform: rotateY(-178deg); } }

  /* the stamp lands on the empty page once the last leaf has turned */
  .stamp { position: absolute; left: 50%; top: 46%; translate: -50% -50%; padding: 6px 14px; border: 2.5px solid var(--stamp); border-radius: 6px; color: var(--stamp);
    font-size: 22px; font-weight: 600; letter-spacing: 0.02em; rotate: -10deg; opacity: 0; animation: land 420ms var(--ease) 2650ms forwards; }
  @keyframes land { from { opacity: 0; scale: 1.9; } 70% { opacity: 0.95; } to { opacity: 0.9; scale: 1; } }
  @keyframes arrive { from { opacity: 0; translate: 0 16px; } }

  .sage-btn { flex: none; margin-left: -10px; margin-bottom: -6px; padding: 0; border: 0; background: none; cursor: pointer; transition: scale var(--fast) var(--ease); }
  .sage-btn:hover { scale: 1.04; }

  @media (max-width: 860px) {
    .wrap { grid-template-columns: 1fr; gap: 32px; padding-top: 24px; }
    .book { width: 260px; height: 180px; }
    .leaf-page, .face { padding: 18px 14px; gap: 8px; }
    .stamp { font-size: 17px; }
    .sage-btn :global(.sage) { width: 104px; height: 104px; }
    .wrap { min-height: 0; align-content: start; }
  }
  @media (max-width: 420px) { .book { width: 220px; height: 160px; } }
  @media (prefers-reduced-motion: reduce) {
    .leaf { animation: none; transform: rotateY(-178deg); }
    .stamp { animation: none; opacity: 0.9; }
  }
</style>
