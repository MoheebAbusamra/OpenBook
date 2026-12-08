<!-- A bookplate: the person's initials on their shelf colour -->
<script>
  import { initials, SHELF_COLORS } from '$lib/format.js';
  let { name, topic = null, size = 44 } = $props();
</script>

<span class="plate" style="--s:{size}px; --c:{SHELF_COLORS[topic] || 'var(--raised-2)'}" aria-hidden="true">{initials(name)}</span>

<style>
  .plate {
    width: var(--s); height: var(--s); flex: none; display: inline-grid; place-items: center; border-radius: 50%;
    background: var(--c); color: #f4eddf; font-size: calc(var(--s) * 0.36); font-weight: 500; letter-spacing: 0.02em;
    box-shadow: inset 0 0 0 1px rgba(244, 237, 223, 0.16);
  }
</style>
