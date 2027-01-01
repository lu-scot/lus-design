<script lang="ts">
  let { message }: { message?: string } = $props();
</script>

<div class="toast-area" role="status">
  {#if message}<p class="toast">{message}</p>{/if}
</div>
