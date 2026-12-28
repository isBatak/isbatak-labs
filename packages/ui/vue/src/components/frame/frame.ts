import { EnvironmentProvider } from "@isbatak/ark-kit/vue"
import { frame } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/vue-ui/jsx"
import {
  type Component,
  defineComponent,
  h,
  type IframeHTMLAttributes,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  Teleport,
  useId,
  watch,
} from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

const initialSrcDoc = `<html><head><style>*,*::before,*::after { margin: 0; padding: 0; box-sizing: border-box; }</style></head><body><div class="frame-root"></div></body></html>`

interface FrameBaseProps extends IframeHTMLAttributes {
  /** The document the frame starts from. The content goes in its `.frame-root`, or in the body without one. */
  srcDoc?: string | undefined
  /** Called once the frame's content is on the page. */
  onMount?: (() => void) | undefined
  /** Called when the frame's content leaves the page. */
  onUnmount?: (() => void) | undefined
}

const FrameContent = defineComponent({
  name: "FrameContent",
  emits: ["mount", "unmount"],
  setup(_, { emit, slots }) {
    onMounted(() => emit("mount"))
    onBeforeUnmount(() => emit("unmount"))
    return () => slots.default?.()
  },
})

const FrameBase = defineComponent({
  name: "Frame",
  inheritAttrs: false,
  props: { srcDoc: String },
  emits: ["mount", "unmount"],
  setup(props, { attrs, emit, slots }) {
    const id = useId()
    const frameEl = shallowRef<HTMLIFrameElement | null>(null)
    const mountNode = shallowRef<HTMLElement | null>(null)

    watch(
      [frameEl, () => props.srcDoc || initialSrcDoc] as const,
      ([frame, srcDoc]) => {
        const doc = frame?.contentDocument
        if (!doc) return
        doc.open()
        doc.write(srcDoc)
        doc.close()
        mountNode.value = doc.body.querySelector<HTMLElement>(".frame-root") ?? doc.body
      },
      { flush: "post" },
    )

    watch(mountNode, (node, _, onCleanup) => {
      const frame = frameEl.value
      const win = node?.ownerDocument.defaultView
      if (!frame || !node || !win) return
      let request = 0
      const measure = () => {
        win.cancelAnimationFrame(request)
        request = win.requestAnimationFrame(() => {
          frame.style.setProperty("--width", `${node.scrollWidth}px`)
          frame.style.setProperty("--height", `${node.scrollHeight}px`)
        })
      }
      const observer = new win.ResizeObserver(measure)
      observer.observe(node)
      measure()
      onCleanup(() => {
        win.cancelAnimationFrame(request)
        observer.disconnect()
      })
    })

    const renderContent = (node: HTMLElement) => [
      h(Teleport, { key: "content", to: node }, [
        h(FrameContent, { onMount: () => emit("mount"), onUnmount: () => emit("unmount") }, slots.default),
      ]),
      h(Teleport, { key: "head", to: node.ownerDocument.head }, slots.head?.() ?? []),
    ]

    return () =>
      h(EnvironmentProvider, { value: () => mountNode.value?.ownerDocument ?? document }, () =>
        h(
          "iframe",
          { title: `frame:${id}`, ...attrs, ref: frameEl },
          mountNode.value ? renderContent(mountNode.value) : [],
        ),
      )
  },
}) as unknown as Component<FrameBaseProps>

export const Frame = styled(FrameBase, frame)
export type FrameProps = ComponentProps<typeof Frame>
