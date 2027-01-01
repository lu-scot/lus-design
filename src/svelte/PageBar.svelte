<script lang="ts">
  import type { Snippet } from 'svelte';
  import { bar } from './bar';

  let { label, children }: { label: string; children: Snippet } = $props();
</script>

<nav class="page-bar" aria-label={label} {@attach bar}>
  {@render children()}
</nav>
