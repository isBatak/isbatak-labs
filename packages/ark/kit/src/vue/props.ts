import { mergeProps } from "@zag-js/core"
import { computed, normalizeClass, normalizeStyle, type Prop } from "vue"
import type { AnyRecord } from "../core/types"

/** The boolean props of Zag's machines and their parts. None of them is a string elsewhere, so `""` means `true`. */
const zagBooleans = new Set(
  (
    "addOnPaste alignItemWithTrigger allowCustomValue allowDrop allowDuplicates allowMouseDrag allowMouseWheel " +
    "allowOutOfRange allowOutsideDaySelection allowOverflow allowUnavailableInRange autoFill autoFocus autoHighlight " +
    "autoPlay autoScroll autoSize autoStart autoSubmit checked closable closeOnClick closeOnEscape closeOnSelect " +
    "collapsible copied countdown current defaultChecked defaultOpen defaultPlaying defaultPressed defaultVisible " +
    "deselectable directory dirty disableClick disableClickTrigger disableHoverTrigger disablePointerLeaveClose " +
    "disabled disallowSelectAll dismissable draggable editable excavate expandOnClick fixOnBlur fixedCropArea " +
    "fixedWeeks focusInputOnChange focusOnHover focusable focusableWhenDisabled gamut hiddenUntilFound hideTimeZone " +
    "highlightOnHover ignorePasswordManagers immediate inline interactive invalid keyboardNavigation lazyMount linear " +
    "loading lockAspectRatio loop loopFocus mask match modal multiple open openOnChange openOnClick openOnKeyPress " +
    "otp overlap pauseOnInteraction pauseOnPageIdle persistFocus persistRect playing present pressed " +
    "preventDragOnScroll preventInteraction previewOnHover readOnly required resizable respectAlpha reverse " +
    "rovingFocus selectOnHighlight shouldForceLeadingZeros showEmpty showWeekNumbers skipAnimationOnMount snapOnStep " +
    "snapToSequentialPoints spinOnPress submitOnSelect touched typeahead unmountOnExit virtualFocus visible"
  ).split(" "),
)

const anyType = [Boolean, String, Number, Object, Array, Function]

/**
 * Declares props by name, so Vue matches `default-value` to `defaultValue` and reads `<Item disabled>` as `true`. One
 * that is not passed stays `undefined`, booleans too, so the machine's own default applies.
 */
export function declareProps(keys: readonly string[], booleans: readonly string[] = []) {
  const declared: Record<string, Prop<any>> = {}
  for (const key of keys) {
    const type = zagBooleans.has(key) || booleans.includes(key) ? anyType : null
    declared[key] = { type, default: undefined }
  }
  return declared
}

const isListener = (key: string) => /^on[A-Z]/.test(key)

/** Vue passes an array when a listener is added twice, such as by `@open-change` next to `v-bind`. */
type Listener = (...args: unknown[]) => unknown

function callable(value: unknown) {
  if (!Array.isArray(value)) return value
  return (...args: unknown[]) => {
    for (const listener of value) listener?.(...args)
  }
}

/** The listed props that are set, or all of them without a list. */
export function pick(props: AnyRecord, keys: readonly string[] = Object.keys(props)) {
  const picked: AnyRecord = {}
  for (const key of keys) {
    const value = props[key]
    if (value !== undefined) picked[key] = isListener(key) ? callable(value) : value
  }
  return picked
}

const isPlain = (value: unknown): value is AnyRecord =>
  typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype

const maxDepth = 3

/** A copy of a plain object, to tell later whether its content changed, also in place. Deeper levels go by identity. */
const snapshot = (value: unknown, depth = maxDepth): unknown =>
  depth && isPlain(value)
    ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, snapshot(entry, depth - 1)]))
    : value

function isSame(a: unknown, b: unknown, depth = maxDepth): boolean {
  if (Object.is(a, b)) return true
  if (!depth || !isPlain(a) || !isPlain(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && isSame(a[key], b[key], depth - 1))
}

/**
 * The props, where a value changes only with its content, and a listener never does but calls the latest one. A parent
 * passes a new object for an inline `:positioning="{ gutter: 2 }"` on every render. When that counted as a change, a
 * menu would render its submenu, whose props the menu's api reads, which would render the menu again.
 */
export function useStableProps(source: () => AnyRecord) {
  const listeners: Record<string, Listener> = {}
  let copies: AnyRecord = {}
  return computed<AnyRecord>((previous) => {
    const latest = source()
    const next: AnyRecord = {}
    const nextCopies: AnyRecord = {}
    let changed = !previous
    for (const key of Object.keys(latest)) {
      const value = latest[key]
      if (value === undefined) continue
      if (isListener(key)) {
        listeners[key] ??= (...args) => (callable(source()[key]) as Listener | undefined)?.(...args)
        next[key] = listeners[key]
        if (!previous || !(key in previous)) changed = true
      } else if (previous && key in previous && isSame(copies[key], value)) {
        next[key] = previous[key]
        nextCopies[key] = copies[key]
      } else {
        next[key] = value
        nextCopies[key] = snapshot(value)
        changed = true
      }
    }
    copies = nextCopies
    return !previous || changed || Object.keys(previous).some((key) => !(key in next)) ? next : previous
  })
}

/** The listed props as getters, so each one is read where it is used. */
export function view(source: () => AnyRecord, keys: readonly string[]) {
  const viewed: AnyRecord = {}
  for (const key of keys) Object.defineProperty(viewed, key, { enumerable: true, get: () => source()[key] })
  return viewed
}

export const mergeInput = mergeProps as (...sources: AnyRecord[]) => AnyRecord

/** Merges props for an element. The last source wins, its listeners run first, and classes and styles add up. */
export function mergeElementProps(...sources: (AnyRecord | undefined)[]) {
  const merged: AnyRecord = {}
  for (const source of sources) {
    for (const key in source) {
      const value = source[key]
      if (value === undefined) continue
      if (key === "class") merged.class = normalizeClass([merged.class, value])
      else if (key === "style") merged.style = normalizeStyle([merged.style, value])
      else if (/^on[^a-z]/.test(key) && merged[key]) merged[key] = [value, merged[key]].flat()
      else merged[key] = value
    }
  }
  return merged
}
