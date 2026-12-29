import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Accordion } from "../src/components/accordion"
import { Carousel } from "../src/components/carousel"
import { Clipboard } from "../src/components/clipboard"
import { DownloadTrigger } from "../src/components/download-trigger"
import { FloatingPanel } from "../src/components/floating-panel"
import { FocusTrap } from "../src/components/focus-trap"
import { Format } from "../src/components/format"
import { Highlight } from "../src/components/highlight"
import { JsonTreeView } from "../src/components/json-tree-view"
import { LocaleProvider } from "../src/components/locale"
import { Marquee } from "../src/components/marquee"
import { Pagination } from "../src/components/pagination"
import { QrCode } from "../src/components/qr-code"
import { Splitter } from "../src/components/splitter"
import { Steps } from "../src/components/steps"
import { Swap } from "../src/components/swap"
import { Timer } from "../src/components/timer"
import { Toc } from "../src/components/toc"
import { createTreeCollection, TreeView } from "../src/components/tree-view"
import JsonTree from "./json-tree.svelte"
import { click, mount, reactive, settle, stubResizeObserver, unmountAll } from "./mount.svelte"
import VirtualList from "./virtual-list.svelte"

beforeAll(() => {
  stubResizeObserver()
  Element.prototype.scrollTo ??= () => {}
})
afterEach(unmountAll)

const texts = (container: Element, selector: string) =>
  [...container.querySelectorAll(selector)].map((element) => element.textContent?.trim())

describe("accordion", () => {
  it("binds the value, mounts lazily and shows its default indicator", async () => {
    const state = reactive({ value: [] as string[] })
    const container = mount(
      `<Accordion.Root bind:value={state.value} collapsible lazyMount>
        <Accordion.Item value="a">
          <Accordion.ItemTrigger>A<Accordion.ItemIndicator /></Accordion.ItemTrigger>
          <Accordion.ItemContent>First</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="b" disabled><Accordion.ItemTrigger>B</Accordion.ItemTrigger></Accordion.Item>
      </Accordion.Root>`,
      { Accordion, state },
    )
    await settle()
    const [first, second] = container.querySelectorAll("button")
    expect(container.textContent).not.toContain("First")
    expect(first!.querySelector("svg")).not.toBeNull()
    expect(second!.disabled).toBe(true)
    await click(first!)
    expect([...state.value]).toEqual(["a"])
    expect(first!.getAttribute("aria-expanded")).toBe("true")
    expect(container.textContent).toContain("First")
  })
})

describe("repeated parts", () => {
  it("renders the pages, the ellipsis and the page text", async () => {
    const state = reactive({ page: 1 })
    const container = mount(
      `<Pagination.Root count={100} pageSize={10} bind:page={state.page}>
        <Pagination.PrevTrigger /><Pagination.Items /><Pagination.NextTrigger /><Pagination.PageText format="short" />
      </Pagination.Root>`,
      { Pagination, state },
    )
    await settle()
    expect(texts(container, "[data-pagination-item]")).toContain("10")
    expect(container.textContent).toContain("1 / 10")
    await click(container.querySelector<HTMLElement>("[data-pagination-next-trigger]")!)
    expect(state.page).toBe(2)
    expect(container.textContent).toContain("2 / 10")
  })

  it("renders the carousel's indicators, triggers and progress", async () => {
    const container = mount(
      `<Carousel.Root count={3}>
        <Carousel.ItemGroup>
          <Carousel.Item index={0}>1</Carousel.Item><Carousel.Item index={1}>2</Carousel.Item>
        </Carousel.ItemGroup>
        <Carousel.PrevTrigger /><Carousel.Indicators /><Carousel.ProgressText />
        <Carousel.AutoplayTrigger>
          <Carousel.AutoplayIndicator>Pause{#snippet fallback()}Play{/snippet}</Carousel.AutoplayIndicator>
        </Carousel.AutoplayTrigger>
      </Carousel.Root>`,
      { Carousel },
    )
    await settle()
    expect(container.textContent).toMatch(/1 \/ \d/)
    expect(texts(container, "[data-slot=autoplayIndicator]")).toEqual(["Play"])
    const trigger = container.querySelector<HTMLButtonElement>("[data-carousel-previous-trigger]")!
    expect([trigger.tagName, trigger.disabled]).toEqual(["BUTTON", true])
    expect(trigger.querySelector("svg")).not.toBeNull()
  })

  it("repeats the content of a marquee", async () => {
    const container = mount(
      `<Marquee.Root autoFill><Marquee.Viewport>
        <Marquee.Content><Marquee.Item>Tick</Marquee.Item></Marquee.Content>
      </Marquee.Viewport></Marquee.Root>`,
      { Marquee },
    )
    await settle()
    expect(container.querySelectorAll("[data-marquee-content]").length).toBeGreaterThan(1)
  })
})

