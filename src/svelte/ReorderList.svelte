<script lang="ts">
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import Button from './Button.svelte';

  interface Props {
    label: string;
    hint: string;
    name: string;
    items: { id: string; label: string; value: string; moveLabel: string }[];
    checked: string[];
    onchange: (selected: string[]) => void;
  }
  let { label, hint, name: field, items, checked, onchange }: Props = $props();
  const id = $props.id();

  // Initial selection and order belong to this list until the form closes.
  // svelte-ignore state_referenced_locally
  let order = $state(items.map(item => item.id));
  // svelte-ignore state_referenced_locally
  let on = $state([...checked]);
  let dragged = $state<string>();
  let pointer: number | undefined;
  let list = $state<HTMLOListElement>();
  const byId = $derived(new Map(items.map((item) => [item.id, item])));

  const send = () => onchange(order.filter((name) => on.includes(name)));

  function toggle(name: string) {
    on = on.includes(name) ? on.filter((other) => other !== name) : [...on, name];
    send();
  }

  function move(name: string, to: number): boolean {
    const from = order.indexOf(name);
    if (to < 0 || to >= order.length || to === from) return false;
    order.splice(from, 1);
    order.splice(to, 0, name);
    return true;
  }

  function grab(event: PointerEvent, name: string) {
    if (!list || pointer !== undefined) return;
    // A mouse would select the text of the rows it passes.
    event.preventDefault();
    // Reordering can detach the handle and release its capture.
    list.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    dragged = name;
  }

  /** The row goes after the others whose middle is above the finger. */
  function drag(event: PointerEvent) {
    if (!dragged || !list || event.pointerId !== pointer) return;
    const rows = [...list.children] as HTMLElement[];
    const above = rows.filter((row) => {
      const box = row.getBoundingClientRect();
      return row.dataset.name !== dragged && box.top + box.height / 2 < event.clientY;
    });
    move(dragged, above.length);
  }

  function drop(event: PointerEvent) {
    if (!dragged || event.pointerId !== pointer) return;
    pointer = undefined;
    dragged = undefined;
    send();
  }

  async function key(event: KeyboardEvent, name: string) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    if (!move(name, order.indexOf(name) + step)) return;
    send();
    // A row moved down is taken out and put back, which drops its focus.
    await tick();
    const row = [...(list?.children ?? [])].find((row) => (row as HTMLElement).dataset.name === name);
    row?.querySelector<HTMLElement>('.grip')?.focus();
  }
</script>

<div>
  <span class="label" id={id}>{label}</span>
  <ol
    class="figure-list"
    aria-labelledby={id}
    bind:this={list}
    onpointermove={drag}
    onpointerup={drop}
    onpointercancel={drop}
    onlostpointercapture={drop}
  >
    {#each order.map(id => byId.get(id)).filter(item => item !== undefined) as item (item.id)}
      <li data-name={item.id} class={{ dragged: dragged === item.id }}>
        <label>
          <input
            type="checkbox"
            name={field}
            value={item.id}
            checked={on.includes(item.id)}
            disabled={on.length === 1 && on.includes(item.id)}
            onchange={() => toggle(item.id)}
          />
          <span>{item.label}</span>
          <span class="value">{item.value}</span>
        </label>
        <Button
          type="button"
          variant="grip"
          aria-label={item.moveLabel}
          onpointerdown={(event) => grab(event, item.id)}
          onkeydown={(event) => key(event, item.id)}
        >
          <Icon name="grip" />
        </Button>
      </li>
    {/each}
  </ol>
  {#if on.length === 1}<input type="hidden" name={field} value={on[0]} />{/if}
  <p class="hint">{hint}</p>
</div>
