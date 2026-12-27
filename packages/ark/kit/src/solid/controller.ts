import { type Accessor, createEffect, createSignal } from "solid-js"
import type { AnyRecord } from "../core/types"
import type { Scope } from "./define-trait"

/** Reaches a `Root` from outside it. Make one with `Parts.createController` and pass it as `Root`'s `controller`. */
export interface PartsController<Api = AnyRecord, Service = unknown> {
  /** The api, or `undefined` while no `Root` with this controller is mounted. */
  readonly api: Accessor<Api | undefined>
  readonly service: Accessor<Service | undefined>
}

interface Link {
  owner: Scope | undefined
  set: (scope: Scope | undefined) => void
}

const links = new WeakMap<object, Link>()

export function createController(): PartsController {
  const [scope, setScope] = createSignal<Scope | undefined>(undefined)
  const controller: PartsController = { api: () => scope()?.api(), service: () => scope()?.service }
  const link: Link = {
    owner: undefined,
    set: (next) => {
      link.owner = next
      setScope(next)
    },
  }
  links.set(controller, link)
  return controller
}

export function useController(controller: Accessor<PartsController | undefined>, scope: Scope, onConflict: () => void) {
  createEffect(controller, (current) => {
    const link = current && links.get(current)
    if (!link) return
    if (link.owner) onConflict()
    link.set(scope)
    return () => {
      if (link.owner === scope) link.set(undefined)
    }
  })
}
