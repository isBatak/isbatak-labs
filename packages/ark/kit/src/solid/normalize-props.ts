import { normalizeProps as zagNormalizeProps } from "@zag-js/solid"
import { createNormalizer } from "@zag-js/types"
import { spellEnumerated } from "../core/enumerated"
import type { AnyRecord } from "../core/types"

/** Zag's `normalizeProps`, for Solid dropping an attribute that is `false`. */
export const normalizeProps = createNormalizer((props) => {
  const normalized = (zagNormalizeProps.element as (props: AnyRecord) => AnyRecord)(props)
  delete normalized.suppressContentEditableWarning
  return spellEnumerated(normalized)
}) as typeof zagNormalizeProps
