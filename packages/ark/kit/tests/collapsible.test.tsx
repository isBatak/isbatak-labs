import * as accordion from "@zag-js/accordion"
import { act, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { createParts, eachCollapsible, locale } from "../src/react"

const Accordion = createParts(
  accordion,
  {
    root: "div",
    item: { tag: "div", scope: true },
    itemTrigger: { tag: "button", from: "item" },
    itemContent: { tag: "div", from: "item" },
  },
  [
    locale,
    eachCollapsible({
      item: "item",
      content: "itemContent",
      controls: ["itemTrigger"],
      open: (api, item) => api.getItemState(item).expanded,
    }),
  ],
)

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const container = document.createElement("div")
let root = createRoot(container)

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)))

async function render(node: ReactNode) {
  await act(async () => root.render(node))
  await settle()
}

async function toggle(value: string) {
  await act(async () => trigger(value).focus())
  await act(async () => trigger(value).click())
  await settle()
}

const content = (value: string) => container.querySelector<HTMLElement>(`[data-item="${value}"] > [data-content]`)
const trigger = (value: string) => container.querySelector<HTMLElement>(`[data-item="${value}"] > button`)!

function Item({ value }: { value: string }) {
  return (
    <Accordion.Item value={value} data-item={value}>
      <Accordion.ItemTrigger />
      <Accordion.ItemContent data-content="" />
    </Accordion.Item>
  )
}

beforeEach(() => {
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
})

describe("eachCollapsible", () => {
  it("opens and closes each item by itself", async () => {
    await render(
      <Accordion.Root defaultValue={["a"]} collapsible>
        <Item value="a" />
        <Item value="b" />
      </Accordion.Root>,
    )
    expect(content("a")!.hidden).toBe(false)
    expect(content("b")!.hidden).toBe(true)
    expect(content("a")!.id).toBe(trigger("a").getAttribute("aria-controls"))
    await toggle("b")
    expect(content("a")!.hidden).toBe(true)
    expect(content("b")!.hidden).toBe(false)
  })

  it("mounts on the first open and unmounts after closing", async () => {
    await render(
      <Accordion.Root collapsible lazyMount unmountOnExit>
        <Item value="a" />
      </Accordion.Root>,
    )
    expect(content("a")).toBeNull()
    expect(trigger("a").hasAttribute("aria-controls")).toBe(false)
    await toggle("a")
    expect(content("a")).not.toBeNull()
    expect(trigger("a").getAttribute("aria-controls")).toBe(content("a")!.id)
    await toggle("a")
    expect(content("a")).toBeNull()
  })

  it("keeps closed content findable in the page", async () => {
    await render(
      <Accordion.Root hiddenUntilFound>
        <Item value="a" />
      </Accordion.Root>,
    )
    expect(content("a")!.getAttribute("hidden")).toBe("until-found")
  })
})
