<script>
  import { enhance } from '$app/forms';
  import { Check } from '@lucide/svelte';
  import AuthShell from '$lib/components/AuthShell.svelte';
  import PasswordField from '$lib/components/PasswordField.svelte';
  let { data, form } = $props();
  // svelte-ignore state_referenced_locally
  let role = $state(form?.role || data.role || null);
  // svelte-ignore state_referenced_locally
  let step = $state(form?.role || data.role ? 2 : 1);
  let busy = $state(false);
  const loginHref = $derived(data.next ? `/login?next=${encodeURIComponent(data.next)}` : '/login');

  const roles = [
    { key: 'buyer', title: 'I want to book sessions', text: 'Ask someone who has done it. Pay only once they accept.' },
    { key: 'provider', title: 'I want to offer sessions', text: 'Share what you know on your own price and hours. Paid every Thursday.' },
  ];
</script>

<svelte:head><title>Sign up · Open Book</title></svelte:head>

<AuthShell quote={role === 'provider' ? 'Your experience, thirty minutes at a time.' : undefined}>
  <div class="box">
    <ol class="stepper" aria-label="Sign up steps">
      <li class:on={step >= 1}><span>1</span>Account type</li>
      <li class:on={step >= 2}><span>2</span>Your details</li>
    </ol>

    {#if step === 1}
      <div class="stage enter">
        <h1>Join Open Book</h1>
        <div class="roles" role="radiogroup" aria-label="Account type">
          {#each roles as r}
            <button type="button" role="radio" aria-checked={role === r.key} class="role" class:on={role === r.key} onclick={() => (role = r.key)}>
              <span class="tick" aria-hidden="true">{#if role === r.key}<Check size={15} strokeWidth={2.2} />{/if}</span>
              <strong>{r.title}</strong>
              <span class="muted">{r.text}</span>
            </button>
          {/each}
        </div>
        <button class="btn btn-primary btn-lg btn-block" disabled={!role} onclick={() => (step = 2)}>Continue</button>
        <p class="muted small">Already have an account? <a class="text-link" href={loginHref}>Log in</a></p>
      </div>
    {:else}
      <div class="stage enter">
        <h1>{role === 'provider' ? 'Create your provider account' : 'Create your account'}</h1>
        <p class="muted">{role === 'provider' ? 'Next you will set up your listing. It stays hidden until we check your evidence.' : 'Next you can find someone and send your first question.'}</p>
        <form method="POST" class="form" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
          <input type="hidden" name="role" value={role} />
          <input type="hidden" name="next" value={data.next} />
          <label class="field"><span>Full name</span>
            <input class="input" name="name" value={form?.name || ''} autocomplete="name" aria-invalid={Boolean(form?.errors?.name)} required />
            {#if form?.errors?.name}<span class="error">{form.errors.name}</span>{/if}
          </label>
          <label class="field"><span>Email</span>
            <input class="input" type="email" name="email" value={form?.email || ''} autocomplete="email" aria-invalid={Boolean(form?.errors?.email)} required />
            {#if form?.errors?.email}<span class="error">{form.errors.email}</span>{/if}
          </label>
          <PasswordField autocomplete="new-password" minlength={8} hint="At least 8 characters" error={form?.errors?.password} />
          <div class="actions">
            <button type="button" class="btn btn-ghost" onclick={() => (step = 1)}>Back</button>
            <button class="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Creating' : 'Create account'}</button>
          </div>
        </form>
      </div>
    {/if}
  </div>
</AuthShell>

<style>
  .box { display: grid; gap: 28px; }
  .stage { display: grid; gap: 18px; }
  h1 { font-size: clamp(32px, 3.6vw, 44px); }
  .stepper { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
  .stepper li { flex: 1; display: flex; align-items: center; gap: 10px; padding-top: 12px; border-top: 2px solid var(--line-2); font-size: 14px; color: var(--text-3); transition: border-color var(--mid) var(--ease), color var(--mid) var(--ease); }
  .stepper li.on { border-color: var(--accent); color: var(--text); }
  .stepper span { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; border: 1px solid currentColor; font-size: 12px; }
  .roles { display: grid; gap: 10px; }
  .role { position: relative; display: grid; gap: 4px; text-align: left; padding: 20px 56px 20px 20px; border-radius: var(--r-card); background: var(--card); border: 1px solid var(--line-2); cursor: pointer; transition: transform var(--mid) var(--ease), border-color var(--fast) var(--ease), background-color var(--fast) var(--ease); }
  .role:hover { transform: scale(1.02); border-color: var(--text-3); }
  .role.on { border-color: var(--accent); background: var(--raised); }
  .role strong { font-weight: 500; font-size: 17px; }
  .role .muted { font-size: 15px; }
  .tick { position: absolute; top: 50%; right: 20px; translate: 0 -50%; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--line-2); transition: background-color var(--fast) var(--ease), border-color var(--fast) var(--ease); }
  .on .tick { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
  .form { display: grid; gap: 18px; }
  .actions { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 8px; }
</style>
