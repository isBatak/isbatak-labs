import * as masonry from "@isbatak/zag-masonry"
import { createMachine, type PropFn, type Service } from "@zag-js/core"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

export interface MasonrySchema {
  props: masonry.Props
  context: { layout: masonry.Layout | null }
  refs: { controller: masonry.Controller }
  state: "idle"
  action: "reflow"
  effect: "trackLayout"
  event: { type: string }
}

export type MasonryService = Service<MasonrySchema>

const propsOf = (prop: PropFn<MasonrySchema>) =>
  Object.fromEntries(masonry.props.map((key) => [key, prop(key)])) as unknown as masonry.Props

export const machine = createMachine<MasonrySchema>({
  initialState: () => "idle",

  context({ bindable }) {
    return {
      layout: bindable<masonry.Layout | null>(() => ({ defaultValue: null })),
    }
  },

  refs() {
    return { controller: masonry.createMasonry() }
  },

  effects: ["trackLayout"],

  watch({ track, prop, action }) {
    track([() => prop("sequential"), () => prop("columns"), () => prop("minColumnWidth"), () => prop("gap")], () => {
      action(["reflow"])
    })
  },

  states: { idle: {} },

  implementations: {
    actions: {
      reflow: ({ refs }) => refs.get("controller").reflow(),
    },
    effects: {
      trackLayout: ({ refs, prop, context }) =>
        refs.get("controller").mount(
          () => propsOf(prop),
          (layout) => context.set("layout", layout),
        ),
    },
  },
})

export function connect<T extends PropTypes>(service: MasonryService, normalize: NormalizeProps<T>): masonry.Api<T> {
  const { refs, prop, context } = service
  return refs.get("controller").connect(propsOf(prop), context.get("layout"), normalize)
}
