import { createNormalizer } from "@zag-js/types"
import { normalizeProps as zagNormalizeProps } from "@zag-js/vanilla"
import { spellEnumerated } from "../core/enumerated"
import type { AnyRecord } from "../core/types"

/** Zag's `normalizeProps`, for an attribute that is `false` being removed. */
export const normalizeProps = createNormalizer((props) => {
  const normalized = (zagNormalizeProps.element as (props: AnyRecord) => AnyRecord)(props)
  delete normalized.suppresscontenteditablewarning
  return spellEnumerated(normalized)
}) as typeof zagNormalizeProps
