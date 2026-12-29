import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { createSSRApp, defineComponent, h, ref } from "vue"
import { renderToString } from "vue/server-renderer"
import { Accordion } from "../src/components/accordion"
import { Carousel } from "../src/components/carousel"
import { Clipboard } from "../src/components/clipboard"
import { DownloadTrigger } from "../src/components/download-trigger"
import { FloatingPanel } from "../src/components/floating-panel"
import { FocusTrap } from "../src/components/focus-trap"
import { Format } from "../src/components/format"
import { Highlight } from "../src/components/highlight"
import { JsonTreeView, useJsonTreeView } from "../src/components/json-tree-view"
import { LocaleProvider } from "../src/components/locale"
import { Marquee } from "../src/components/marquee"
import { Pagination } from "../src/components/pagination"
import { Steps } from "../src/components/steps"
import { Swap } from "../src/components/swap"
import { Timer } from "../src/components/timer"
import { createTreeCollection, TreeView } from "../src/components/tree-view"
import { ListVirtualizer, useListVirtualizer } from "../src/components/virtualizer"
import { click, mount, settle, stubResizeObserver, unmountAll } from "./mount"

beforeAll(() => {
  stubResizeObserver()
  Element.prototype.scrollTo ??= () => {}
})
afterEach(unmountAll)

const texts = (container: Element, selector: string) =>
  [...container.querySelectorAll(selector)].map((element) => element.textContent)

describe("accordion", () => {
  it("binds v-model, mounts lazily and shows its default indicator", async () => {
    const value = ref<string[]>([])
    const container = mount(
      `<AccordionRoot v-model="value" collapsible lazy-mount>
        <AccordionItem value="a"><AccordionItemTrigger>A<AccordionItemIndicator /></AccordionItemTrigger>
          <AccordionItemContent>First</AccordionItemContent></AccordionItem>
        <AccordionItem value="b" disabled><AccordionItemTrigger>B</AccordionItemTrigger></AccordionItem>
      </AccordionRoot>`,
      { Accordion },
      { value },
    )
    await settle()
    const [first, second] = container.querySelectorAll("button")
    expect(container.textContent).not.toContain("First")
    expect(first!.querySelector("svg")).not.toBeNull()
    expect(second!.disabled).toBe(true)
    await click(first!)
    expect(value.value).toEqual(["a"])
    expect(first!.getAttribute("aria-expanded")).toBe("true")
    expect(container.textContent).toContain("First")
  })
})

describe("repeated parts", () => {
  it("renders the pages, the ellipsis and the page text", async () => {
    const page = ref(1)
    const container = mount(
      `<PaginationRoot :count="100" :page-size="10" v-model:page="page">
        <PaginationPrevTrigger /><PaginationItems /><PaginationNextTrigger /><PaginationPageText format="short" />
      </PaginationRoot>`,
      { Pagination },
      { page },
    )
    await settle()
    expect(texts(container, "[data-pagination-item]")).toContain("10")
    expect(container.textContent).toContain("1 / 10")
    await click(container.querySelector<HTMLElement>("[data-pagination-next-trigger]")!)
    expect(page.value).toBe(2)
    expect(container.textContent).toContain("2 / 10")
  })

  it("renders the carousel's indicators, triggers and progress", async () => {
    const container = mount(
      `<CarouselRoot :count="3"><CarouselItemGroup>
        <CarouselItem :index="0">1</CarouselItem><CarouselItem :index="1">2</CarouselItem><CarouselItem :index="2">3</CarouselItem>
      </CarouselItemGroup>
      <CarouselPrevTrigger /><CarouselIndicators /><CarouselProgressText /></CarouselRoot>`,
      { Carousel },
    )
    await settle()
    expect(container.textContent).toMatch(/1 \/ \d/)
    const trigger = container.querySelector<HTMLButtonElement>("[data-carousel-previous-trigger]")!
    expect([trigger.tagName, trigger.disabled]).toEqual(["BUTTON", true])
    expect(trigger.querySelector("svg")).not.toBeNull()
  })

  it("repeats the content of a marquee", async () => {
    const container = mount(
      `<MarqueeRoot auto-fill><MarqueeViewport><MarqueeContent><MarqueeItem>Tick</MarqueeItem></MarqueeContent>
      </MarqueeViewport></MarqueeRoot>`,
      { Marquee },
    )
    await settle()
    expect(container.querySelectorAll("[data-marquee-content]").length).toBeGreaterThan(1)
  })
})

describe("steps", () => {
  it("moves with v-model and marks the steps before", async () => {
    const value = ref("a")
    const items = [
      { value: "a", title: "A", completed: true },
      { value: "b", title: "B" },
    ]
    const container = mount(
      `<StepsRoot :items="items" v-model="value"><StepsList>
        <StepsItem value="a"><StepsTrigger><StepsIndicator /></StepsTrigger></StepsItem>
        <StepsItem value="b"><StepsTrigger><StepsIndicator /></StepsTrigger></StepsItem>
      </StepsList><StepsContent value="b">Second</StepsContent><StepsNextTrigger>Next</StepsNextTrigger></StepsRoot>`,
      { Steps },
      { value, items },
    )
    await settle()
    expect(texts(container, "[data-steps-indicator]")).toEqual(["1", "2"])
    await click(container.querySelector<HTMLElement>("[data-steps-next-trigger]")!)
    expect(value.value).toBe("b")
    expect(container.querySelector("[data-steps-indicator] svg")).not.toBeNull()
  })
})