describe("steps", () => {
  it("binds the value and marks the steps before", async () => {
    const state = reactive({ value: "a" })
    const items = [
      { value: "a", title: "A", completed: true },
      { value: "b", title: "B" },
    ]
    const container = mount(
      `<Steps.Root {items} bind:value={state.value}>
        <Steps.List>
          <Steps.Item value="a"><Steps.Trigger><Steps.Indicator /></Steps.Trigger></Steps.Item>
          <Steps.Item value="b"><Steps.Trigger><Steps.Indicator /></Steps.Trigger></Steps.Item>
        </Steps.List>
        <Steps.Content value="b">Second</Steps.Content>
        <Steps.NextTrigger>Next</Steps.NextTrigger>
      </Steps.Root>`,
      { Steps, items, state },
    )
    await settle()
    expect(texts(container, "[data-steps-indicator]")).toEqual(["1", "2"])
    await click(container.querySelector<HTMLElement>("[data-steps-next-trigger]")!)
    expect(state.value).toBe("b")
    expect(container.querySelector("[data-steps-indicator] svg")).not.toBeNull()
  })
})

describe("clipboard", () => {
  it("shows the value and swaps the indicator once copied", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } })
    const container = mount(
      `<Clipboard.Root defaultValue="isbatak.dev">
        <Clipboard.ValueText /><Clipboard.Input />
        <Clipboard.Trigger>
          <Clipboard.Indicator>Copy{#snippet copied()}Copied{/snippet}</Clipboard.Indicator>
        </Clipboard.Trigger>
      </Clipboard.Root>`,
      { Clipboard },
    )
    await settle()
    const button = container.querySelector("button")!
    expect(texts(container, "[data-slot=valueText]")).toEqual(["isbatak.dev"])
    expect(container.querySelector("input")!.value).toBe("isbatak.dev")
    expect(texts(container, "button")).toEqual(["Copy"])
    await click(button)
    expect(texts(container, "button")).toEqual(["Copied"])
  })
})

describe("swap and timer", () => {
  it("shows the indicator for its state", async () => {
    const state = reactive({ on: false })
    const container = mount(
      `<Swap.Root swap={state.on} unmountOnExit lazyMount>
        <Swap.Indicator type="on">On</Swap.Indicator><Swap.Indicator type="off">Off</Swap.Indicator>
      </Swap.Root>`,
      { Swap, state },
    )
    await settle()
    expect(container.textContent?.trim()).toBe("Off")
    state.on = true
    await settle()
    expect(container.textContent?.trim()).toBe("On")
    expect(container.querySelectorAll('[data-swap="on"]').length).toBe(1)
  })

  it("shows the time in its items", async () => {
    const container = mount(
      `<Timer.Root countdown startMs={65000}><Timer.Item type="minutes" /><Timer.Item type="seconds" /></Timer.Root>`,
      { Timer },
    )
    await settle()
    expect(texts(container, "[data-timer-item]")).toEqual(["01", "05"])
  })
})

