import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as tabs from "@zag-js/tabs"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { createParts, definePrimitive, defineTrait, type ElementsOf, presence } from "../../src/web"

const Tabs = createParts(tabs, {
  root: { tag: "t-tabs", attributes: { defaultValue: String, value: String, loopFocus: Boolean } },
  list: "t-tabs-list",
  trigger: { tag: "t-tabs-trigger", child: "button", attributes: { value: String, disabled: Boolean } },
  content: { tag: "t-tabs-content", attributes: { value: String } },
})

const Accordion = createParts(accordion, {
  root: { tag: "t-accordion", attributes: { collapsible: Boolean, defaultValue: (value: string) => value.split(",") } },
  item: { tag: "t-accordion-item", attributes: { value: String, disabled: Boolean } },
  itemTrigger: { tag: "t-accordion-trigger", child: "button", from: "item" },
  itemContent: { tag: "t-accordion-content", from: "item" },
})

const Checkbox = createParts(checkbox, {
  root: { tag: "t-checkbox", child: "label", attributes: { defaultChecked: Boolean, name: String } },
  control: "t-checkbox-control",
  hiddenInput: { tag: "t-checkbox-input", child: "input" },
})

const Dialog = createParts(
  dialog,
  {
    root: { tag: "t-dialog", attributes: { defaultOpen: Boolean } },
    trigger: { tag: "t-dialog-trigger", child: "button" },
    content: "t-dialog-content",
    title: "t-dialog-title",
  },
  [presence({ parts: "content" })],
)

const badge = definePrimitive({
  name: "badge",
  props: ["tone"],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    getRootProps: ({ tone = "neutral" }: { tone?: "neutral" | "warm" } = {}) =>
      normalize.element({ "data-tone": tone, draggable: false }),
  }),
})
const Badge = createParts(badge, { root: { tag: "t-badge", attributes: { tone: String } } })

declare global {
  interface HTMLElementTagNameMap extends ElementsOf<typeof Tabs> {}
}

for (const parts of [Tabs, Accordion, Checkbox, Dialog, Badge]) parts.define()

const settle = () => new Promise((resolve) => setTimeout(resolve, 60))

async function mount(html: string) {
  document.body.innerHTML = html
  await settle()
}

const get = <E extends Element = HTMLElement>(selector: string) => document.querySelector<E>(selector)!

const tabsHtml = (attributes = `default-value="a"`) => `
  <t-tabs ${attributes}>
    <t-tabs-list aria-label="Settings">
      <t-tabs-trigger value="a"><button>A</button></t-tabs-trigger>
      <t-tabs-trigger value="b"><button>B</button></t-tabs-trigger>
    </t-tabs-list>
    <t-tabs-content value="a">First</t-tabs-content>
    <t-tabs-content value="b">Second</t-tabs-content>
  </t-tabs>`

const selected = () => get("[role=tab][aria-selected=true]").textContent

afterEach(async () => {
  document.body.innerHTML = ""
  document.documentElement.removeAttribute("dir")
  await settle()
})

