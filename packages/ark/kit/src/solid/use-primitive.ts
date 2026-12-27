import { useMachine } from "@zag-js/solid"
import { type Accessor, createEffect, createMemo, createUniqueId, onSettled, untrack } from "solid-js"
import type { ControllerPrimitive, MachinePrimitive, Primitive } from "../core/define-primitive"
import type { AnyRecord } from "../core/types"
import type { Scope } from "./define-trait"
import { normalizeProps } from "./normalize-props"

export type UseScope = (own: Accessor<AnyRecord>) => Scope<AnyRecord>

function machineHook(primitive: MachinePrimitive): UseScope {
  return function useMachineScope(own) {
    const id = createUniqueId()
    const service = useMachine(primitive.machine, () => ({ id, ...own() }))
    return { api: createMemo(() => primitive.connect(service, normalizeProps) as AnyRecord), service }
  }
}

function controllerHook(primitive: ControllerPrimitive): UseScope {
  return function useControllerScope(own) {
    const id = createUniqueId()
    const props = createMemo<AnyRecord>(() => ({ id, ...own() }))
    const controller = primitive.create()
    createEffect(props, (latest) => void controller.sync?.(latest))
    onSettled(() => controller.mount?.(() => untrack(props)))
    return { api: createMemo(() => controller.connect(props(), normalizeProps) as AnyRecord), service: controller }
  }
}

export function scopesOf(primitive: Primitive): { useScope: UseScope; standalone: Scope<AnyRecord> | undefined } {
  if ("machine" in primitive) {
    const api = primitive.standalone && (primitive.connect(undefined as never, normalizeProps) as AnyRecord)
    return {
      useScope: machineHook(primitive),
      standalone: api ? { api: () => api, service: undefined } : undefined,
    }
  }
  if ("create" in primitive) return { useScope: controllerHook(primitive), standalone: undefined }
  const api = primitive.connect(normalizeProps) as AnyRecord
  const scope = { api: () => api, service: undefined }
  return { useScope: () => scope, standalone: scope }
}
