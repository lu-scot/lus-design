<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let { checked = $bindable(), ...attributes }:
    Omit<HTMLInputAttributes, 'class' | 'role' | 'type'> = $props();
</script>

<input {...attributes} class="form-check-input" data-slot="switch" role="switch" type="checkbox" bind:checked />
