<script lang="ts">
  import type { HTMLSelectAttributes } from 'svelte/elements';

  let { value = $bindable(), children, ...attributes }:
    Omit<HTMLSelectAttributes, 'class' | 'value' | 'multiple'> & { value?: string } = $props();
</script>

<select {...attributes} class="field" data-slot="select" bind:value>
  {@render children?.()}
</select>
