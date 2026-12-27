import { normalizeProps as zagNormalizeProps } from "@zag-js/solid"
import { createNormalizer } from "@zag-js/types"
import type { AnyRecord } from "../core/types"

const enumerated = ["contentEditable", "draggable", "spellCheck"]

/** Solid drops a `false` attribute, but `draggable`, `spellcheck` and `contenteditable` need the word. */
export const normalizeProps = createNormalizer((props) => {
  const normalized = (zagNormalizeProps.element as (props: AnyRecord) => AnyRecord)(props)
  for (const key of enumerated) if (typeof normalized[key] === "boolean") normalized[key] = String(normalized[key])
  delete normalized.suppressContentEditableWarning
  return normalized
}) as typeof zagNormalizeProps
