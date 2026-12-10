import { ark } from "@ark-ui/react/factory"
import { mergeProps } from "@zag-js/react"
import type { ReactElement, ReactNode, Ref } from "react"
import type { PartPatch } from "./define-trait"
import type { AnyRecord, PartElement } from "./types"

export const capitalize = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)

export const pascal = (name: string) => name.split("-").map(capitalize).join("")

export function split(props: AnyRecord, keys: readonly PropertyKey[] = []) {
  const own: AnyRecord = {}
  const local: AnyRecord = {}
  for (const key in props) {
    ;(keys.includes(key) ? own : local)[key] = props[key]
  }
  return [own, local] as const
}

function composeRefs(refs: (Ref<any> | undefined)[]): Ref<any> | undefined {
  const defined = refs.filter((ref) => ref != null)
  if (defined.length < 2) return defined[0]
  return (node: unknown) => {
    const cleanups = defined.map((ref) => {
      if (typeof ref === "function") return ref(node)
      ;(ref as { current: unknown }).current = node
      return undefined
    })
    return () => {
      defined.forEach((ref, index) => {
        const cleanup = cleanups[index]
        if (typeof cleanup === "function") cleanup()
        else if (typeof ref === "function") ref(null)
        else (ref as { current: unknown }).current = null
      })
    }
  }
}

export function renderPart(
  api: AnyRecord,
  part: string,
  tag: PartElement,
  props: AnyRecord,
  local: AnyRecord,
  extra?: ReactNode,
  patches: readonly PartPatch[] = [],
) {
  if (patches.some((patch) => patch.unmount)) return null
  const name = capitalize(part)
  const Element = (typeof tag === "string" ? ark[tag] : tag) as (props: AnyRecord) => ReactElement
  let getProps = api[`get${name}Props`] as (props: AnyRecord) => AnyRecord
  for (const patch of patches) if (patch.getProps) getProps = patch.getProps
  const merged = mergeProps(getProps(props), ...patches.map((patch) => patch.props ?? {}), local)
  const ref = composeRefs([...patches.map((patch) => patch.ref), local.ref])
  if (ref) merged.ref = ref
  const state = api[`get${name}State`]?.(props)
  let element: ReactNode =
    extra === undefined ? (
      <Element {...merged} state={state} />
    ) : (
      <Element {...merged} state={state}>
        {extra}
        {local.children}
      </Element>
    )
  for (const patch of patches) if (patch.wrap) element = patch.wrap(element)
  return element as ReactElement
}
