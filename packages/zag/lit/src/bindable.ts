import type { Bindable, BindableFn, BindableParams } from "@zag-js/core"

export function createBindable(notify: VoidFunction, cleanup: (dispose: VoidFunction) => void): BindableFn {
  function bindable<T>(props: () => BindableParams<T>): Bindable<T> {
    const options = props()
    const initial = options.value ?? options.defaultValue
    let current = initial as T
    const equal = options.isEqual ?? Object.is
    const controlled = () => props().value !== undefined
    const get = () => (controlled() ? (props().value as T) : current)

    return {
      get,
      hash(value) {
        return props().hash?.(value) ?? String(value)
      },
      initial,
      invoke(next, previous) {
        props().onChange?.(next, previous)
      },
      ref: {
        get value() {
          return current
        },
      },
      set(value) {
        const previous = get()
        const next = typeof value === "function" ? (value as (previous: T) => T)(previous) : value
        if (!controlled() && !Object.is(current, next)) {
          current = next
          notify()
        }
        if (!equal(next, previous)) props().onChange?.(next, previous)
      },
    }
  }

  bindable.cleanup = cleanup
  bindable.ref = <T>(initial: T) => {
    let value = initial
    return {
      get: () => value,
      set: (next: T) => {
        value = next
      },
    }
  }

  return bindable
}
