import { mergeProps } from "@zag-js/react"
import { type ReactElement, type ReactNode, useRef } from "react"
import { composeRefs, type PossibleRef } from "./compose-refs"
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

function usePartRef(refs: PossibleRef[]): PossibleRef {
  const defined = refs.filter((ref) => ref != null)
  const last = useRef<{ refs: PossibleRef[]; ref: PossibleRef } | undefined>(undefined)
  const same =
    last.current?.refs.length === defined.length && defined.every((ref, index) => ref === last.current?.refs[index])
  if (!same) last.current = { refs: defined, ref: defined.length < 2 ? defined[0] : composeRefs(defined) }
  return last.current?.ref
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
  const ref = usePartRef([...patches.map((patch) => patch.ref), local.ref])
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
