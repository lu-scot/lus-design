<script lang="ts">
  let { name, icon, light }: { name: string; icon?: string; light?: string } = $props();
  let broken = $state<string>();
</script>

<span class="logo" aria-hidden="true">
  {#if icon && icon !== broken}
    <picture>
      {#if light}<source media="(prefers-color-scheme: light)" srcset={light} />{/if}
      <img src={icon} alt="" onerror={() => (broken = icon)} />
    </picture>
  {:else}
    {name.slice(0, 2)}
  {/if}
</span>
