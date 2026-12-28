import { callbacksOf, modelsOf, readUpdate } from "../core/model"
import type { AnyRecord } from "../core/types"

/**
 * `v-model` for a primitive: every prop with a `default` counterpart, such as `open` and `defaultOpen`, works as
 * `v-model:open`. Plain `v-model` is `model`, or the first of `checked`, `pressed` and `value`.
 */
export function createModel(keys: readonly string[], model?: string) {
  const models = modelsOf(keys)
  const callbacks = callbacksOf(keys)
  const main = model ?? ["checked", "pressed", "value"].find((key) => models.includes(key))
  const updates = models.map((key) => [key, `onUpdate:${key}`] as const)
  if (main) updates.push([main, "onUpdate:modelValue"])

  return {
    keys: [...(main ? ["modelValue"] : []), ...updates.map(([, listener]) => listener)],
    /** Adds `modelValue` to the machine's props, and calls the `update:` listeners from its callbacks. */
    apply(props: AnyRecord, given: AnyRecord) {
      if (main && given.modelValue !== undefined) props[main] ??= given.modelValue
      const listeners = updates.filter(([, listener]) => given[listener])
      if (!listeners.length) return props
      for (const callback of callbacks) {
        const own = props[callback]
        props[callback] = (details: unknown, ...rest: unknown[]) => {
          own?.(details, ...rest)
          for (const [key, listener] of listeners) {
            const update = readUpdate(key, callback, details, callbacks)
            if (update) for (const listen of [given[listener]].flat()) listen(update.value)
          }
        }
      }
      return props
    },
  }
}
