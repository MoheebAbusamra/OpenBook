<!-- Listing inputs grouped by purpose. The setup steps show one group at a time, the listing page shows them all. -->
<script>
  import { egp } from '$lib/format.js';
  import { quote } from '$lib/pricing.js';
  let { p, shelves, errors = {}, groups = ['about', 'skills', 'price', 'payout'], starter = false, presets = null } = $props();
  // svelte-ignore state_referenced_locally
  let price = $state(p.price);
  const q = $derived(quote(Number(price) || 0));
  const langs = ['Arabic', 'English', 'French', 'German'];
</script>

{#if groups.includes('about')}
  <fieldset class="group">
    <legend>About you</legend>
    <label class="field"><span>Shelf</span>
      <select class="select" name="topic" value={p.topic || ''} aria-invalid={Boolean(errors.topic)}>
        <option value="" disabled>Choose where people will find you</option>
        {#each shelves as s}<option value={s.key}>{s.name}</option>{/each}
      </select>
      {#if errors.topic}<span class="error">{errors.topic}</span>{/if}
    </label>
    <label class="field"><span>One line about what you have done</span>
      <input class="input" name="headline" value={p.headline} maxlength="70" placeholder="HR manager who reads 200 CVs a month" aria-invalid={Boolean(errors.headline)} />
      {#if errors.headline}<span class="error">{errors.headline}</span>{/if}
    </label>
    <label class="field"><span>About</span>
      <textarea class="textarea" name="about" rows="5" maxlength="500" placeholder="What you do, for how long, and what a buyer leaves the session with" aria-invalid={Boolean(errors.about)}>{p.about}</textarea>
      {#if errors.about}<span class="error">{errors.about}</span>{/if}
    </label>
    <div class="two">
      <label class="field"><span>City</span><input class="input" name="city" value={p.city} placeholder="Heliopolis, Cairo" /></label>
      <label class="field"><span>Gender, used only as a buyer filter</span>
        <select class="select" name="gender" value={p.gender || ''}><option value="">Prefer not to say</option><option value="woman">Woman</option><option value="man">Man</option></select>
      </label>
    </div>
  </fieldset>
{/if}

{#if groups.includes('skills')}
  <fieldset class="group">
    <legend>Skills and evidence</legend>
    <label class="field"><span>Skills, separated by commas</span>
      <input class="input" name="skills" value={p.skills.join(', ')} placeholder="CV review, Mock interview, LinkedIn" aria-invalid={Boolean(errors.skills)} />
      {#if errors.skills}<span class="error">{errors.skills}</span>{/if}
    </label>
    <div class="field"><span class="field-label">Languages you can hold a session in</span>
      <input type="hidden" name="languages_sent" value="1" />
      <div class="checks">{#each langs as l}<label class="check"><input type="checkbox" name="languages" value={l} checked={p.languages.includes(l)} />{l}</label>{/each}</div>
      {#if errors.languages}<span class="error">{errors.languages}</span>{/if}
    </div>
    <label class="field"><span>Evidence, one per line</span>
      <textarea class="textarea" name="evidence" rows="3" placeholder="LinkedIn profile showing 6 years in HR&#10;Portfolio link" aria-invalid={Boolean(errors.evidence)}>{p.evidence.map(e => e.label).join('\n')}</textarea>
      <span class="hint">The support desk checks each line before your listing goes live. New lines are checked again.</span>
      {#if errors.evidence}<span class="error">{errors.evidence}</span>{/if}
    </label>
  </fieldset>
{/if}

{#if groups.includes('price')}
  <fieldset class="group">
    <legend>Price</legend>
    <label class="field"><span>Your price for 30 minutes</span>
      <div class="price"><span>EGP</span><input class="input" type="number" name="price" min="100" max="2000" step="10" bind:value={price} aria-invalid={Boolean(errors.price)} /></div>
      {#if errors.price}<span class="error">{errors.price}</span>{/if}
    </label>
    <dl class="quote">
      <div><dt>Buyer pays, with the 7.5% fee</dt><dd>{egp(q.buyerPays)}</dd></div>
      <div><dt>Commission 20%</dt><dd>{egp(q.commission)}</dd></div>
      <div class="total"><dt>You receive</dt><dd>{egp(q.providerReceives)}</dd></div>
    </dl>
    {#if starter}<p class="hint">Bookings through your own link cost 10% instead of 20% for your first six months.</p>{/if}
    {#if presets}
      <div class="field"><span class="field-label">When are you usually free</span>
        <input type="hidden" name="presets_sent" value="1" />
        <div class="presets">{#each Object.entries(presets) as [k, v], i}<label class="check"><input type="checkbox" name="presets" value={k} checked={i === 0} />{v.label}</label>{/each}</div>
        <span class="hint">You can fine tune the hours in your schedule later.</span>
        {#if errors.weeklyHours}<span class="error">{errors.weeklyHours}</span>{/if}
      </div>
    {/if}
  </fieldset>
{/if}

{#if groups.includes('payout')}
  <fieldset class="group">
    <legend>Meetings and payouts</legend>
    <label class="field"><span>Where you meet</span>
      <select class="select" name="meetingTool" value={p.meetingTool}><option>Zoom</option><option>Google Meet</option><option>Teams</option></select>
    </label>
    <div class="field"><span class="field-label">Where your money goes every Thursday</span>
      <div class="checks">
        <label class="check"><input type="radio" name="payout" value="instapay" checked={p.payout === 'instapay'} />InstaPay</label>
        <label class="check"><input type="radio" name="payout" value="bank" checked={p.payout === 'bank'} />Bank transfer</label>
      </div>
    </div>
  </fieldset>
{/if}

<style>
  .group { border: 0; margin: 0; padding: 0; display: grid; gap: 18px; }
  .group + .group { margin-top: 40px; padding-top: 40px; border-top: 1px solid var(--line); }
  legend { font-size: 20px; font-weight: 500; margin-bottom: 18px; padding: 0; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .checks, .presets { display: flex; flex-wrap: wrap; gap: 8px; }
  .presets { flex-direction: column; }
  .check { display: inline-flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: var(--r); border: 1px solid var(--line-2); font-size: 15px; cursor: pointer; }
  .check:has(input:checked) { border-color: var(--accent); background: var(--accent-soft); }
  .check input { accent-color: var(--accent); margin: 0; }
  .price { display: flex; align-items: center; gap: 10px; max-width: 220px; }
  .price span { color: var(--text-3); }
  .quote { margin: 0; display: grid; gap: 8px; padding: 16px; border-radius: var(--r); background: var(--bg-0); max-width: 420px; }
  .quote div { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--text-2); }
  .quote dd { margin: 0; color: var(--text); }
  .quote .total { padding-top: 8px; border-top: 1px solid var(--line); color: var(--text); }
  .quote .total dd { color: var(--accent); }
  @media (max-width: 600px) { .two { grid-template-columns: 1fr; } }
</style>
