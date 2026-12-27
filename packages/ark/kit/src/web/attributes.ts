import type { AnyRecord } from "../core/types"

/**
 * How an attribute becomes a prop. `Boolean` is true when the attribute is present, except for `"false"`. A function
 * parses anything else, such as a comma-separated list.
 */
export type AttributeType = StringConstructor | BooleanConstructor | NumberConstructor | ((value: string) => unknown)

export type Attributes = Record<string, AttributeType>

export const attributeName = (prop: string) => prop.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)

function parse(type: AttributeType, value: string) {
  if (type === Boolean) return value !== "false"
  if (type === Number) return value.trim() === "" || Number.isNaN(Number(value)) ? undefined : Number(value)
  return (type as (value: string) => unknown)(value)
}

/** The props of an element: what was last set, the property or the attribute. */
export class ElementProps {
  readonly #element: HTMLElement
  readonly #attributes: Attributes
  readonly #set = new Map<string, unknown>()

  constructor(element: HTMLElement, attributes: Attributes) {
    this.#element = element
    this.#attributes = attributes
  }

  get(key: string) {
    if (this.#set.has(key)) return this.#set.get(key)
    const type = Object.hasOwn(this.#attributes, key) ? this.#attributes[key] : undefined
    const value = type && this.#element.getAttribute(attributeName(key))
    return type && typeof value === "string" ? parse(type, value) : undefined
  }

  set(key: string, value: unknown) {
    if (value === undefined) this.#set.delete(key)
    else this.#set.set(key, value)
  }

  /** The attribute changed after the property was set, so it wins. */
  attributeChanged(name: string) {
    for (const key of this.#set.keys()) if (attributeName(key) === name) this.#set.delete(key)
  }

  pick(keys: readonly string[]) {
    const picked: AnyRecord = {}
    for (const key of keys) {
      const value = this.get(key)
      if (value !== undefined) picked[key] = value
    }
    return picked
  }
}
