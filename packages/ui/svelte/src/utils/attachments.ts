import type { Attachment } from "svelte/attachments"

/**
 * The attachments in `props`, to spread next to the rest of a Panda split, which only copies string keys. Zag's styles
 * and `bind:ref` arrive as attachments when a component is rendered through `asChild`.
 */
export function attachments(props: object) {
  const found: Record<symbol, Attachment> = {}
  for (const symbol of Object.getOwnPropertySymbols(props)) found[symbol] = Reflect.get(props, symbol)
  return found
}
