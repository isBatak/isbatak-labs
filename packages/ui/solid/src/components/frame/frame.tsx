import { EnvironmentProvider } from "@isbatak/ark-kit/solid"
import { styled } from "@isbatak/solid-ui/jsx"
import { frame } from "@isbatak/panda-ds/recipes"
import { type ComponentProps, type JSX, Portal } from "@solidjs/web"
import { createEffect, createSignal, createUniqueId, omit, onSettled, Show, untrack } from "solid-js"

const initialSrcDoc = `<html><head><style>*,*::before,*::after { margin: 0; padding: 0; box-sizing: border-box; }</style></head><body><div class="frame-root"></div></body></html>`

interface FrameBaseProps extends Omit<ComponentProps<"iframe">, "children"> {
  children?: JSX.Element
  /** Elements to render in the frame's `<head>`. */
  head?: JSX.Element
  /** Called once the frame's content is on the page. */
  onMount?: (() => void) | undefined
  /** Called when the frame's content leaves the page. */
  onUnmount?: (() => void) | undefined
}

function FrameContent(props: Pick<FrameBaseProps, "children" | "onMount" | "onUnmount">) {
  onSettled(() => {
    props.onMount?.()
    return () => props.onUnmount?.()
  })
  return <>{props.children}</>
}

function FrameBase(props: FrameBaseProps) {
  let frameEl!: HTMLIFrameElement
  const id = createUniqueId()
  const rest = omit(props, "children", "head", "onMount", "onUnmount", "ref", "srcdoc")
  const [mountNode, setMountNode] = createSignal<HTMLElement | null>(null)

  createEffect(
    () => props.srcdoc || initialSrcDoc,
    (srcDoc) => {
      const doc = frameEl.contentDocument
      if (!doc) return
      doc.open()
      doc.write(srcDoc)
      doc.close()
      setMountNode(doc.body.querySelector<HTMLElement>(".frame-root") ?? doc.body)
    },
  )

  createEffect(mountNode, (node) => {
    const win = node?.ownerDocument.defaultView
    if (!node || !win) return
    let request = 0
    const measure = () => {
      win.cancelAnimationFrame(request)
      request = win.requestAnimationFrame(() => {
        frameEl.style.setProperty("--width", `${node.scrollWidth}px`)
        frameEl.style.setProperty("--height", `${node.scrollHeight}px`)
      })
    }
    const observer = new win.ResizeObserver(measure)
    observer.observe(node)
    measure()
    return () => {
      win.cancelAnimationFrame(request)
      observer.disconnect()
    }
  })

  return (
    <EnvironmentProvider value={() => mountNode()?.ownerDocument ?? document}>
      <iframe
        title={`frame:${id}`}
        {...rest}
        ref={[(node: HTMLIFrameElement) => (frameEl = node), untrack(() => props.ref)]}
      />
      <Show when={mountNode()}>
        {(node) => (
          <>
            <Portal mount={node()}>
              <FrameContent onMount={props.onMount} onUnmount={props.onUnmount}>
                {props.children}
              </FrameContent>
            </Portal>
            <Portal mount={node().ownerDocument.head}>{props.head}</Portal>
          </>
        )}
      </Show>
    </EnvironmentProvider>
  )
}

export const Frame = styled(FrameBase, frame)
export type FrameProps = ComponentProps<typeof Frame>
