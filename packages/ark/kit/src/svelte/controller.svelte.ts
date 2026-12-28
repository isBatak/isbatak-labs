import { untrack } from "svelte"
import type { AnyRecord } from "../core/types.js"
import type { Scope } from "./define-trait.js"

/** Reaches a `Root` from outside it. Make one with `Parts.createController` and pass it as `Root`'s `controller`. */
export interface PartsController<Api = AnyRecord, Service = unknown> {
  /** The api, or `undefined` while no `Root` with this controller is mounted. */
  readonly api: Api | undefined
  readonly service: Service | undefined
}

interface Link {
  owner: Scope | undefined
  set: (scope: Scope | undefined) => void
}

const links = new WeakMap<object, Link>()

export function createController(): PartsController {
  let scope = $state.raw<Scope>()
  const controller: PartsController = {
    get api() {
      return scope?.api
    },
    get service() {
      return scope?.service
    },
  }
  const link: Link = {
    owner: undefined,
    set: (next) => {
      link.owner = next
      scope = next
    },
  }
  links.set(controller, link)
  return controller
}

export function useController(controller: () => PartsController | undefined, scope: Scope, onConflict: () => void) {
  $effect(() => {
    const given = controller()
    const link = given && links.get(given)
    if (!link) return
    untrack(() => {
      if (link.owner) onConflict()
      link.set(scope)
    })
    return () => {
      if (link.owner === scope) link.set(undefined)
    }
  })
}
