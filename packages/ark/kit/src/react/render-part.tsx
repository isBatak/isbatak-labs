import { mergeProps } from "@zag-js/react"
import type { ReactElement, ReactNode } from "react"
import { useComposedRefs } from "./use-composed-refs"
import type { PartPatch } from "./define-trait"
import { ark } from "./factory"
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

export function useRenderedPart(
  api: AnyRecord,
  part: string,
  tag: PartElement,
  props: AnyRecord,
  local: AnyRecord,
  extra?: ReactNode,
  patches: readonly PartPatch[] = [],
) {
  const ref = useComposedRefs(...patches.map((patch) => patch.ref), local.ref)
  if (patches.some((patch) => patch.unmount)) return null
  const name = capitalize(part)
  const Element = (typeof tag === "string" ? ark[tag] : tag) as unknown as (props: AnyRecord) => ReactElement
  let getProps = api[`get${name}Props`] as (props: AnyRecord) => AnyRecord
  for (const patch of patches) if (patch.getProps) getProps = patch.getProps
  const merged = mergeProps(getProps(props), ...patches.map((patch) => patch.props ?? {}), local)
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
