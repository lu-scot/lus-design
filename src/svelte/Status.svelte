<script lang="ts">
  let { state, label }: {
    state: 'running' | 'starting' | 'unhealthy' | 'stopped' | 'missing' | 'unknown';
    label: string;
  } = $props();
</script>

<span class={['dot', state]} title={label}>
  <span class="hidden">{label}</span>
</span>
