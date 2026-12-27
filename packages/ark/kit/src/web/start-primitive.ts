import { VanillaMachine } from "@zag-js/vanilla"
import type { Primitive } from "../core/define-primitive"
import type { AnyRecord } from "../core/types"
import { normalizeProps } from "./normalize-props"

/** A running primitive. */
export interface Running {
  readonly api: AnyRecord
  readonly service: unknown
  /** Starts it, once its parts are in place. */
  start: () => void
  /** Its props may have changed. */
  refresh: () => void
  stop: () => void
}

export function startPrimitive(primitive: Primitive, props: () => AnyRecord, onChange: () => void): Running {
  if ("machine" in primitive) {
    const machine = new VanillaMachine(primitive.machine, props as never)
    machine.subscribe(onChange)
    return {
      get api() {
        return primitive.connect(machine.service, normalizeProps) as AnyRecord
      },
      get service() {
        return machine.service
      },
      start: () => machine.start(),
      refresh: () => machine.updateProps({}),
      stop: () => machine.stop(),
    }
  }
  if ("create" in primitive) {
    const controller = primitive.create()
    let unmount: (() => void) | void
    return {
      get api() {
        return controller.connect(props(), normalizeProps) as AnyRecord
      },
      service: controller,
      start() {
        unmount = controller.mount?.(props)
      },
      refresh() {
        controller.sync?.(props())
        onChange()
      },
      stop: () => unmount?.(),
    }
  }
  return {
    get api() {
      return primitive.connect(normalizeProps) as AnyRecord
    },
    service: undefined,
    start() {},
    refresh: onChange,
    stop() {},
  }
}