describe("trees", () => {
  it("renders nested nodes and expands a branch", async () => {
    const collection = createTreeCollection({
      nodeToValue: (node) => node.id,
      nodeToString: (node) => node.name,
      rootNode: { id: "root", name: "", children: [{ id: "src", name: "src", children: [{ id: "a", name: "a.ts" }] }] },
    })
    const state = reactive({ expanded: [] as string[] })
    const container = mount(
      `<TreeView.Root {collection} bind:expandedValue={state.expanded}><TreeView.Tree><TreeView.Nodes>
        {#snippet render({ node, nodeState })}
          <TreeView.Node>
            {#if nodeState.isBranch}<TreeView.NodeIndicator />{/if}
            <TreeView.NodeText>{node.name}</TreeView.NodeText>
          </TreeView.Node>
        {/snippet}
      </TreeView.Nodes></TreeView.Tree></TreeView.Root>`,
      { TreeView, collection, state },
    )
    await settle()
    const nodes = container.querySelectorAll<HTMLElement>("[data-tree-view-node]")
    expect(texts(container, "[data-tree-view-node]")).toEqual(["src", "a.ts"])
    await click(nodes[0]!)
    expect(nodes[0]!.getAttribute("aria-expanded")).toBe("true")
    expect([...state.expanded]).toEqual(["src"])
  })

  it("renders json with the options, the expanded depth and a value snippet", async () => {
    const onExpandedChange = vi.fn()
    const container = mount(
      `<JsonTreeView.Root {data} defaultExpandedDepth={1} quotesOnKeys {onExpandedChange}>
        <JsonTreeView.Tree indentGuide>{#snippet renderValue(node)}<b>{node.value}</b>{/snippet}</JsonTreeView.Tree>
      </JsonTreeView.Root>`,
      { JsonTreeView, data: { name: "Rosa", tags: ["a"] }, onExpandedChange },
    )
    await settle()
    expect(texts(container, "[data-kind=key]")).toContain(`"name"`)
    expect(texts(container, "b")).toContain(`"Rosa"`)
    expect(container.querySelectorAll('[data-scope="json-tree-view"]').length).toBeGreaterThan(5)
    const branch = container.querySelector<HTMLElement>("[data-tree-view-node][aria-expanded]")!
    expect(branch.getAttribute("aria-expanded")).toBe("true")
    await click(branch)
    expect(onExpandedChange.mock.calls[0]![0].expandedValue).toEqual([])
  })

  it("runs a json tree from useJsonTreeView", async () => {
    const container = mount(`<JsonTree />`, { JsonTree })
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("2")
    expect(texts(container, "[data-kind=key]")).toContain("er")
  })
})

describe("virtualizer", () => {
  it("attaches to its root, renders items and follows its count", async () => {
    const state = reactive({ count: 3 })
    const container = mount(`<VirtualList {state} />`, { VirtualList, state })
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("120")
    expect(container.querySelector("[data-virtualizer-root]")!.className).toContain("virtualizer__root")
    state.count = 5
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("200")
  })
})

describe("floating panel", () => {
  it("opens and closes from its default close button", async () => {
    const state = reactive({ open: false })
    const container = mount(
      `<FloatingPanel.Root bind:open={state.open} lazyMount unmountOnExit>
        <FloatingPanel.Trigger>Open</FloatingPanel.Trigger>
        <FloatingPanel.Positioner><FloatingPanel.Content>
          <FloatingPanel.StageTrigger stage="minimized" /><FloatingPanel.CloseTrigger />
        </FloatingPanel.Content></FloatingPanel.Positioner>
      </FloatingPanel.Root>`,
      { FloatingPanel, state },
    )
    await settle()
    expect(container.querySelectorAll("button").length).toBe(1)
    await click(container.querySelector("button")!)
    expect(state.open).toBe(true)
    await click(container.querySelector<HTMLElement>("[data-floating-panel-close-trigger]")!)
    expect(state.open).toBe(false)
    expect(container.querySelectorAll("button").length).toBe(1)
  })
})

