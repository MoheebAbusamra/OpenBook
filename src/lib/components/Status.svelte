<!-- Status as a dot and words: colour never carries the meaning alone -->
<script>
  import { BUYER_STATUS, PROVIDER_STATUS } from '$lib/format.js';
  let { status, side = 'buyer' } = $props();
  const [label, color] = $derived((side === 'provider' ? PROVIDER_STATUS : BUYER_STATUS)[status]);
</script>

<span class="status" style="--dot:{color}">{label}</span>