describe("clipboard", () => {
  it("shows the value and swaps the indicator once copied", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } })
    const container = mount(
      `<ClipboardRoot default-value="isbatak.dev"><ClipboardValueText /><ClipboardInput />
        <ClipboardTrigger><ClipboardIndicator>Copy<template #copied>Copied</template></ClipboardIndicator></ClipboardTrigger>
      </ClipboardRoot>`,
      { Clipboard },
    )
    await settle()
    const button = container.querySelector("button")!
    expect(container.textContent).toContain("isbatak.dev")
    expect(container.querySelector("input")!.value).toBe("isbatak.dev")
    expect(button.textContent).toBe("Copy")
    await click(button)
    expect(button.textContent).toBe("Copied")
  })
})

describe("swap and timer", () => {
  it("shows the indicator for its state", async () => {
    const on = ref(false)
    const container = mount(
      `<SwapRoot :swap="on" unmount-on-exit lazy-mount><SwapIndicator type="on">On</SwapIndicator>
        <SwapIndicator type="off">Off</SwapIndicator></SwapRoot><SwapRoot swap />`,
      { Swap },
      { on },
    )
    await settle()
    expect(container.textContent).toBe("Off")
    expect(container.querySelectorAll('[data-swap="on"]').length).toBe(1)
    on.value = true
    await settle()
    expect(container.textContent).toBe("On")
  })

  it("shows the time in its items", async () => {
    const container = mount(
      `<TimerRoot countdown :start-ms="65000"><TimerItem type="minutes" /><TimerItem type="seconds" /></TimerRoot>`,
      { Timer },
    )
    await settle()
    expect(container.textContent).toBe("0105")
  })
})

describe("trees", () => {
  it("renders nested nodes and expands a branch", async () => {
    const collection = createTreeCollection({
      nodeToValue: (node) => node.id,
      nodeToString: (node) => node.name,
      rootNode: { id: "root", name: "", children: [{ id: "src", name: "src", children: [{ id: "a", name: "a.ts" }] }] },
    })
    const container = mount(
      `<TreeViewRoot :collection="collection"><TreeViewTree><TreeViewNodes v-slot="{ node, nodeState }">
        <TreeViewNode><TreeViewNodeIndicator v-if="nodeState.isBranch" /><TreeViewNodeText>{{ node.name }}</TreeViewNodeText></TreeViewNode>
      </TreeViewNodes></TreeViewTree></TreeViewRoot>`,
      { TreeView },
      { collection },
    )
    await settle()
    const nodes = container.querySelectorAll<HTMLElement>("[data-tree-view-node]")
    expect([...nodes].map((node) => node.textContent)).toEqual(["src", "a.ts"])
    await click(nodes[0]!)
    expect(nodes[0]!.getAttribute("aria-expanded")).toBe("true")
  })

  it("renders json with the options, the expanded depth and a value slot", async () => {
    const expanded = ref<string[]>()
    const container = mount(
      `<JsonTreeViewRoot :data="data" :default-expanded-depth="1" quotes-on-keys @update:expanded-value="expanded = $event">
        <JsonTreeViewTree indent-guide>
          <template #renderValue="{ node }"><b>{{ node.value }}</b></template>
        </JsonTreeViewTree>
      </JsonTreeViewRoot>`,
      { JsonTreeView },
      { data: { name: "Rosa", tags: ["a"] }, expanded },
    )
    await settle()
    expect(container.textContent).toContain(`"name": `)
    expect(texts(container, "b")).toContain(`"Rosa"`)
    expect(container.querySelectorAll('[data-scope="json-tree-view"]').length).toBeGreaterThan(5)
    const branches = container.querySelectorAll<HTMLElement>("[data-tree-view-node][aria-expanded]")
    expect(branches[0]!.getAttribute("aria-expanded")).toBe("true")
    await click(branches[0]!)
    expect(expanded.value).toEqual([])
  })

  it("runs a json tree from useJsonTreeView", async () => {
    const Demo = defineComponent({
      setup() {
        const tree = useJsonTreeView({ data: { deep: { er: 1 } }, defaultExpandedDepth: 2 })
        return () => [
          h("output", tree.api.value.expandedValue.length),
          h(JsonTreeView.RootProvider, { value: tree }, () => h(JsonTreeView.Tree)),
        ]
      },
    })
    const container = mount(`<Demo />`, { Demo })
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("2")
    expect(container.textContent).toContain("er: 1")
  })
})

