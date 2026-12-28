import { capitalize } from "./names"
import type { AnyRecord } from "./types"

const isObject = (value: unknown): value is AnyRecord => typeof value === "object" && value !== null

/** The props with a `default` counterpart, such as `open` and `defaultOpen`, which a parent can bind. */
export const modelsOf = (keys: readonly string[]) => keys.filter((key) => keys.includes(`default${capitalize(key)}`))

/** The callbacks among a primitive's props. */
export const callbacksOf = (keys: readonly string[]) => keys.filter((key) => /^on[A-Z]/.test(key))

/** Reads the new value of `key` from what a callback was given, or `undefined` when it says nothing about it. */
export function readUpdate(key: string, callback: string, details: unknown, callbacks: readonly string[]) {
  const own = `on${capitalize(key)}Change`
  if (callbacks.includes(own)) {
    if (callback !== own) return undefined
    if (!isObject(details)) return { value: details }
    return { value: key in details ? details[key] : details.value }
  }
  return isObject(details) && key in details ? { value: details[key] } : undefined
}
