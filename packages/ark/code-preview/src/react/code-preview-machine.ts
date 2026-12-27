import { createMachine, type PropFn, type Service } from "@zag-js/core"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import * as codePreview from "../core"

export interface CodePreviewSchema {
  props: codePreview.Props
  context: codePreview.State
  refs: { controller: codePreview.Controller }
  state: "idle"
  effect: "cleanup"
  event: { type: string }
}

export type CodePreviewService = Service<CodePreviewSchema>

const propsOf = (prop: PropFn<CodePreviewSchema>) =>
  Object.fromEntries(codePreview.props.map((key) => [key, prop(key)])) as unknown as codePreview.Props

export const machine = createMachine<CodePreviewSchema>({
  initialState: () => "idle",

  context({ bindable, prop }) {
    const initial = codePreview.getInitialState({ defaultOpen: prop("defaultOpen") })
    return {
      open: bindable(() => ({ defaultValue: initial.open })),
      theme: bindable(() => ({ defaultValue: initial.theme })),
      previewDir: bindable(() => ({ defaultValue: initial.previewDir })),
      copied: bindable(() => ({ defaultValue: initial.copied })),
      width: bindable(() => ({ defaultValue: initial.width })),
      percent: bindable(() => ({ defaultValue: initial.percent })),
      dragging: bindable(() => ({ defaultValue: initial.dragging })),
    }
  },

  refs() {
    return { controller: codePreview.createCodePreview() }
  },

  effects: ["cleanup"],

  states: { idle: {} },

  implementations: {
    effects: {
      cleanup:
        ({ refs }) =>
        () =>
          refs.get("controller").destroy(),
    },
  },
})

export function connect<T extends PropTypes>(
  service: CodePreviewService,
  normalize: NormalizeProps<T>,
): codePreview.Api<T> {
  const { refs, prop, context } = service
  const state: codePreview.State = {
    open: context.get("open"),
    theme: context.get("theme"),
    previewDir: context.get("previewDir"),
    copied: context.get("copied"),
    width: context.get("width"),
    percent: context.get("percent"),
    dragging: context.get("dragging"),
  }

  function setState(patch: Partial<codePreview.State>) {
    for (const key of Object.keys(patch) as (keyof codePreview.State)[]) context.set(key, patch[key] as never)
  }

  return refs.get("controller").connect(propsOf(prop), state, setState, normalize)
}
