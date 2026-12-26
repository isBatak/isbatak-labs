import { useRef } from "react"
import { composeRefs, type PossibleRef } from "./compose-refs"

/** One ref for several, which stays the same while they do. */
export function useComposedRefs(...refs: PossibleRef[]): PossibleRef {
  const defined = refs.filter((ref) => ref != null)
  const last = useRef<{ refs: PossibleRef[]; ref: PossibleRef } | undefined>(undefined)
  const same =
    last.current?.refs.length === defined.length && defined.every((ref, index) => ref === last.current?.refs[index])
  if (!same) last.current = { refs: defined, ref: defined.length < 2 ? defined[0] : composeRefs(defined) }
  return last.current?.ref
}
