<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type RadioIndicatorProps = HTMLArkProps<"div">

  interface IndicatorBox {
    left: number
    top: number
    width: number
    height: number
    instant: boolean
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
  import { mergeProps } from "@zag-js/svelte"
  import { untrack } from "svelte"
  import { attachments } from "../../utils/attachments"
  import { RadioGroup } from "./radio-group-parts.svelte"

  let { ref = $bindable(null), ...props }: RadioIndicatorProps = $props()

  const group = RadioGroup.useContext()
  if (!group) throw new Error("The indicator must be inside a radio group")

  let box = $state.raw<IndicatorBox | null>(null)
  let placed = false
  const value = $derived(group.api.value)

  $effect(() => {
    const root = value === null ? undefined : ref?.closest<HTMLElement>("[data-radio-group-root]")
    const item = root?.querySelector<HTMLElement>("[data-radio-group-item][data-state=checked]")
    if (!root || !item) {
      placed = false
      box = null
      return
    }
    const measure = (instant: boolean) => {
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = item
      const same = box?.left === left && box.top === top && box.width === width && box.height === height
      if (!same) box = { left, top, width, height, instant }
    }
    untrack(() => measure(!placed))
    placed = true
    const stopItem = resizeObserverBorderBox.observe(item, () => measure(true))
    const stopRoot = resizeObserverBorderBox.observe(root, () => measure(true))
    return () => {
      stopItem()
      stopRoot()
    }
  })

  const rootState = $derived(group.api.getRootState())
  const indicatorProps = $derived(
    mergeProps(
      {
        "data-radio-group-indicator": "",
        "data-orientation": rootState.orientation,
        "data-disabled": rootState.disabled ? "" : undefined,
        "data-instant": box?.instant ? "" : undefined,
        hidden: !box,
        style: {
          position: "absolute",
          left: "var(--left)",
          top: "var(--top)",
          ...(box && {
            "--left": `${box.left}px`,
            "--top": `${box.top}px`,
            "--width": `${box.width}px`,
            "--height": `${box.height}px`,
          }),
        },
      },
      props,
    ),
  )
</script>

<Ark as="div" bind:ref {...indicatorProps} {...attachments(props)} />
