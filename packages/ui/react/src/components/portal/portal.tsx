"use client"

import { useEnvironmentContext } from "@isbatak/ark-kit/react"
import { getDocument, isShadowRoot } from "@zag-js/dom-query"
import { type ReactNode, type RefObject, useEffect, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

export interface PortalProps {
  children?: ReactNode
  /** Renders the children in place. */
  disabled?: boolean | undefined
  /** The element to render into. Defaults to the body, or the shadow root around. */
  container?: RefObject<HTMLElement | null> | undefined
}

const subscribe = () => () => {}

function bodyOf(getRootNode: (() => Node) | undefined) {
  const root = getRootNode?.().getRootNode()
  return isShadowRoot(root) ? root : getDocument(root as Document | undefined).body
}

export function Portal({ children, disabled, container }: PortalProps) {
  const getRootNode = useEnvironmentContext()
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  )
  const [target, setTarget] = useState(() => container?.current)
  useEffect(() => setTarget(container?.current), [container])
  if (hydrating || disabled) return <>{children}</>
  return createPortal(children, target ?? bodyOf(getRootNode))
}
