<script lang="ts" module>
  /** The pages of figures, when they do not fit in one. */
  export interface Turn {
    at: number;
    pages: number;
    next: () => void;
  }
</script>

<script lang="ts">
  import Icon from './Icon.svelte';

  interface Props {
    items: { id: string; label: string; value: string; alert?: boolean }[];
    loading?: string;
    error?: string;
    page?: number;
    onpage?: (index: number) => void;
    turn?: Turn;
  }
  let { items, loading, error, page = 0, onpage, turn = $bindable() }: Props = $props();

  let pages = $state(1);
  let pageHeight = $state(0);
  let list = $state<HTMLElement>();
  const at = $derived(Math.min(page, pages - 1));

  // The list shows whole lines: a page is as high as the list.
  $effect(() => {
    if (!list) return;
    const element = list;
    const measure = () => {
      const height = element.clientHeight;
      pageHeight = height;
      pages = height ? Math.max(1, Math.ceil((element.scrollHeight - 1) / height)) : 1;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const content = new MutationObserver(measure);
    content.observe(element, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      content.disconnect();
    };
  });

  $effect(() => {
    if (list) list.scrollTop = at * pageHeight;
  });

  function next() {
    page = (at + 1) % pages;
    onpage?.(page);
  }

  $effect(() => {
    turn = list && pages > 1 && items.length ? { at, pages, next } : undefined;
  });
</script>

{#if loading}
  <p class="waiting"><span class="hidden">{loading}</span></p>
{:else if error}
  <p class="problem" title={error}>{error}</p>
{:else}
  <dl bind:this={list}>
    {#each items as item (item.id)}
      <div>
        <dt>{item.label}</dt>
        <dd class={{ alert: item.alert }}>{#if item.alert}<Icon name="alert" />{/if}{item.value}</dd>
      </div>
    {/each}
  </dl>
{/if}
