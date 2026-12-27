import { useMachine } from "@zag-js/vue"
import { computed, type ComputedRef, onBeforeUnmount, onMounted, useId, watch } from "vue"
import type { ControllerPrimitive, MachinePrimitive, Primitive } from "../core/define-primitive"
import type { AnyRecord } from "../core/types"
import type { Scope } from "./define-trait"
import { normalizeProps } from "./normalize-props"

export type UseScope = (own: () => AnyRecord) => Scope<AnyRecord>

function machineHook(primitive: MachinePrimitive): UseScope {
  return function useMachineScope(own) {
    const id = useId()
    const service = useMachine(
      primitive.machine,
      computed(() => ({ id, ...own() })),
    )
    return { api: computed(() => primitive.connect(service, normalizeProps) as AnyRecord), service }
  }
}

function controllerHook(primitive: ControllerPrimitive): UseScope {
  return function useControllerScope(own) {
    const id = useId()
    const props: ComputedRef<AnyRecord> = computed(() => ({ id, ...own() }))
    const controller = primitive.create()
    let unmount: (() => void) | void
    onMounted(() => {
      unmount = controller.mount?.(() => props.value)
      controller.sync?.(props.value)
    })
    watch(props, (latest) => controller.sync?.(latest), { flush: "post" })
    onBeforeUnmount(() => unmount?.())
    return { api: computed(() => controller.connect(props.value, normalizeProps) as AnyRecord), service: controller }
  }
}

export function scopesOf(primitive: Primitive): { useScope: UseScope; standalone: Scope<AnyRecord> | undefined } {
  if ("machine" in primitive) {
    const api = primitive.standalone && (primitive.connect(undefined as never, normalizeProps) as AnyRecord)
    return {
      useScope: machineHook(primitive),
      standalone: api ? { api: computed(() => api), service: undefined } : undefined,
    }
  }
  if ("create" in primitive) return { useScope: controllerHook(primitive), standalone: undefined }
  const api = primitive.connect(normalizeProps) as AnyRecord
  const scope = { api: computed(() => api), service: undefined }
  return { useScope: () => scope, standalone: scope }
}
