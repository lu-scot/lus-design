<script lang="ts">
  import type { Snippet } from 'svelte';

  let { id, name, style, children }: { id: string; name: string; style?: string; children: Snippet } = $props();
  const titleId = $derived(id + '-title');
</script>

<section class="box group" {style} aria-labelledby={titleId}>
  <h2 id={titleId}><span>{name}</span></h2>
  <ul>{@render children()}</ul>
</section>
