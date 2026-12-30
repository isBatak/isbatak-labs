import type { DateValue } from "@zag-js/date-picker"

/**
 * Turns the typed dates into a value for the picker. A range whose end is typed first has no start yet, which the
 * picker can't hold, so the end waits here until the start is typed. Returns `undefined` until then.
 */
export function createTypedValue() {
  let pendingEnd: DateValue | undefined
  return (typed: (DateValue | undefined)[]): DateValue[] | undefined => {
    const [start, end] = typed
    if (!start && end) {
      pendingEnd = end
      return undefined
    }
    const value = start && !end && pendingEnd ? [start, pendingEnd] : typed.filter((date) => date !== undefined)
    pendingEnd = undefined
    return value
  }
}
