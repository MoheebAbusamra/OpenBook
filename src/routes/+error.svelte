<script>
  import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · Open Book</title></svelte:head>

<div class="page wrap">
  <span class="code">{page.status}</span>
  <h1>{page.status === 404 ? 'This page is not on the shelf' : 'Something went wrong'}</h1>
  <p class="lead">{page.error?.message}</p>
  <div class="row"><a href="/" class="btn btn-primary">Go home</a><a href="/explore" class="btn">Explore</a></div>
</div>

<style>
  .wrap { padding: 120px 0 40px; display: grid; gap: 20px; justify-items: start; }
  .code { font-size: 15px; color: var(--accent); }
  .row { display: flex; gap: 12px; margin-top: 12px; }
</style>
