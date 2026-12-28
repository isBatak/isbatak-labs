"use client"

import { EnvironmentProvider } from "@isbatak/ark-kit/react"
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"
import { styled } from "@isbatak/panda-ds/jsx"
import { frame } from "@isbatak/panda-ds/recipes"

const initialSrcDoc = `<html><head><style>*,*::before,*::after { margin: 0; padding: 0; box-sizing: border-box; }</style></head><body><div class="frame-root"></div></body></html>`

interface FrameContentProps {
  children?: ReactNode
  onMount?: (() => void) | undefined
  onUnmount?: (() => void) | undefined
}

function FrameContent({ children, onMount, onUnmount }: FrameContentProps) {
  const callbacks = useRef({ onMount, onUnmount })
  callbacks.current = { onMount, onUnmount }
  useEffect(() => {
    callbacks.current.onMount?.()
    return () => callbacks.current.onUnmount?.()
  }, [])
  return children
}

interface FrameBaseProps extends Omit<ComponentProps<"iframe">, "children">, FrameContentProps {
  /** Elements to render in the frame's `<head>`. */
  head?: ReactNode
}

function FrameBase({ children, head, onMount, onUnmount, ref, srcDoc = initialSrcDoc, ...props }: FrameBaseProps) {
  const id = useId()
  const frameRef = useRef<HTMLIFrameElement>(null)
  const written = useRef<{ doc: Document; srcDoc: string } | null>(null)
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null)
  useImperativeHandle(ref, () => frameRef.current!, [])

  useLayoutEffect(() => {
    const doc = frameRef.current?.contentDocument
    if (!doc || (written.current?.doc === doc && written.current.srcDoc === srcDoc)) return
    written.current = { doc, srcDoc }
    doc.open()
    doc.write(srcDoc)
    doc.close()
    setMountNode(doc.body.querySelector<HTMLElement>(".frame-root") ?? doc.body)
  }, [srcDoc])

  useEffect(() => {
    const frameEl = frameRef.current
    const win = mountNode?.ownerDocument.defaultView
    if (!frameEl || !mountNode || !win) return
    let frameId = 0
    const measure = () => {
      win.cancelAnimationFrame(frameId)
      frameId = win.requestAnimationFrame(() => {
        frameEl.style.setProperty("--width", `${mountNode.scrollWidth}px`)
        frameEl.style.setProperty("--height", `${mountNode.scrollHeight}px`)
      })
    }
    const observer = new win.ResizeObserver(measure)
    observer.observe(mountNode)
    measure()
    return () => {
      win.cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [mountNode])

  return (
    <EnvironmentProvider value={() => mountNode?.ownerDocument ?? document}>
      <iframe title={`frame:${id}`} {...props} ref={frameRef}>
        {mountNode &&
          createPortal(
            <FrameContent onMount={onMount} onUnmount={onUnmount}>
              {children}
            </FrameContent>,
            mountNode,
          )}
        {head && mountNode && createPortal(head, mountNode.ownerDocument.head)}
      </iframe>
    </EnvironmentProvider>
  )
}

export const Frame = styled(FrameBase, frame)
export type FrameProps = ComponentProps<typeof Frame>
