import * as tabs from "@zag-js/tabs"
import { act, type ReactNode, StrictMode, useSyncExternalStore } from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { createParts } from "../src/react"

const Tabs = createParts(tabs, { root: "div", list: "div", trigger: "button", content: "div" })

type TabsController = ReturnType<typeof Tabs.createController>

function mount(node: ReactNode) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  const render = (next: ReactNode) => act(async () => root.render(next))
  return { container, render, ready: render(node), unmount: () => act(async () => root.unmount()) }
}

const tree = (controller?: TabsController) => (
  <Tabs.Root defaultValue="one" controller={controller}>
    <Tabs.List>
      <Tabs.Trigger value="one">One</Tabs.Trigger>
      <Tabs.Trigger value="two">Two</Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>
)

const selected = (container: HTMLElement) => container.querySelector("[aria-selected=true]")?.textContent

beforeAll(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe("createController", () => {
  it("reaches the api while Root is mounted, in StrictMode too", async () => {
    const controller = Tabs.createController()
    expect(controller.api).toBeUndefined()
    const { container, ready, unmount } = mount(<StrictMode>{tree(controller)}</StrictMode>)
    await ready
    expect(controller.api?.value).toBe("one")
    expect(controller.service).toBeDefined()
    await act(async () => controller.api?.setValue("two"))
    expect(selected(container)).toBe("Two")
    expect(controller.api?.value).toBe("two")
    await unmount()
    expect(controller.api).toBeUndefined()
  })

  it("renders a component outside Root from the api", async () => {
    const controller = Tabs.createController()
    const Outside = () => {
      const read = () => controller.api?.value ?? "none"
      return <output>{useSyncExternalStore(controller.subscribe, read, read)}</output>
    }
    const { container, ready, render, unmount } = mount([
      <Outside key="outside" />,
      <div key="tabs">{tree(controller)}</div>,
    ])
    await ready
    const output = () => container.querySelector("output")!.textContent
    expect(output()).toBe("one")
    await act(async () => container.querySelectorAll("button")[1]!.click())
    expect(output()).toBe("two")
    await render([<Outside key="outside" />])
    expect(output()).toBe("none")
    await unmount()
  })

  it("lets go of a controller that Root no longer has", async () => {
    const first = Tabs.createController()
    const second = Tabs.createController()
    const { ready, render, unmount } = mount(tree(first))
    await ready
    await render(tree(second))
    expect(first.api).toBeUndefined()
    expect(second.api?.value).toBe("one")
    await render(tree())
    expect(second.api).toBeUndefined()
    await unmount()
  })

  it("warns when two Roots share one, and keeps the last after the first leaves", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const controller = Tabs.createController()
    const second = (
      <Tabs.Root key="b" defaultValue="two" controller={controller}>
        <Tabs.List />
      </Tabs.Root>
    )
    const { ready, render, unmount } = mount([<div key="a">{tree(controller)}</div>, second])
    await ready
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("one controller drives two Roots"))
    await render([second])
    expect(controller.api?.value).toBe("two")
    await unmount()
    warn.mockRestore()
  })

  it("stays off the element and types the api", () => {
    expect(renderToStaticMarkup(tree(Tabs.createController()))).not.toContain("controller")
    expectTypeOf<TabsController["api"]>().toEqualTypeOf<ReturnType<typeof Tabs.useMachine>["api"] | undefined>()
  })
})
