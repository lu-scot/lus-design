<script lang="ts">
  import type { Snippet } from 'svelte';
  import { closeOutside } from './outside';
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';

  interface Props {
    closeLabel: string;
    title: string;
    onclose: () => void;
    children: Snippet;
    /** What it is about: on a wide screen it opens beside it. */
    beside?: DOMRect;
  }
  let { title, onclose, children, beside, closeLabel }: Props = $props();

  const id = $props.id();
  const MARGIN = 16;
  let dialog: HTMLDialogElement;
  let left = $state<number>();
  let top = $state<number>();

  $effect(() => {
    dialog.showModal();
  });

  $effect(() => {
    const anchor = beside;
    if (!anchor) {
      left = top = undefined;
      return;
    }
    const position = () => {
      const { width, height } = dialog.getBoundingClientRect();
      const right = anchor.right + MARGIN;
      const maxLeft = innerWidth - width - MARGIN;
      const preferred = right <= maxLeft ? right : anchor.left - width - MARGIN;
      left = Math.max(MARGIN, Math.min(preferred, maxLeft));
      top = Math.max(MARGIN, Math.min(anchor.top, innerHeight - height - MARGIN));
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(dialog);
    window.addEventListener('resize', position);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
    };
  });
</script>

<dialog
  bind:this={dialog}
  class={["sheet", { beside: left !== undefined }]}
  style:--left="{left}px"
  style:--top="{top}px"
  aria-labelledby={id}
  {onclose}
  {@attach closeOutside}
>
  <div class="sheet-body">
    <div class="sheet-head">
      <h2 id={id}>{title}</h2>
      <Button type="button" variant="round" aria-label={closeLabel} onclick={() => dialog.close()}>
        <Icon name="close" />
      </Button>
    </div>
    {@render children()}
  </div>
</dialog>