describe("parts", () => {
  it("binds the native element inside and leaves the author's attributes", async () => {
    await mount(tabsHtml())
    expect(get("t-tabs-list").getAttribute("role")).toBe("tablist")
    expect(get("t-tabs-list").getAttribute("aria-label")).toBe("Settings")
    expect(get("button").getAttribute("role")).toBe("tab")
    expect(get("t-tabs-trigger").hasAttribute("role")).toBe(false)
    expect(selected()).toBe("A")
    expect(get("t-tabs-content[value=b]").hidden).toBe(true)
  })

  it("changes state from a click, the api and a property", async () => {
    await mount(tabsHtml())
    const changes: string[] = []
    get<InstanceType<typeof Tabs.Root>>("t-tabs").addEventListener("valuechange", (event) => {
      changes.push(event.detail.value!)
    })
    get("t-tabs-trigger[value=b] button").click()
    await settle()
    expect(selected()).toBe("B")
    document.querySelector("t-tabs")!.api!.setValue("a")
    await settle()
    expect(selected()).toBe("A")
    expect(changes).toEqual(["b", "a"])
  })

  it("follows a controlled value, last set wins", async () => {
    await mount(tabsHtml(`value="a"`))
    const root = document.querySelector("t-tabs")!
    get("t-tabs-trigger[value=b] button").click()
    await settle()
    expect(selected()).toBe("A")
    root.value = "b"
    await settle()
    expect(selected()).toBe("B")
    root.setAttribute("value", "a")
    await settle()
    expect(root.value).toBe("a")
    expect(selected()).toBe("A")
  })

  it("picks up parts and native elements that come later", async () => {
    await mount(tabsHtml())
    get("t-tabs-list").insertAdjacentHTML("beforeend", `<t-tabs-trigger value="c"></t-tabs-trigger>`)
    await settle()
    get("t-tabs-trigger[value=c]").innerHTML = "<button>C</button>"
    await settle()
    get("t-tabs-trigger[value=c] button").click()
    await settle()
    expect(selected()).toBe("C")
  })

  it("keeps its state when it moves and starts again when it comes back", async () => {
    await mount(tabsHtml() + "<main></main>")
    const root = document.querySelector("t-tabs")!
    get("t-tabs-trigger[value=b] button").click()
    await settle()
    get("main").append(root)
    await settle()
    expect(selected()).toBe("B")
    root.remove()
    await settle()
    expect(root.api).toBeUndefined()
    document.body.append(root)
    await settle()
    expect(selected()).toBe("A")
    get("t-tabs-trigger[value=b] button").click()
    await settle()
    expect(selected()).toBe("B")
  })

  it("takes over properties set before the element is defined", async () => {
    const Late = createParts(tabs, {
      root: { tag: "t-late", attributes: { defaultValue: String } },
      trigger: { tag: "t-late-trigger", child: "button", attributes: { value: String } },
    })
    document.body.innerHTML = `<t-late><t-late-trigger value="a"><button>A</button></t-late-trigger></t-late>`
    ;(get("t-late") as unknown as { defaultValue: string }).defaultValue = "a"
    Late.define()
    Late.define()
    await settle()
    expect(selected()).toBe("A")
  })

  it("reads the direction around it and works in a shadow root", async () => {
    document.documentElement.dir = "rtl"
    await mount("<div></div>")
    const shadow = get("div").attachShadow({ mode: "open" })
    shadow.innerHTML = tabsHtml()
    await settle()
    expect(shadow.querySelector("t-tabs-list")!.getAttribute("dir")).toBe("rtl")
    shadow.querySelector<HTMLElement>("t-tabs-trigger[value=b] button")!.click()
    await settle()
    expect(shadow.querySelector("[aria-selected=true]")!.textContent).toBe("B")
    document.documentElement.dir = "ltr"
    shadow.querySelector("t-tabs")!.api!.setValue("a")
    await settle()
    expect(shadow.querySelector("t-tabs-list")!.getAttribute("dir")).toBe("ltr")
  })

  it("gives the author's attributes back when it leaves", async () => {
    await mount(tabsHtml())
    const root = document.querySelector("t-tabs")!
    const button = get("button")
    button.tabIndex = 0
    root.dir = "rtl"
    document.body.innerHTML = ""
    await settle()
    expect(button.hasAttribute("role")).toBe(false)
    expect(root.outerHTML).not.toContain("data-tabs")
  })

  it("shares an item's props with the parts inside it", async () => {
    await mount(`
      <t-accordion default-value="one" collapsible>
        <t-accordion-item value="one">
          <t-accordion-trigger><button>One</button></t-accordion-trigger>
          <t-accordion-content>First</t-accordion-content>
        </t-accordion-item>
        <t-accordion-item value="two" disabled>
          <t-accordion-trigger><button>Two</button></t-accordion-trigger>
          <t-accordion-content>Second</t-accordion-content>
        </t-accordion-item>
      </t-accordion>`)
    const expanded = () => [...document.querySelectorAll("button")].map((el) => el.getAttribute("aria-expanded"))
    expect(expanded()).toEqual(["true", "false"])
    expect(document.querySelectorAll("button")[1]!.disabled).toBe(true)
    get("button").focus()
    get("button").click()
    await settle()
    expect(expanded()).toEqual(["false", "false"])
  })

  it("submits a hidden input with a form", async () => {
    await mount(`
      <form><t-checkbox name="terms"><label>
        <t-checkbox-input><input></t-checkbox-input><t-checkbox-control></t-checkbox-control>I agree
      </label></t-checkbox></form>`)
    const terms = () => new FormData(get<HTMLFormElement>("form")).get("terms")
    expect(terms()).toBeNull()
    get("input").click()
    await settle()
    expect(terms()).toBe("on")
    expect(get("t-checkbox-control").dataset.state).toBe("checked")
  })

  it("renders a static primitive and writes out `false`", async () => {
    await mount(`<t-badge tone="warm"></t-badge>`)
    expect(get("t-badge").dataset.tone).toBe("warm")
    expect(get("t-badge").getAttribute("draggable")).toBe("false")
  })

  it("leaves a tag alone that something else defined", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const taken = customElements.get("t-tabs")
    createParts(tabs, { root: "t-tabs" }).define()
    expect(customElements.get("t-tabs")).toBe(taken)
    expect(warn).toHaveBeenCalledWith("[ark-kit] <t-tabs> is already defined, so Tabs.Root is skipped.")
    warn.mockRestore()
  })

  it("warns about a part outside its root", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    await mount(`<t-tabs-list></t-tabs-list>`)
    expect(warn).toHaveBeenCalledWith("[ark-kit] <t-tabs-list> must be inside <t-tabs>.")
    warn.mockRestore()
  })
})

