import { normalizeProps, useMachine } from "@zag-js/svelte"
import { onMount, untrack } from "svelte"
import type { ControllerPrimitive, MachinePrimitive, Primitive } from "../core/define-primitive.js"
import type { AnyRecord } from "../core/types.js"
import type { Scope } from "./define-trait.js"

export type UseScope = (own: () => AnyRecord) => Scope<AnyRecord>

function machineHook(primitive: MachinePrimitive): UseScope {
  return function useMachineScope(own) {
    const service = useMachine(primitive.machine, own as () => any)
    const api = $derived(primitive.connect(service, normalizeProps) as AnyRecord)
    return {
      get api() {
        return api
      },
      service,
    }
  }
}

function controllerHook(primitive: ControllerPrimitive): UseScope {
  return function useControllerScope(own) {
    const props = $derived(own())
    const controller = primitive.create()
    const api = $derived(controller.connect(props, normalizeProps) as AnyRecord)
    onMount(() => controller.mount?.(() => props))
    $effect(() => {
      const latest = props
      untrack(() => controller.sync?.(latest))
    })
    return {
      get api() {
        return api
      },
      service: controller,
    }
  }
}

export function scopesOf(primitive: Primitive): { useScope: UseScope; standalone: Scope<AnyRecord> | undefined } {
  if ("machine" in primitive) {
    const api = primitive.standalone && (primitive.connect(undefined as never, normalizeProps) as AnyRecord)
    return { useScope: machineHook(primitive), standalone: api ? { api, service: undefined } : undefined }
  }
  if ("create" in primitive) return { useScope: controllerHook(primitive), standalone: undefined }
  const scope = { api: primitive.connect(normalizeProps) as AnyRecord, service: undefined }
  return { useScope: () => scope, standalone: scope }
}
