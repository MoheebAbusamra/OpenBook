<script>
  import Logo from './Logo.svelte';
  let { user } = $props();
</script>

<footer class="footer">
  <div class="page grid">
    <div class="intro">
      <Logo size={24} />
      <p class="faint small">Thirty minutes with someone who has done it. Your payment waits until the session happens.</p>
    </div>
    <div>
      <h4>Book</h4>
      <a class="link" href="/explore?topic=career">Career and job search</a>
      <a class="link" href="/explore?topic=creative">Creative and software</a>
      <a class="link" href="/explore?topic=business">Small business</a>
      <a class="link" href="/explore?topic=language">Language and practice</a>
    </div>
    <div>
      <h4>Learn</h4>
      <a class="link" href="/how-it-works">How it works</a>
      <a class="link" href="/how-it-works#when-things-go-wrong">Refunds and cancelling</a>
      <a class="link" href="/for-providers">Offer sessions</a>
    </div>
    <div>
      <h4>Support desk</h4>
      <p class="faint small">Sunday to Thursday<br />13:00 to 21:00 Cairo time</p>
      <form method="POST" action="/demo/reset"><button class="btn btn-sm reset">Reset demo data</button></form>
    </div>
  </div>
  <div class="page base small faint">
    <span>Open Book prototype, Group 27</span>
    <span>No medical, legal or financial advice, therapy or exam help</span>
  </div>
</footer>

<style>
  .footer { margin-top: 128px; border-top: 1px solid var(--line); padding: 48px 0 32px; }
  .grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 32px; }
  .grid > div { display: grid; gap: 10px; align-content: start; }
  .intro p { max-width: 30ch; margin-top: 8px; }
  h4 { font-size: 14px; color: var(--text); font-weight: 500; margin-bottom: 4px; }
  .grid .link { font-size: 15px; }
  .reset { justify-self: start; margin-top: 8px; }
  .base { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-top: 48px; padding-top: 20px; border-top: 1px solid var(--line); }
  @media (max-width: 820px) { .grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 520px) { .grid { grid-template-columns: 1fr; } }
</style>
