<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  const variants = {
    default: 'button',
    secondary: 'button tonal',
    destructive: 'button danger',
    ghost: '',
    round: 'round',
    destructiveRound: 'round danger',
    corner: 'corner',
    grip: 'grip',
    done: 'button done',
    add: 'new-group'
  };
  let { children, variant = 'default', ...attributes }:
    Omit<HTMLButtonAttributes, 'class'> & { variant?: keyof typeof variants } = $props();
</script>

<button {...attributes} class={variants[variant]} data-slot="button" data-variant={variant}>
  {@render children?.()}
</button>
