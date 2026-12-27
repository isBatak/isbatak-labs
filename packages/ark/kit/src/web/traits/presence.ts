import * as machine from "@zag-js/presence"
import { VanillaMachine } from "@zag-js/vanilla"
import type { AnyRecord } from "../../core/types"
import { defineTrait } from "../define-trait"
import { normalizeProps } from "../normalize-props"

export interface PresenceOptions {
  /** The parts that animate in and out, each for as long as its own animation. */
  parts: string | readonly string[]
  /** Reads whether a part is open from the api and the part's own props. Defaults to `api.open`. */
  present?: ((api: any, props: AnyRecord) => boolean) | undefined
}

/**
 * Keeps a part visible until its exit animation ends, then sets `hidden`. Style the animations with
 * `[data-state=open]` and `[data-state=closed]`. The element stays in the page either way.
 */
export function presence({ parts, present = (api) => Boolean(api.open) }: PresenceOptions) {
  const names = typeof parts === "string" ? [parts] : parts
  return defineTrait({
    name: "presence",
    setup(root) {
      const elements = new Map<HTMLElement, { update: (open: boolean) => boolean; stop: () => void }>()

      function track(element: HTMLElement, initial: boolean) {
        let wanted = initial
        const service = new VanillaMachine(machine.machine, () => ({ present: wanted }))
        const isPresent = () => machine.connect(service.service, normalizeProps).present
        let shown = isPresent()
        service.subscribe(() => {
          if (shown === isPresent()) return
          shown = isPresent()
          root.update()
        })
        service.start()
        machine.connect(service.service, normalizeProps).setNode(element)
        return {
          update(open: boolean) {
            if (open !== wanted) {
              wanted = open
              service.updateProps({})
            }
            return open || isPresent()
          },
          stop: () => service.stop(),
        }
      }

      return {
        part(name, { element, props }) {
          if (!names.includes(name)) return undefined
          const open = present(root.api, props)
          let tracked = elements.get(element)
          if (!tracked) elements.set(element, (tracked = track(element, open)))
          return { props: { hidden: !tracked.update(open), "data-state": open ? "open" : "closed" } }
        },
        release(element) {
          elements.get(element)?.stop()
          elements.delete(element)
        },
        stop() {
          for (const tracked of elements.values()) tracked.stop()
          elements.clear()
        },
      }
    },
  })
}