describe("virtualizer", () => {
  it("attaches to its root, renders items and follows its count", async () => {
    const count = ref(3)
    const Demo = defineComponent({
      setup() {
        const virtualizer = useListVirtualizer(() => ({
          count: count.value,
          estimatedItemSize: () => 40,
          initialSize: 400,
        }))
        return () => [
          h("output", virtualizer.getTotalSize()),
          h(ListVirtualizer.Root, { value: virtualizer }, () =>
            h(ListVirtualizer.Content, () =>
              virtualizer
                .getVirtualItems()
                .map((item) => h(ListVirtualizer.Item, { key: item.key, item }, () => `Item ${item.index}`)),
            ),
          ),
        ]
      },
    })
    const container = mount(`<Demo />`, { Demo })
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("120")
    expect(container.querySelector("[data-virtualizer-root]")!.className).toContain("virtualizer__root")
    count.value = 5
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("200")
  })
})

describe("floating panel", () => {
  it("opens and closes from its default close button", async () => {
    const open = ref(false)
    const container = mount(
      `<FloatingPanelRoot v-model:open="open" lazy-mount unmount-on-exit><FloatingPanelTrigger>Open</FloatingPanelTrigger>
        <FloatingPanelPositioner><FloatingPanelContent><FloatingPanelStageTrigger stage="minimized" />
          <FloatingPanelCloseTrigger /></FloatingPanelContent></FloatingPanelPositioner></FloatingPanelRoot>`,
      { FloatingPanel },
      { open },
    )
    await settle()
    expect(container.querySelectorAll("button").length).toBe(1)
    await click(container.querySelector("button")!)
    expect(open.value).toBe(true)
    await click(container.querySelector<HTMLElement>("[data-floating-panel-close-trigger]")!)
    expect(open.value).toBe(false)
    expect(container.querySelectorAll("button").length).toBe(1)
  })
})

describe("helpers", () => {
  it("highlights matches with the mark recipe", () => {
    const container = mount(`<Highlight text="Go team go" query="go" ignore-case match-all variant="subtle" />`, {
      Highlight,
    })
    expect(texts(container, "mark")).toEqual(["Go", "go"])
    expect(container.textContent).toBe("Go team go")
    expect(container.querySelector("mark")!.className).toContain("mark--variant_subtle")
  })

  it("formats for the locale, with options in either case", () => {
    const container = mount(
      `<LocaleProvider locale="de-DE"><FormatNumber :value="1234.5" :minimum-fraction-digits="2" /></LocaleProvider>`,
      { LocaleProvider, FormatNumber: Format.Number },
    )
    expect(container.textContent).toBe("1.234,50")
  })

  it("takes a plain format-style, in the browser and as the root on the server", async () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000)
    const container = mount(
      `<LocaleProvider locale="en-US"><p><FormatNumber :value="1234.5" formatStyle="currency" currency="USD" /></p>
        <p><FormatRelativeTime :value="date" format-style="short" class="ignored" /></p></LocaleProvider>`,
      { LocaleProvider, FormatNumber: Format.Number, FormatRelativeTime: Format.RelativeTime },
      { date },
    )
    expect(texts(container, "p")).toEqual(["$1,234.50", "3 hr. ago"])
    const Price = () => h(Format.Number, { value: 1234.5, formatStyle: "currency", currency: "USD" })
    expect(await renderToString(createSSRApp(Price))).toBe("$1,234.50")
  })

  it("turns on a format option written without a value", () => {
    const container = mount(
      `<LocaleProvider locale="en-US">
        <p><FormatNumber :value="2000" use-grouping /></p>
        <p><FormatNumber :value="2000" useGrouping /></p>
        <p><FormatNumber :value="2000" :use-grouping="false" /></p>
        <p><FormatTime value="14:30:15" with-seconds /></p>
        <p><FormatTime value="14:30:15" :with-seconds="false" /></p>
      </LocaleProvider>`,
      { LocaleProvider, FormatNumber: Format.Number, FormatTime: Format.Time },
    )
    expect(texts(container, "p")).toEqual(["2,000", "2,000", "2000", "14:30:15", "14:30"])
  })

  it("downloads unless its own click handler prevents it", async () => {
    const createObjectURL = vi.fn(() => "blob:x")
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() })
    const data = vi.fn(async () => "hello")
    const container = mount(
      `<DownloadTrigger :data="data" file-name="a.txt" mime-type="text/plain">Save</DownloadTrigger>
      <DownloadTrigger :data="data" file-name="a.txt" mime-type="text/plain" @click.prevent>Blocked</DownloadTrigger>`,
      { DownloadTrigger },
      { data },
    )
    const [save, blocked] = container.querySelectorAll("button")
    await click(blocked!)
    expect(data).not.toHaveBeenCalled()
    await click(save!)
    expect(data).toHaveBeenCalledTimes(1)
  })

  it("traps focus while enabled", async () => {
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
    const disabled = ref(true)
    const container = mount(
      `<button>Out</button><FocusTrap :disabled="disabled" @activate="active = true" @deactivate="active = false">
        <input /></FocusTrap>`,
      { FocusTrap },
      { disabled, active: ref(false) },
    )
    const [out, input] = [container.querySelector("button")!, container.querySelector("input")!]
    out.focus()
    disabled.value = false
    await settle()
    expect(document.activeElement).toBe(input)
    disabled.value = true
    await settle()
    out.focus()
    expect(document.activeElement).toBe(out)
  })
})
