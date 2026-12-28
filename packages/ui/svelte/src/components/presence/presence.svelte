<script module lang="ts">
  import type { HTMLArkProps, UsePresenceProps } from "@isbatak/ark-kit/svelte"

  export type PresenceProps = HTMLArkProps<"div"> & UsePresenceProps
</script>

<script lang="ts">
  import { Ark, usePresence } from "@isbatak/ark-kit/svelte"

  let {
    ref = $bindable(null),
    immediate,
    lazyMount,
    onEnterComplete,
    onExitComplete,
    present,
    skipAnimationOnMount,
    unmountOnExit,
    ...props
  }: PresenceProps = $props()
  const presence = usePresence(() => ({
    immediate,
    lazyMount,
    onEnterComplete,
    onExitComplete,
    present,
    skipAnimationOnMount,
    unmountOnExit,
  }))
</script>

{#if !presence.unmounted}
  <Ark as="div" bind:ref {...presence.presenceProps} {...props} {@attach presence.ref} />
{/if}