describe("traits", () => {
  it("shows and hides content with presence", async () => {
    await mount(`
      <t-dialog>
        <t-dialog-trigger><button>Open</button></t-dialog-trigger>
        <t-dialog-content><t-dialog-title>Hello</t-dialog-title></t-dialog-content>
      </t-dialog>`)
    const content = get("t-dialog-content")
    expect(content.hidden).toBe(true)
    get("button").click()
    await settle()
    expect(content.hidden).toBe(false)
    expect(content.dataset.state).toBe("open")
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    await settle()
    await settle()
    expect(content.dataset.state).toBe("closed")
    expect(content.hidden).toBe(true)
  })

  it("takes props of its own and patches parts", async () => {
    const clicks: string[] = []
    const stop = vi.fn()
    const Toned = createParts(
      tabs,
      {
        root: { tag: "t-toned", attributes: { defaultValue: String } },
        trigger: { tag: "t-toned-trigger", child: "button", attributes: { value: String } },
      },
      [
        defineTrait<{ tone: string }>({
          name: "tone",
          props: ["tone"],
          attributes: { tone: String },
          setup: (root) => ({
            part: (part, { props }) =>
              part === "trigger"
                ? { props: { "data-tone": root.props.tone, onClick: () => clicks.push(props.value) } }
                : undefined,
            stop,
          }),
        }),
      ],
    )
    Toned.define()
    await mount(`<t-toned tone="warm"><t-toned-trigger value="a"><button>A</button></t-toned-trigger></t-toned>`)
    expect(get("button").dataset.tone).toBe("warm")
    get("button").click()
    await settle()
    expect(clicks).toEqual(["a"])
    expect(selected()).toBe("A")
    get<InstanceType<typeof Toned.Root>>("t-toned").tone = "cool"
    await settle()
    expect(get("button").dataset.tone).toBe("cool")
    document.body.innerHTML = ""
    await settle()
    expect(stop).toHaveBeenCalledOnce()
  })
})
