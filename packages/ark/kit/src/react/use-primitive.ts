import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useLayoutEffect, useRef } from "react"
import type { Controller, ControllerPrimitive, MachinePrimitive, Primitive } from "../core/define-primitive"
import type { Scope } from "./define-trait"
import type { AnyRecord } from "../core/types"

export type UseScope = (own: AnyRecord) => Scope<AnyRecord>

function machineHook(primitive: MachinePrimitive): UseScope {
  return function useMachineScope(own) {
    const id = useId()
    const service = useMachine(primitive.machine, { id, ...own })
    return { api: primitive.connect(service, normalizeProps) as AnyRecord, service }
  }
}

function controllerHook(primitive: ControllerPrimitive): UseScope {
  return function useControllerScope(own) {
    const id = useId()
    const props = { id, ...own }
    const controllerRef = useRef<Controller | null>(null)
    controllerRef.current ??= primitive.create()
    const controller = controllerRef.current
    const latest = useRef(props)
    latest.current = props
    useEffect(() => controller.mount?.(() => latest.current), [controller])
    useLayoutEffect(() => {
      controller.sync?.(latest.current)
    })
    return { api: controller.connect(props, normalizeProps) as AnyRecord, service: controller }
  }
}

export function scopesOf(primitive: Primitive): { useScope: UseScope; standalone: Scope<AnyRecord> | undefined } {
  if ("machine" in primitive) {
    return {
      useScope: machineHook(primitive),
      standalone: primitive.standalone
        ? { api: primitive.connect(undefined as never, normalizeProps) as AnyRecord, service: undefined }
        : undefined,
    }
  }
  if ("create" in primitive) return { useScope: controllerHook(primitive), standalone: undefined }
  const scope = { api: primitive.connect(normalizeProps) as AnyRecord, service: undefined }
  return { useScope: () => scope, standalone: scope }
}
