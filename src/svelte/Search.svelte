<script lang="ts">
  import { closeOutside } from './outside';
  import Logo from './Logo.svelte';
  import Button from './Button.svelte';

  interface Result {
    id: string;
    name: string;
    link?: string;
    icon?: string;
    icon_light?: string;
  }
  let { items, label, empty, limit, trigger }: {
    items: Result[];
    label: string;
    empty: string;
    limit: number;
    trigger?: string;
  } = $props();

  let dialog: HTMLDialogElement;
  let text = $state('');
  let selected = $state<string>();

  const links = $derived(
    items.filter((block) => block.link)
  );
  const found = $derived.by(() => {
    const query = text.trim().toLowerCase();
    if (!query) return [];
    const matches = links.filter((block) => block.name.toLowerCase().includes(query));
    const starts = (name: string) => Number(name.toLowerCase().startsWith(query));
    return matches.sort((a, b) => starts(b.name) - starts(a.name)).slice(0, limit);
  });

  const active = $derived(Math.max(0, found.findIndex((item) => item.id === selected)));

  /** Typing anywhere on the page opens the search with that letter. */
  function type(event: KeyboardEvent) {
    const shortcut = event.ctrlKey || event.metaKey || event.altKey || event.isComposing;
    if (event.defaultPrevented || shortcut || event.key.length !== 1 || event.key === ' ') return;
    if (dialog.open || document.querySelector('dialog[open], [aria-modal="true"]:not([hidden], [aria-hidden="true"])')) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    event.preventDefault();
    show(event.key);
  }

  function show(query: string) {
    text = query;
    selected = undefined;
    dialog.showModal();
  }

  function move(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && found.length > 0) {
      event.preventDefault();
      selected = found[(active + step + found.length) % found.length]?.id;
    }
  }

  function open(event: SubmitEvent) {
    event.preventDefault();
    const link = found[active]?.link;
    if (!link) return;
    window.open(link, '_blank', 'noreferrer');
    dialog.close();
  }
</script>

<svelte:window onkeydown={type} />

{#if trigger}<Button type="button" onclick={() => show('')}>{trigger}</Button>{/if}
<dialog bind:this={dialog} class="search" aria-label={label} {@attach closeOutside}>
  <form onsubmit={open}>
    <!-- svelte-ignore a11y_autofocus -->
    <input
      type="text"
      autofocus
      autocomplete="off"
      bind:value={text}
      oninput={() => (selected = undefined)}
      onkeydown={move}
      aria-label={label}
      placeholder={label}
    />
    {#if text.trim()}
      <ul>
        {#each found as block, i (block.id)}
          <li class={{ active: i === active }}>
            <a href={block.link} target="_blank" rel="noreferrer" onclick={() => dialog.close()}>
              <Logo name={block.name} icon={block.icon} light={block.icon_light} /><span>{block.name}</span>
            </a>
          </li>
        {:else}
          <li class="none">{empty}</li>
        {/each}
      </ul>
    {/if}
  </form>
</dialog>
