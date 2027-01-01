<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let { value = $bindable(), ...attributes }:
    Omit<HTMLInputAttributes, 'class' | 'type' | 'value'> & {
      type?: 'text' | 'search' | 'email' | 'password' | 'tel' | 'url';
      value?: string;
    } = $props();
</script>

<input {...attributes} class="field" data-slot="input" bind:value />
