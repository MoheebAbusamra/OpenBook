<script>
  import { enhance } from '$app/forms';
  let { data, form } = $props();
  // svelte-ignore state_referenced_locally
  let email = $state(form?.email || '');
  let password = $state('');
  let busy = $state(false);

  const demo = [
    ['Mariam Hassan', 'mariam@openbook.test', 'Buyer', 'Has a paid session coming up and one finished'],
    ['Omar Said', 'omar@openbook.test', 'Provider', 'Has two new requests waiting for an answer'],
  ];
  const use = e => { email = e; password = 'openbook'; };
</script>

<svelte:head><title>Log in · Open Book</title></svelte:head>

<div class="page auth enter">
  <section class="form-side">
    <h1>Welcome back</h1>
    <p class="muted">Log in to see your sessions or your studio.</p>
    {#if form?.errors?.form}<div class="notice bad" role="alert">{form.errors.form}</div>{/if}
    <form method="POST" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
      <input type="hidden" name="next" value={data.next} />
      <label class="field"><span>Email</span>
        <input class="input" type="email" name="email" bind:value={email} autocomplete="email" aria-invalid={Boolean(form?.errors?.email)} required />
        {#if form?.errors?.email}<span class="error">{form.errors.email}</span>{/if}
      </label>
      <label class="field"><span>Password</span>
        <input class="input" type="password" name="password" bind:value={password} autocomplete="current-password" aria-invalid={Boolean(form?.errors?.password)} required />
        {#if form?.errors?.password}<span class="error">{form.errors.password}</span>{/if}
      </label>
      <button class="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Logging in' : 'Log in'}</button>
    </form>
    <p class="muted small">New here? <a class="text-link" href="/signup">Create an account</a></p>
  </section>

  <aside class="demo">
    <div class="card-paper">
      <h2>Two sides of the same app</h2>
      <p>Open Book has buyers who book sessions and providers who give them. Try either one. The password for every demo account is <strong>openbook</strong>.</p>
      <div class="accounts">
        {#each demo as [name, mail, role, note]}
          <button type="button" class="account" onclick={() => use(mail)}>
            <span class="role">{role}</span>
            <strong>{name}</strong>
            <span class="note">{note}</span>
            <span class="mail">{mail}</span>
          </button>
        {/each}
      </div>
      <p class="small">Accounts live in a local JSON file. Use Reset demo data in the footer to start over.</p>
    </div>
  </aside>
</div>

<style>
  .auth { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; min-height: calc(100vh - 64px - 200px); padding: 64px 0 0; }
  .form-side { display: grid; gap: 20px; max-width: 420px; }
  .form-side h1 { font-size: 48px; }
  form { display: grid; gap: 18px; margin-top: 8px; }
  form .btn { margin-top: 8px; }
  .card-paper { padding: 36px; border-radius: 6px; background: var(--paper); color: var(--paper-ink); display: grid; gap: 16px; box-shadow: 0 24px 48px -28px rgba(0, 0, 0, 0.9); }
  .card-paper h2 { font-size: 28px; color: var(--paper-ink); }
  .card-paper p { color: var(--paper-ink-2); font-size: 15px; }
  .card-paper strong { color: var(--paper-ink); font-weight: 500; }
  .accounts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .account { display: grid; gap: 4px; text-align: left; padding: 18px; border-radius: 10px; background: var(--paper-2); border: 1px solid rgba(42, 34, 25, 0.12); color: var(--paper-ink); cursor: pointer; transition: transform var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .account:hover { transform: scale(1.03); border-color: var(--paper-ink); }
  .role { font-size: 13px; color: var(--stamp); }
  .account strong { font-size: 17px; }
  .note { font-size: 14px; color: var(--paper-ink-2); line-height: 1.4; }
  .mail { font-size: 13px; color: var(--paper-ink-2); margin-top: 6px; }
  @media (max-width: 860px) { .auth { grid-template-columns: 1fr; gap: 48px; padding-top: 40px; } .accounts { grid-template-columns: 1fr; } }
</style>
