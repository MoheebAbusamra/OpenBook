<!-- The same old bearded sage as on the password field, as a standalone figure.
     look: "away" (turned to his left), "left", "right" or "front". Raised brows show surprise. -->
<script>
  let { look = 'front', brows = false, blink = false, size = 160 } = $props();
</script>

<div class="sage look-{look}" class:surprised={brows} style="--s:{size}px" aria-hidden="true">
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
        <g class="lids" class:blink={blink}>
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
</div>

<style>
  .sage { width: var(--s); height: var(--s); }
  svg { width: 100%; height: 100%; overflow: visible; }
  .head, .features, .pupils, .brows, .ears { transition: transform 620ms var(--ease); transform-box: view-box; }
  .head { transform-origin: 32px 50px; }
  .pupils circle { fill: #2a2219; }
  .brows path { fill: none; stroke: #f6f3ed; stroke-width: 2.4; stroke-linecap: round; }
  .lids rect { fill: #ebc7a3; transform-box: fill-box; transform-origin: center top; transform: scaleY(0); }
  .lids.blink rect { animation: blink 280ms ease; }

  .look-left .head { transform: rotate(-11deg); }
  .look-left .features { transform: translate(-3.4px, 0.6px); }
  .look-left .ears { transform: translateX(1.2px); }
  .look-left .pupils { transform: translate(-1.2px, 0.2px); }

  .look-right .head { transform: rotate(10deg); }
  .look-right .features { transform: translate(3.4px, 0.4px); }
  .look-right .ears { transform: translateX(-1.2px); }
  .look-right .pupils { transform: translate(1.2px, 0.2px); }

  .look-away .head { transform: rotate(10deg); }
  .look-away .features { transform: translate(3.6px, -1.4px); }
  .look-away .pupils { transform: translate(1.1px, -0.9px); }

  .look-down-left .head { transform: rotate(-9deg); }
  .look-down-left .features { transform: translate(-2.6px, 1.4px); }
  .look-down-left .pupils { transform: translate(-1px, 1px); }

  .surprised .brows { transform: translateY(-1.8px); }

  @keyframes blink { 40%, 60% { transform: scaleY(1); } }
  @media (prefers-reduced-motion: reduce) { .head, .features, .pupils, .brows, .ears { transition: none; } }
</style>
