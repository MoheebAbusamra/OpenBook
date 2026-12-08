<script>
  import { enhance } from '$app/forms';
  import { Check } from '@lucide/svelte';
  let { data, form } = $props();
  // svelte-ignore state_referenced_locally
  let role = $state(form?.role || data.role || null);
  // svelte-ignore state_referenced_locally
  let step = $state(form?.role || data.role ? 2 : 1);
  let busy = $state(false);

  const roles = [
    { key: 'buyer', title: 'I want to book sessions', text: 'Find someone who has done it, ask your question, meet for thirty minutes.', points: ['Browse and filter providers', 'Pay only once they accept', 'Full refund if they do not show'] },
    { key: 'provider', title: 'I want to offer sessions', text: 'Share what you know for an hour a week, on your own price and hours.', points: ['Set up your listing in four steps', 'We check your evidence first', 'Paid every Thursday'] },
  ];
</script>

<svelte:head><title>Sign up · Open Book</title></svelte:head>

<div class="page wrap enter">
  <ol class="stepper" aria-label="Sign up steps">
    <li class:on={step >= 1}><span>1</span>How you will use it</li>
    <li class:on={step >= 2}><span>2</span>Your details</li>
  </ol>

  {#if step === 1}
    <h1>How will you use Open Book</h1>
    <p class="lead">You can always make a second account for the other side.</p>
    <div class="roles" role="radiogroup" aria-label="Account type">
      {#each roles as r}
        <button type="button" role="radio" aria-checked={role === r.key} class="role" class:on={role === r.key} onclick={() => (role = r.key)}>
          <span class="tick" aria-hidden="true">{#if role === r.key}<Check size={16} strokeWidth={2} />{/if}</span>
          <h2>{r.title}</h2>
          <p class="muted">{r.text}</p>
          <ul>{#each r.points as pt}<li>{pt}</li>{/each}</ul>
        </button>
      {/each}
    </div>
    <div class="actions">
      <span class="muted small">Have an account? <a class="text-link" href="/login">Log in</a></span>
      <button class="btn btn-primary btn-lg" disabled={!role} onclick={() => (step = 2)}>Continue</button>
    </div>
  {:else}
    <h1>{role === 'provider' ? 'Create your provider account' : 'Create your account'}</h1>
    <p class="lead">{role === 'provider' ? 'Next you will set up your listing. It stays hidden until we check your evidence.' : 'Next you can browse and send your first question.'}</p>
    <form method="POST" class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
      <input type="hidden" name="role" value={role} />
      <label class="field"><span>Full name</span>
        <input class="input" name="name" value={form?.name || ''} autocomplete="name" aria-invalid={Boolean(form?.errors?.name)} required />
        {#if form?.errors?.name}<span class="error">{form.errors.name}</span>{/if}
      </label>
      <label class="field"><span>Email</span>
        <input class="input" type="email" name="email" value={form?.email || ''} autocomplete="email" aria-invalid={Boolean(form?.errors?.email)} required />
        {#if form?.errors?.email}<span class="error">{form.errors.email}</span>{/if}
      </label>
      <label class="field"><span>Password</span>
        <input class="input" type="password" name="password" autocomplete="new-password" minlength="8" aria-invalid={Boolean(form?.errors?.password)} required />
        <span class="hint">At least 8 characters</span>
        {#if form?.errors?.password}<span class="error">{form.errors.password}</span>{/if}
      </label>
      <div class="actions">
        <button type="button" class="btn btn-ghost" onclick={() => (step = 1)}>Back</button>
        <button class="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Creating' : 'Create account'}</button>
      </div>
    </form>
  {/if}
</div>

<style>
  .wrap { max-width: 860px; padding-top: 56px; display: grid; gap: 16px; }
  .stepper { list-style: none; margin: 0 0 24px; padding: 0; display: flex; gap: 8px; }
  .stepper li { flex: 1; display: flex; align-items: center; gap: 10px; padding-top: 12px; border-top: 2px solid var(--line-2); font-size: 15px; color: var(--text-3); }
  .stepper li.on { border-color: var(--accent); color: var(--text); }
  .stepper span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; border: 1px solid currentColor; font-size: 13px; }
  h1 { font-size: clamp(34px, 4.4vw, 48px); }
  .roles { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 24px; }
  .role { position: relative; display: grid; gap: 12px; align-content: start; text-align: left; padding: 32px 28px; border-radius: var(--r-panel); background: var(--card); border: 1px solid var(--line-2); cursor: pointer; transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease), background-color var(--fast) var(--ease); }
  .role:hover { transform: scale(1.02); border-color: var(--text-3); }
  .role.on { border-color: var(--accent); background: var(--raised); }
  .tick { position: absolute; top: 24px; right: 24px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--line-2); }
  .on .tick { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  .role h2 { font-size: 24px; padding-right: 40px; }
  .role ul { margin: 8px 0 0; padding-left: 18px; display: grid; gap: 6px; font-size: 15px; color: var(--text-2); }
  .role li::marker { color: var(--accent); }
  .form { display: grid; gap: 18px; max-width: 460px; margin-top: 16px; }
  .actions { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--line); }
  .form .actions { max-width: 460px; }
  @media (max-width: 720px) { .roles { grid-template-columns: 1fr; } }
</style>
