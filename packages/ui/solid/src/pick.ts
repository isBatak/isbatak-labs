import { omit } from "solid-js"

/** The listed props, each read where it is used. */
export function pick<T extends object, K extends PropertyKey>(props: T, keys: readonly K[]) {
  const listed = new Set<PropertyKey>(keys)
  return omit(props, ((key: PropertyKey) => !listed.has(key)) as never) as unknown as Pick<T, K & keyof T>
}
