<script lang="ts">
  import type { Snippet } from 'svelte';
  import Logo from './Logo.svelte';

  let { as = 'div', shape, style, name, icon, light, link, status, children, turn }: {
    as?: 'li' | 'div';
    shape: 'bookmark' | 'service' | 'chart';
    style?: string;
    name: string;
    icon?: string;
    light?: string;
    link?: string;
    status?: Snippet;
    children?: Snippet;
    turn?: { at: number; pages: number; label: string; next: () => void };
  } = $props();
</script>

<svelte:element this={as} class="box block {shape}" {style} style:--figure-pages={turn?.pages}
  title={shape === 'bookmark' ? name : undefined}>
  {#if shape !== 'chart'}<Logo {name} {icon} {light} />{/if}
  <div class="text">
    <div class="name">
      {#if link}<a href={link} target="_blank" rel="noreferrer">{name}</a>{:else}<span>{name}</span>{/if}
      {@render status?.()}
    </div>
    {@render children?.()}
  </div>
  {#if turn}
    <button type="button" class="figure-pages" aria-label={turn.label} onclick={turn.next}>
      {#each { length: turn.pages }, index (index)}<span class={{ on: index === turn.at }}></span>{/each}
    </button>
  {/if}
</svelte:element>
