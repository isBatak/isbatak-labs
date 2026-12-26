import { act, type Ref } from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { ark } from "../src/react/factory"

describe("ark", () => {
  it("renders the element without its own props", () => {
    expect(renderToStaticMarkup(<ark.a href="/docs">Docs</ark.a>)).toBe('<a href="/docs">Docs</a>')
    expect(renderToStaticMarkup(<ark.input type="search" />)).toBe('<input type="search"/>')
  })

  it("merges its props into the child with asChild", () => {
    const html = renderToStaticMarkup(
      <ark.button asChild className="part" data-part="">
        <a href="/docs" className="own">
          Docs
        </a>
      </ark.button>,
    )
    expect(html).toBe('<a href="/docs" class="part own" data-part="">Docs</a>')
  })

  it("passes children to a render element, and props and state to a render function", () => {
    expect(renderToStaticMarkup(<ark.div render={<section />}>Text</ark.div>)).toBe("<section>Text</section>")
    const html = renderToStaticMarkup(
      <ark.div state={{ open: true }} render={(props, state) => <p {...props}>{String(state.open)}</p>} id="x" />,
    )
    expect(html).toBe('<p id="x">true</p>')
  })

  it("sets and clears both refs, and leaves them alone between renders", () => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    const outer = vi.fn() as Ref<HTMLButtonElement> & ReturnType<typeof vi.fn>
    const inner = { current: null as HTMLAnchorElement | null }
    const root = createRoot(document.createElement("div"))
    const node = () => (
      <ark.button asChild ref={outer}>
        <a ref={inner}>Docs</a>
      </ark.button>
    )
    act(() => root.render(node()))
    act(() => root.render(node()))
    expect(outer).toHaveBeenCalledTimes(1)
    expect(outer).toHaveBeenCalledWith(inner.current)
    act(() => root.unmount())
    expect(outer).toHaveBeenLastCalledWith(null)
    expect(inner.current).toBeNull()
  })
})
