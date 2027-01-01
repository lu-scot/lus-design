<script lang="ts">
  let { locale }: { locale: string } = $props();

  const MINUTE = 60_000;
  const format = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short' }));
  let now = $state(Date.now());

  $effect(() => {
    const timer = setTimeout(() => (now = Date.now()), MINUTE - (now % MINUTE));
    return () => clearTimeout(timer);
  });
</script>

<!-- A phone stops the timer while the page is in the background. -->
<svelte:document onvisibilitychange={() => (now = Date.now())} />
<time class="clock" datetime={new Date(now).toISOString()}>{format.format(now)}</time>
