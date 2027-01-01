<script lang="ts" generics="T extends string">
  let { label, items, selected, onchange }: {
    label: string;
    items: [T, string][];
    selected: T;
    onchange: (value: T) => void;
  } = $props();
</script>

<div class="units" role="group" aria-label={label}>
  {#each items as [value, text] (value)}
    <button type="button" aria-pressed={selected === value} onclick={() => onchange(value)}>{text}</button>
  {/each}
</div>
