<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children, alert = false }: { children: Snippet; alert?: boolean } = $props();
</script>

<div class="notice" role={alert ? 'alert' : undefined}>
  {@render children()}
</div>
