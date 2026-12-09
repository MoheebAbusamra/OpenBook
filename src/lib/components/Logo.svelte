<!-- Wordmark plus a flat mark: an open book, the one shape the product is named after -->
<script>
  let { size = 28, href = '/' } = $props();
</script>

<a {href} class="logo" aria-label="Open Book home">
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="var(--accent)" />
    <path d="M7.5 10.6c3.1-1.3 5.8-1.1 8.5 1v11c-2.7-2.1-5.4-2.3-8.5-1z" fill="var(--accent-ink)" />
    <path d="M24.5 10.6c-3.1-1.3-5.8-1.1-8.5 1v11c2.7-2.1 5.4-2.3 8.5-1z" fill="var(--accent-ink)" opacity="0.75" />
  </svg>
  <span>Open Book</span>
</a>

<style>
  .logo { display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; flex: none; text-decoration: none; color: var(--text); font-weight: 500; font-size: 18px; letter-spacing: -0.01em; }
</style>
