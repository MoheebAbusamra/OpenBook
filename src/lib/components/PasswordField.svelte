<!-- Password input with a show and hide toggle drawn as an old bearded sage.
     While the password is hidden he politely looks away from the field. Ask him to see it and he turns to read it. -->
<script>
  let { name = 'password', label = 'Password', autocomplete = 'current-password', error = '', hint = '', value = $bindable(''), minlength = undefined } = $props();
  let shown = $state(false);
  let blink = $state(false);
  const id = $props.id();

  function toggle() {
    shown = !shown;
    blink = false;
    requestAnimationFrame(() => (blink = true));
  }
</script>

<div class="field">
  <label for={id}>{label}</label>
  <div class="pw">
    <input class="input" {id} {name} type={shown ? 'text' : 'password'} bind:value {autocomplete} {minlength} aria-invalid={Boolean(error)} required />
    <button type="button" class="sage" class:shown onclick={toggle} aria-pressed={shown} aria-controls={id} aria-label={shown ? 'Hide password' : 'Show password'} title={shown ? 'Hide password' : 'Show password'}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M9 64 Q10 50 32 47.5 Q54 50 55 64 Z" fill="#cdbb9c" />
        <path d="M20 64 Q24 54 32 53 Q40 54 44 64" fill="#b9a684" opacity="0.6" />
        <g class="head">
          <g class="ears">
            <ellipse cx="18.6" cy="29.5" rx="2.7" ry="3.8" fill="#dfb48d" />
            <ellipse cx="45.4" cy="29.5" rx="2.7" ry="3.8" fill="#dfb48d" />
          </g>
          <ellipse cx="32" cy="27.5" rx="13.2" ry="15.2" fill="#ebc7a3" />
          <path d="M19.2 27 Q16.2 18.6 21.6 15.2 Q20.4 21 21.6 28.6 Z" fill="#f6f3ed" />
          <path d="M44.8 27 Q47.8 18.6 42.4 15.2 Q43.6 21 42.4 28.6 Z" fill="#f6f3ed" />
          <g class="features">
            <ellipse cx="28" cy="16.4" rx="4.6" ry="1.9" fill="#fff" opacity="0.3" />
            <g class="brows">
              <path d="M22.4 22.6 Q26.4 19.8 30 22.2" />
              <path d="M34 22.2 Q37.6 19.8 41.6 22.6" />
            </g>
            <ellipse cx="26.4" cy="26.6" rx="2.8" ry="2.3" fill="#fff" />
            <ellipse cx="37.6" cy="26.6" rx="2.8" ry="2.3" fill="#fff" />
            <g class="pupils">
              <circle cx="26.4" cy="26.8" r="1.35" />
              <circle cx="37.6" cy="26.8" r="1.35" />
            </g>
            <g class="lids" class:blink>
              <rect x="23.3" y="24" width="6.2" height="5.6" />
              <rect x="34.5" y="24" width="6.2" height="5.6" />
            </g>
            <path d="M32 27 Q30 32.8 30.9 33.8 Q32.4 34.8 34.1 33.5" fill="none" stroke="#b98d68" stroke-width="1.2" stroke-linecap="round" />
            <path d="M19 30 Q18.4 45.4 25.6 54 Q29 58.8 32 59.8 Q35 58.8 38.4 54 Q45.6 45.4 45 30 Q42.4 37.4 38.2 36.6 Q35 35.2 32 36.2 Q29 35.2 25.8 36.6 Q21.6 37.4 19 30 Z" fill="#f6f3ed" />
            <path d="M25 41 Q26 47 28.4 51.4 M32 40 V55.6 M39 41 Q38 47 35.6 51.4" fill="none" stroke="#d6cfc0" stroke-width="1" stroke-linecap="round" />
            <path d="M24.4 37.4 Q28.4 33.4 32 35.8 Q35.6 33.4 39.6 37.4 Q35.6 36.8 32 38 Q28.4 36.8 24.4 37.4 Z" fill="#fff" />
          </g>
        </g>
      </svg>
    </button>
  </div>
  {#if hint}<span class="hint">{hint}</span>{/if}
  {#if error}<span class="error">{error}</span>{/if}
</div>

<style>
  label { font-size: 14px; color: var(--text-2); }
  .pw { position: relative; }
  .pw .input { padding-right: 76px; }
  /* he sits on the right end of the field and leans out above it */
  .sage {
    position: absolute; right: 10px; bottom: 1px; width: 56px; height: 56px; padding: 0; border: 0; background: none; cursor: pointer;
    transition: scale var(--fast) var(--ease); transform-origin: 50% 100%;
    clip-path: inset(-24px -16px 0 -16px);
  }
  .sage:hover { scale: 1.06; }
  .sage:active { scale: 0.96; }
  .sage:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 12px; }
  svg { width: 100%; height: 100%; overflow: visible; }

  .head, .features, .pupils, .brows, .ears { transition: transform 560ms var(--ease); transform-box: view-box; }
  .head { transform-origin: 32px 50px; transform: rotate(10deg); }
  .features { transform: translate(3.6px, -1.4px); }
  .ears { transform: translateX(-1.2px); }
  .pupils { transform: translate(1.1px, -0.9px); }
  .pupils circle { fill: #2a2219; }
  .brows path { fill: none; stroke: #f6f3ed; stroke-width: 2.4; stroke-linecap: round; }
  .lids rect { fill: #ebc7a3; transform-box: fill-box; transform-origin: center top; transform: scaleY(0); }
  .lids.blink rect { animation: blink 280ms ease; }

  /* a sneaky glance at the field while it is still hidden */
  .sage:not(.shown):hover .pupils { transform: translate(-1.4px, 0.4px); }

  .shown .head { transform: rotate(-11deg); }
  .shown .features { transform: translate(-3.4px, 1.2px); }
  .shown .ears { transform: translateX(1.2px); }
  .shown .pupils { transform: translate(-1.1px, 0.9px); }
  .shown .brows { transform: translateY(-1.6px); }

  @keyframes blink { 40%, 60% { transform: scaleY(1); } }
  @media (prefers-reduced-motion: reduce) { .head, .features, .pupils, .brows, .ears { transition: none; } }
</style>
