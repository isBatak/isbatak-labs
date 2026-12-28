import type { ComponentPublicInstance } from "vue"

/** The element behind a template ref, which is the instance when the ref is on a component. */
export function elementOf(target: Element | ComponentPublicInstance | null) {
  const node = target && "$el" in target ? target.$el : target
  return node instanceof HTMLElement ? node : null
}
