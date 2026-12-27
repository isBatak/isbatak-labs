import { computed, type ComputedRef, onBeforeUnmount, onMounted, shallowRef, watch } from "vue"
import type { AnyRecord } from "../core/types"
import type { Scope } from "./define-trait"

/** Reaches a `Root` from outside it. Make one with `Parts.createController` and pass it as `Root`'s `controller`. */
export interface PartsController<Api = AnyRecord, Service = unknown> {
  /** The api, or `undefined` while no `Root` with this controller is mounted. */
  readonly api: ComputedRef<Api | undefined>
  readonly service: ComputedRef<Service | undefined>
}

interface Link {
  owner: Scope | undefined
  set: (scope: Scope | undefined) => void
}

const links = new WeakMap<object, Link>()

export function createController(): PartsController {
  const scope = shallowRef<Scope>()
  const controller: PartsController = {
    api: computed(() => scope.value?.api.value),
    service: computed(() => scope.value?.service),
  }
  const link: Link = {
    owner: undefined,
    set: (next) => {
      link.owner = next
      scope.value = next
    },
  }
  links.set(controller, link)
  return controller
}

export function useController(controller: () => PartsController | undefined, scope: Scope, onConflict: () => void) {
  let current: Link | undefined
  function connect(next: PartsController | undefined) {
    if (current?.owner === scope) current.set(undefined)
    current = next && links.get(next)
    if (!current) return
    if (current.owner) onConflict()
    current.set(scope)
  }
  onMounted(() => connect(controller()))
  watch(controller, connect, { flush: "post" })
  onBeforeUnmount(() => connect(undefined))
}
