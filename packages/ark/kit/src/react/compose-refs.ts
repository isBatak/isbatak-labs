import type { Ref, RefCallback } from "react"

export type PossibleRef = Ref<any> | undefined

export function composeRefs(refs: readonly PossibleRef[]): RefCallback<any> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === "function") return ref(node) ?? (() => ref(null))
      if (ref) ref.current = node
      return () => {
        if (ref) ref.current = null
      }
    })
    return () => cleanups.forEach((cleanup) => cleanup())
  }
}
