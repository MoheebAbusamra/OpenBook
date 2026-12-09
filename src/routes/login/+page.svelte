<script>
  import { enhance } from '$app/forms';
  import AuthShell from '$lib/components/AuthShell.svelte';
  import PasswordField from '$lib/components/PasswordField.svelte';
  let { data, form } = $props();
  let busy = $state(false);
  const signupHref = $derived(data.next ? `/signup?next=${encodeURIComponent(data.next)}` : '/signup');
</script>

<svelte:head><title>Log in · Open Book</title></svelte:head>

<AuthShell>
  <div class="box enter">
    <h1>Welcome back</h1>
    <p class="muted">Log in to continue.</p>
    {#if form?.errors?.form}<div class="notice bad" role="alert">{form.errors.form}</div>{/if}
    <form method="POST" use:enhance={() => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; }}>
      <input type="hidden" name="next" value={data.next} />
      <label class="field"><span>Email</span>
        <input class="input" type="email" name="email" value={form?.email || ''} autocomplete="email" aria-invalid={Boolean(form?.errors?.email)} required />
        {#if form?.errors?.email}<span class="error">{form.errors.email}</span>{/if}
      </label>
      <PasswordField error={form?.errors?.password} />
      <button class="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Logging in' : 'Log in'}</button>
    </form>
    <p class="muted small switch">New to Open Book? <a class="text-link" href={signupHref}>Create an account</a></p>
  </div>
</AuthShell>

<style>
  .box { display: grid; gap: 20px; }
  h1 { font-size: clamp(36px, 4vw, 48px); }
  form { display: grid; gap: 18px; margin-top: 8px; }
  form .btn { margin-top: 8px; }
  .switch { margin-top: 8px; }
</style>
