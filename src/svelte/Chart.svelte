<script lang="ts">
  import { indexAt, path, range, type Values } from './chart';
  interface Line {
    label: string;
    /** Takes the place of the label in a narrow block. */
    sign?: string;
    values: Values;
  }

  let {
    lines,
    times,
    format,
    fromZero = false,
    least,
    slots,
    time,
    empty
  }: {
    lines: Line[];
    times: number[];
    format: (value: number) => string;
    fromZero?: boolean;
    /** The smallest difference the height of the chart stands for. */
    least: number;
    slots: number;
    time: (value: number) => string;
    empty: string;
  } = $props();

  let pointed = $state<number | null>(null);

  const scale = $derived(range(lines.map((line) => line.values), fromZero, least));
  /** The sample under the pointer, or the newest. */
  const index = $derived(pointed === null ? times.length - 1 : indexAt(pointed, times.length, slots));

  function point(event: PointerEvent) {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    pointed = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  }

  function shown(values: Values): string {
    const value = index === null ? null : (values[index + values.length - times.length] ?? null);
    return value === null ? '–' : format(value);
  }
</script>

<dl class="legend">
  {#each lines as line, i}
    <div class="line-{i}">
      <dt class={{ signed: line.sign }}>
        <span>{line.label}</span>
        {#if line.sign}<span class="sign" aria-hidden="true">{line.sign}</span>{/if}
      </dt>
      <dd>{shown(line.values)}</dd>
    </div>
  {/each}
</dl>
{#if lines.some((line) => line.values.some((value) => value !== null))}
  <div
    class="plot"
    aria-hidden="true"
    onpointermove={point}
    onpointerdown={point}
    onpointerleave={() => (pointed = null)}
    onpointercancel={() => (pointed = null)}
  >
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      {#each lines as line, i}
        {#if i === 0}<path class="area" d={path(line.values, scale, slots, true)} />{/if}
        <path class="line line-{i}" d={path(line.values, scale, slots, false)} />
      {/each}
    </svg>
    {#if pointed !== null && index !== null}
      <span class="cursor" style="left:{pointed * 100}%"></span>
      <span class="moment">{time(times[index]!)}</span>
    {/if}
  </div>
{:else}
  <p class="no-samples">{empty}</p>
{/if}
