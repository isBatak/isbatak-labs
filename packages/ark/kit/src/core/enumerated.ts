import type { AnyRecord } from "./types"

const enumerated = ["contentEditable", "draggable", "spellCheck"]

/** Writes `draggable`, `spellcheck` and `contenteditable` as words: as booleans, a `false` drops the attribute. */
export function spellEnumerated(props: AnyRecord) {
  for (const name of enumerated) {
    for (const key of [name, name.toLowerCase()]) if (typeof props[key] === "boolean") props[key] = String(props[key])
  }
  return props
}
