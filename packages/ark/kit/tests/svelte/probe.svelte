<script lang="ts">
  let { read }: { read: () => () => unknown } = $props()
  // svelte-ignore state_referenced_locally
  const value = read()
</script>

<i>{String(value())}</i>