describe("default parts", () => {
  it("draws a qr code, a splitter's trigger and the active link of a toc", async () => {
    const items = [{ value: "a", depth: 2 }]
    const container = mount(
      `<QrCode.Root value="isbatak.dev"><QrCode.Frame /></QrCode.Root>
      <Splitter.Root panels={[{ id: "a" }, { id: "b" }]}>
        <Splitter.Panel id="a" /><Splitter.ResizeTrigger id="a:b" /><Splitter.Panel id="b" />
      </Splitter.Root>
      <Toc.Root {items} defaultActiveIds={["a"]}><Toc.List>
        <Toc.Item item={items[0]}><Toc.Link href="#a">A</Toc.Link></Toc.Item>
      </Toc.List></Toc.Root>`,
      { QrCode, Splitter, Toc, items },
    )
    await settle()
    expect(container.querySelector("svg path")!.getAttribute("d")).toMatch(/^M/)
    expect(container.querySelector("svg")!.namespaceURI).toContain("svg")
    expect(container.querySelector("[aria-label=Resize]")!.children.length).toBe(2)
    expect(container.querySelector("a")!.hasAttribute("data-active")).toBe(true)
  })
})

describe("helpers", () => {
  it("highlights matches with the mark recipe", () => {
    const container = mount(`<Highlight text="Go team go" query="go" ignoreCase matchAll variant="subtle" />`, {
      Highlight,
    })
    expect(texts(container, "mark")).toEqual(["Go", "go"])
    expect(container.textContent).toBe("Go team go")
    expect(container.querySelector("mark")!.className).toContain("mark--variant_subtle")
  })

  it("formats for the locale and follows its value", async () => {
    const state = reactive({ value: 1234.5 })
    const container = mount(
      `<LocaleProvider locale="de-DE"><Format.Number value={state.value} formatMinimumFractionDigits={2} /></LocaleProvider>`,
      { LocaleProvider, Format, state },
    )
    expect(container.textContent).toBe("1.234,50")
    state.value = 2
    await settle()
    expect(container.textContent).toBe("2,00")
  })

  it("takes the Intl options with a format prefix", () => {
    const container = mount(
      `<LocaleProvider locale="en-US"><p><Format.Number value={1234.5} formatStyle="currency" formatCurrency="USD" /></p>
        <p><Format.RelativeTime value={date} formatStyle="short" /></p></LocaleProvider>`,
      { LocaleProvider, Format, date: new Date(Date.now() - 3 * 60 * 60 * 1000) },
    )
    expect(texts(container, "p")).toEqual(["$1,234.50", "3 hr. ago"])
  })

  it("downloads unless its own click handler prevents it", async () => {
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:x"), revokeObjectURL: vi.fn() })
    const data = vi.fn(async () => "hello")
    const container = mount(
      `<DownloadTrigger {data} fileName="a.txt" mimeType="text/plain">Save</DownloadTrigger>
      <DownloadTrigger {data} fileName="a.txt" mimeType="text/plain" onclick={(event) => event.preventDefault()}>
        Blocked
      </DownloadTrigger>`,
      { DownloadTrigger, data },
    )
    const [save, blocked] = container.querySelectorAll("button")
    await click(blocked!)
    expect(data).not.toHaveBeenCalled()
    await click(save!)
    expect(data).toHaveBeenCalledTimes(1)
  })

  it("traps focus while enabled", async () => {
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
    const state = reactive({ disabled: true, active: false, ref: null as Element | null })
    const container = mount(
      `<button>Out</button>
      <FocusTrap
        bind:ref={state.ref}
        disabled={state.disabled}
        onActivate={() => (state.active = true)}
        onDeactivate={() => (state.active = false)}
      ><input /></FocusTrap>`,
      { FocusTrap, state },
    )
    const [out, input] = [container.querySelector("button")!, container.querySelector("input")!]
    expect(state.ref).toBe(input.parentElement)
    out.focus()
    state.disabled = false
    await settle()
    expect([document.activeElement, state.active]).toEqual([input, true])
    state.disabled = true
    await settle()
    out.focus()
    expect([document.activeElement, state.active]).toEqual([out, false])
  })
})
