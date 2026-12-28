<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import type { FocusTrapOptions } from "@zag-js/dom-query/focus-trap"

  export type FocusTrapProps = HTMLArkProps<"div"> &
    Pick<
      FocusTrapOptions,
      | "fallbackFocus"
      | "initialFocus"
      | "onActivate"
      | "onDeactivate"
      | "persistentElements"
      | "returnFocusOnDeactivate"
      | "setReturnFocus"
    > & {
      /** Whether focus can leave. */
      disabled?: boolean | undefined
    }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { trapFocus } from "@zag-js/dom-query/focus-trap"

  let {
    ref = $bindable(null),
    disabled,
    fallbackFocus,
    initialFocus,
    onActivate,
    onDeactivate,
    persistentElements,
    returnFocusOnDeactivate,
    setReturnFocus,
    ...props
  }: FocusTrapProps = $props()

  let element = $state<Element | null>(null)
  const options = $derived(
    Object.fromEntries(
      Object.entries({
        fallbackFocus,
        initialFocus,
        onActivate,
        onDeactivate,
        persistentElements,
        returnFocusOnDeactivate,
        setReturnFocus,
      }).filter(([, value]) => value !== undefined),
    ),
  )

  $effect(() => {
    if (!element || disabled) return
    const release = trapFocus(element as HTMLElement, options)
    return () => void release()
  })
</script>

<Ark
  as="div"
  bind:ref={
    () => ref,
    (node) => {
      element = node ?? null
      ref = node
    }
  }
  {...props}
/>
