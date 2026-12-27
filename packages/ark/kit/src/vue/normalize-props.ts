import { createNormalizer } from "@zag-js/types"
import { normalizeProps as zagNormalizeProps } from "@zag-js/vue"
import type { AnyRecord } from "../core/types"

/** Zag's `normalizeProps`, without a React-only prop it would write as an attribute. */
export const normalizeProps = createNormalizer((props) => {
  const { suppressContentEditableWarning: _, ...rest } = props as AnyRecord
  return (zagNormalizeProps.element as (props: AnyRecord) => AnyRecord)(rest)
}) as typeof zagNormalizeProps
