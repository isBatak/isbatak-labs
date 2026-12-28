import { useLayoutEffect } from "react"
import type { AnyRecord } from "../core/types"

/** Reaches a `Root` from outside it. Make one with `Parts.createController` and pass it as `Root`'s `controller`. */
export interface PartsController<Api = AnyRecord, Service = unknown> {
  /** The api as of the last render, or `undefined` while no `Root` with this controller is mounted. */
  readonly api: Api | undefined
  readonly service: Service | undefined
  /** Calls `listener` when the `Root` mounts, renders or unmounts. Returns a function that stops it. */
  subscribe: (listener: () => void) => () => void
}

interface Attached {
  owner: object
  api: AnyRecord
  service: unknown
}

interface Link {
  attached: Attached | undefined
  listeners: Set<() => void>
}

const links = new WeakMap<object, Link>()

function set(link: Link, attached: Attached | undefined) {
  link.attached = attached
  for (const listener of link.listeners) listener()
}

export function createController(): PartsController {
  const link: Link = { attached: undefined, listeners: new Set() }
  const controller: PartsController = {
    get api() {
      return link.attached?.api
    },
    get service() {
      return link.attached?.service
    },
    subscribe(listener) {
      link.listeners.add(listener)
      return () => {
        link.listeners.delete(listener)
      }
    },
  }
  links.set(controller, link)
  return controller
}

export function useController(
  controller: PartsController | undefined,
  owner: object,
  scope: { api: AnyRecord; service: unknown },
  onConflict: () => void,
) {
  const link = controller && links.get(controller)
  useLayoutEffect(() => {
    if (!link) return
    if (link.attached && link.attached.owner !== owner) onConflict()
    set(link, { owner, api: scope.api, service: scope.service })
  })
  useLayoutEffect(() => {
    if (!link) return
    return () => {
      if (link.attached?.owner === owner) set(link, undefined)
    }
  }, [link, owner])
}
