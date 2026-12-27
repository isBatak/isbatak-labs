import { createMachine, type PropFn, type Service } from "@zag-js/core"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import * as searchInput from "../core"

export interface SearchInputSchema {
  props: searchInput.Props
  context: searchInput.State
  state: "idle"
  event: { type: string }
}

export type SearchInputService = Service<SearchInputSchema>

const propsOf = (prop: PropFn<SearchInputSchema>) =>
  Object.fromEntries(searchInput.props.map((key) => [key, prop(key)])) as unknown as searchInput.Props

export const machine = createMachine<SearchInputSchema>({
  initialState: () => "idle",

  context({ bindable, prop }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue") ?? "",
        value: prop("value"),
        onChange: (value) => prop("onValueChange")?.({ value }),
      })),
    }
  },

  states: { idle: {} },
})

export function connect<T extends PropTypes>(
  service: SearchInputService,
  normalize: NormalizeProps<T>,
): searchInput.Api<T> {
  const { context, prop } = service
  const value = context.get("value")

  return searchInput.connect(
    { ...propsOf(prop), value, onValueChange: (details) => context.set("value", details.value) },
    { value },
    () => {},
    normalize,
  )
}
