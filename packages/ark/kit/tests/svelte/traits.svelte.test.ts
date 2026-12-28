import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as fieldMachine from "@zag-js/field"
import * as fieldsetMachine from "@zag-js/fieldset"
import * as menu from "@zag-js/menu"
import * as tabs from "@zag-js/tabs"
import { type ComponentProps, getContext, setContext } from "svelte"
import {
  createParts,
  defineTrait,
  eachCollapsible,
  eachPresence,
  environment,
  EnvironmentProvider,
  field,
  fieldset,
  locale,
  LocaleProvider,
  presence,
  provideField,
  provideFieldset,
  usePresenceContext,
} from "../../src/svelte"
import MenuSub from "./menu-sub.svelte"
import { mount, reactive, settle, unmountAll } from "./mount.svelte"
import Probe from "./probe.svelte"
import Scoped from "./scoped.svelte"

const Field = createParts(fieldMachine, { root: "div", label: "label", input: "input", errorText: "span" }, [
  locale,
  environment,
  fieldset,
  provideField,
])

const Fieldset = createParts(fieldsetMachine, { root: "fieldset", legend: "legend" }, [locale, provideFieldset])

const Dialog = createParts(
  dialog,
  { trigger: "button", backdrop: "div", positioner: "div", content: "div", title: "h2", closeTrigger: "button" },
  [locale, presence({ parts: ["content", "backdrop"], gate: ["positioner"], controls: ["trigger"] })],
)

const Tabs = createParts(tabs, { root: "div", list: "div", trigger: "button", content: "div" }, [
  locale,
  eachPresence({ part: "content", present: (api, own) => api.value === own.value, immediate: true }),
])

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" }, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) }),
])

const Menu = createParts(
  menu,
  { trigger: "button", positioner: "div", content: "div", item: "div", triggerItem: "div" },
  [locale, presence({ parts: "content", gate: ["positioner"] })],
)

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

const Plain = createParts(checkbox, { root: "label", control: "div", label: "span" })

const components = {
  LocaleProvider,
  EnvironmentProvider,
  Field,
  Fieldset,
  Dialog,
  Tabs,
  Checkbox,
  Menu,
  MenuSub,
  Accordion,
  Plain,
  Probe,
}

const render = (template: string, scope: Record<string, unknown> = {}) => mount(template, { ...components, ...scope })

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

afterEach(() => {
  unmountAll()
  vi.restoreAllMocks()
})

describe("locale and environment", () => {
  it("passes dir from the LocaleProvider, follows it, and lets the user's props win", async () => {
    const s = reactive({ language: "ar-SA" })
    const { container } = render(
      `<LocaleProvider locale={s.language}>
        <Checkbox.Root /><Checkbox.Root dir="ltr" /><Checkbox.Root dir={undefined} />
      </LocaleProvider>`,
      { s },
    )
    const dirs = () => [...container.querySelectorAll("label")].map((label) => label.dir)
    expect(dirs()).toEqual(["rtl", "ltr", "rtl"])
    s.language = "en-US"
    await settle()
    expect(dirs()).toEqual(["ltr", "ltr", "ltr"])
  })

  it("starts the machine in the environment's root", () => {
    const host = document.body.appendChild(document.createElement("div"))
    const shadow = host.attachShadow({ mode: "open" })
    let root: unknown
    const read = () => {
      root = Checkbox.useContext()!.service.scope.getRootNode()
      return () => ""
    }
    render(
      `<EnvironmentProvider value={getRoot}><Checkbox.Root><Probe {read} /></Checkbox.Root></EnvironmentProvider>`,
      {
        getRoot: () => shadow,
        read,
      },
    )
    expect(root).toBe(shadow)
    host.remove()
  })
})

describe("field", () => {
  it("takes the field's state and ids and describes the hidden input", async () => {
    const s = reactive({ invalid: true })
    const { container } = render(
      `<Field.Root id="terms" invalid={s.invalid} required>
        <Checkbox.Root><Checkbox.Label>Terms</Checkbox.Label><Checkbox.HiddenInput /></Checkbox.Root>
        <Field.Label>Accept</Field.Label><Field.ErrorText>Required</Field.ErrorText>
      </Field.Root>`,
      { s },
    )
    await settle()
    const input = container.querySelector("input")!
    const fieldLabel = [...container.querySelectorAll("label")].find((label) => label.textContent === "Accept")!
    const errorText = [...container.querySelectorAll("span")].find((span) => span.textContent === "Required")!
    expect(input.id).toBeTruthy()
    expect(fieldLabel.htmlFor).toBe(input.id)
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toContain(errorText.id)
    expect(container.querySelector("label")!.hasAttribute("data-invalid")).toBe(true)
    s.invalid = false
    await settle()
    expect(container.querySelector("label")!.hasAttribute("data-invalid")).toBe(false)
  })

  it("takes disabled from a fieldset without a field, and nothing outside both", () => {
    const { container } = render(`<Fieldset.Root disabled><Checkbox.Root /></Fieldset.Root><Checkbox.Root />`)
    const disabled = [...container.querySelectorAll("label")].map((el) => el.hasAttribute("data-disabled"))
    expect(disabled).toEqual([true, false])
  })
})

describe("presence", () => {
  const tree = `<Dialog.Root lazyMount unmountOnExit {...props()}>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Backdrop />
    <Dialog.Positioner>
      <Dialog.Content><Dialog.Title>Terms</Dialog.Title><Dialog.CloseTrigger>Close</Dialog.CloseTrigger></Dialog.Content>
    </Dialog.Positioner>
  </Dialog.Root>`

  it("mounts the content and the backdrop on open and unmounts both on close", async () => {
    const onExitComplete = vi.fn()
    const { container } = render(tree, { props: () => ({ onExitComplete }) })
    await settle()
    const trigger = container.querySelector("button")!
    expect(
      container.querySelector("[data-dialog-content], [data-dialog-backdrop], [data-dialog-positioner]"),
    ).toBeNull()
    expect(trigger.hasAttribute("aria-controls")).toBe(false)
    trigger.click()
    await settle()
    const content = container.querySelector<HTMLElement>("[data-dialog-content]")!
    expect(content.dataset.state).toBe("open")
    expect(content.hidden).toBe(false)
    expect(container.querySelector<HTMLElement>("[data-dialog-backdrop]")!.dataset.state).toBe("open")
    expect(trigger.getAttribute("aria-controls")).toBe(content.id)
    container.querySelector<HTMLElement>("[data-dialog-close-trigger]")!.click()
    await settle()
    expect(container.querySelector("[data-dialog-content], [data-dialog-backdrop]")).toBeNull()
    expect(onExitComplete).toHaveBeenCalledTimes(1)
  })

  it("waits for the exit animation of content that was open from the start", async () => {
    const original = window.getComputedStyle.bind(window)
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      const styles = original(element, pseudo)
      if (!element.hasAttribute("data-dialog-content")) return styles
      return new Proxy(styles, {
        get(target, key) {
          if (key === "animationName") return element.getAttribute("data-state") === "closed" ? "fade-out" : "none"
          if (key === "animationDuration") return "0.2s"
          const value = Reflect.get(target, key)
          return typeof value === "function" ? value.bind(target) : value
        },
      })
    })
    const s = reactive({ open: true })
    const { container } = render(tree, { props: () => ({ open: s.open }) })
    await settle()
    s.open = false
    await settle(80)
    expect(container.querySelector<HTMLElement>("[data-dialog-content]")?.dataset.state).toBe("closed")
    await settle(300)
    expect(container.querySelector("[data-dialog-content]")).toBeNull()
  })

  it("hides content that is mounted but closed, and shares the first part's presence", () => {
    const read = () => {
      const shared = usePresenceContext()
      return () => shared?.unmounted
    }
    const { container } = render(
      `<Menu.Root><Menu.Content /></Menu.Root><Menu.Root lazyMount><Probe {read} /></Menu.Root>`,
      { read },
    )
    const content = container.querySelector<HTMLElement>("[data-menu-content]")!
    expect(content.dataset.state).toBe("closed")
    expect(content.hidden).toBe(true)
    expect(container.querySelector("i")!.textContent).toBe("true")
  })

  it("mounts each tab's content on its first visit and keeps it", async () => {
    const { container } = render(`
      <Tabs.Root defaultValue="one" lazyMount>
        <Tabs.List><Tabs.Trigger value="one">One</Tabs.Trigger><Tabs.Trigger value="two">Two</Tabs.Trigger></Tabs.List>
        <Tabs.Content value="one">First</Tabs.Content>
        <Tabs.Content value="two">Second</Tabs.Content>
      </Tabs.Root>`)
    await settle()
    const contents = () => [...container.querySelectorAll<HTMLElement>("[data-tabs-content]")]
    expect(contents().map((el) => el.textContent)).toEqual(["First"])
    container.querySelectorAll("button")[1]!.click()
    await settle()
    expect(contents().map((el) => [el.textContent, el.hidden])).toEqual([
      ["First", true],
      ["Second", false],
    ])
  })
})

describe("eachCollapsible", () => {
  const item = (value: string) =>
    `<Accordion.Item value="${value}" data-item="${value}"><Accordion.ItemTrigger /><Accordion.ItemContent data-content /></Accordion.Item>`
  const content = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > [data-content]`)
  const trigger = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > button`)!
  const toggle = async (value: string) => {
    trigger(value).focus()
    trigger(value).click()
    await settle()
  }

  it("opens and closes each item by itself", async () => {
    render(`<Accordion.Root defaultValue={['a']} collapsible>${item("a")}${item("b")}</Accordion.Root>`)
    await settle()
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([false, true])
    expect(content("a")!.id).toBe(trigger("a").getAttribute("aria-controls"))
    await toggle("b")
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([true, false])
  })

  it("mounts on the first open and unmounts after closing", async () => {
    render(`<Accordion.Root collapsible lazyMount unmountOnExit>${item("a")}</Accordion.Root>`)
    await settle()
    expect(content("a")).toBeNull()
    expect(trigger("a").hasAttribute("aria-controls")).toBe(false)
    await toggle("a")
    expect(trigger("a").getAttribute("aria-controls")).toBe(content("a")!.id)
    await toggle("a")
    expect(content("a")).toBeNull()
  })
})

describe("submenu", () => {
  it("links a Sub built from useMachine, RootProvider and useSubmenu to its parent", async () => {
    const { container } = render(`
      <Menu.Root id="file" open>
        <Menu.Content>
          <Menu.Item value="new">New</Menu.Item>
          <MenuSub {Menu} id="share">
            <Menu.TriggerItem>Share</Menu.TriggerItem>
            <Menu.Content><Menu.Item value="email">Email</Menu.Item></Menu.Content>
          </MenuSub>
        </Menu.Content>
      </Menu.Root>`)
    await settle()
    const triggerItem = container.querySelector<HTMLElement>("#share\\:trigger")!
    const child = container.querySelector<HTMLElement>("#share\\:content")!
    expect(triggerItem.getAttribute("role")).toBe("menuitem")
    expect(triggerItem.getAttribute("aria-controls")).toBe(child.id)
    expect(child.dataset.state).toBe("closed")
    triggerItem.click()
    await settle()
    expect(child.dataset.state).toBe("open")
  })
})

describe("PartProps", () => {
  it("patches the root and deeper parts in order, and follows a ref", async () => {
    const s = reactive({ hidden: true, layer: "inner" })
    const { container } = render(
      `<Plain.Root parts={{ root: { props: { "data-from": "root" } }, label: { props: { "data-layer": "root" } } }}>
        <Plain.PartProps parts={{ label: { props: { "data-layer": "outer" } }, control: { unmount: s.hidden } }}>
          <Plain.PartProps parts={{ label: () => ({ props: { "data-layer": s.layer } }) }}>
            <Plain.Control /><Plain.Label data-user="yes">Terms</Plain.Label>
          </Plain.PartProps>
        </Plain.PartProps>
      </Plain.Root>`,
      { s },
    )
    const label = container.querySelector("span")!
    expect(container.querySelector("label")!.dataset.from).toBe("root")
    expect(container.querySelector("[data-checkbox-control]")).toBeNull()
    expect([label.dataset.layer, label.dataset.user]).toEqual(["inner", "yes"])
    s.hidden = false
    s.layer = "next"
    await settle()
    expect(container.querySelector("[data-checkbox-control]")).not.toBeNull()
    expect(container.querySelector("span")).toBe(label)
    expect(label.dataset.layer).toBe("next")
  })

  it("gives a patch's ref the element, through asChild too, and null when it unmounts", async () => {
    const s = reactive({ shown: true })
    const refs: (string | null)[] = []
    const parts = { label: { ref: (element: HTMLElement | null) => refs.push(element && element.localName) } }
    render(
      `<Plain.Root {parts}>{#if s.shown}<Plain.Label>{#snippet asChild(props)}<b {...props()}>Terms</b>{/snippet}</Plain.Label>{/if}</Plain.Root>`,
      { s, parts },
    )
    expect(refs).toEqual(["b"])
    s.shown = false
    await settle()
    expect(refs).toEqual(["b", null])
  })

  it("stops at a nested Root of the same parts", () => {
    const { container } = render(`
      <Plain.Root><Plain.PartProps parts={{ label: { props: { "data-outer": "" } } }}>
        <Plain.Root><Plain.Label>Inner</Plain.Label></Plain.Root>
      </Plain.PartProps></Plain.Root>`)
    expect(container.querySelector("span")).not.toBeNull()
    expect(container.querySelector("[data-outer]")).toBeNull()
  })

  it("warns about two getters for one part and two traits with one prop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const parts = { label: { getProps: () => ({}) } }
    render(`<Plain.Root {parts}><Plain.PartProps {parts}><Plain.Label /></Plain.PartProps></Plain.Root>`, { parts })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Checkbox.Label: more than one patch"))
    const a = defineTrait<{ open?: boolean }>({ name: "a", props: ["open"] })
    const b = defineTrait<{ open?: boolean }>({ name: "b", props: ["open"] })
    createParts(checkbox, { root: "label" }, [a, b])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"a" and "b" both take the `open` prop'))
  })
})

describe("useMachine, RootProvider and createController", () => {
  it("renders the parts from a scope started outside, and writes to a setter among its props", async () => {
    const s = reactive<{ checked: checkbox.CheckedState }>({ checked: true })
    const useScope = () =>
      Checkbox.useMachine({
        id: "terms",
        get checked() {
          return s.checked
        },
        set checked(next) {
          s.checked = next
        },
      })
    const { container } = mount(
      `<Scoped {useScope}>{#snippet children(scope)}<Checkbox.RootProvider value={scope} class="terms">
        <Checkbox.Label>{scope.api.checked ? "Agreed" : "Agree"}</Checkbox.Label><Checkbox.HiddenInput />
      </Checkbox.RootProvider>{/snippet}</Scoped>`,
      { Checkbox, Scoped, useScope },
    )
    await settle()
    expect(container.querySelector(".terms span")!.textContent).toBe("Agreed")
    container.querySelector("input")!.click()
    await settle()
    expect(s.checked).toBe(false)
    expect(container.querySelector(".terms span")!.textContent).toBe("Agree")
  })

  it("reaches the api from outside Root while it is mounted", async () => {
    const controller = Tabs.createController()
    const s = reactive({ shown: true })
    const { container } = render(
      `<output>{controller.api?.value ?? "none"}</output>
      {#if s.shown}<Tabs.Root defaultValue="one" {controller}><Tabs.List /></Tabs.Root>{/if}`,
      { controller, s },
    )
    await settle()
    const output = container.querySelector("output")!
    expect(output.textContent).toBe("one")
    controller.api!.setValue("two")
    await settle()
    expect(output.textContent).toBe("two")
    s.shown = false
    await settle()
    expect(output.textContent).toBe("none")
    type Api = ReturnType<typeof Tabs.useMachine>["api"]
    expectTypeOf(controller.api).toEqualTypeOf<Api | undefined>()
  })

  it("warns when two Roots share a controller and keeps the last", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const controller = Tabs.createController()
    const s = reactive({ first: true })
    render(
      `{#if s.first}<Tabs.Root defaultValue="one" {controller} />{/if}<Tabs.Root defaultValue="two" {controller} />`,
      { controller, s },
    )
    await settle()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("one controller drives two Roots"))
    const kept = controller.api?.value
    s.first = false
    await settle()
    expect([kept, controller.api?.value]).toEqual(["two", "two"])
  })
})

describe("defineTrait", () => {
  const ToneKey = Symbol("tone")

  const tone = defineTrait<{ tone?: "warm" | "cool" }, () => string>({
    name: "tone",
    props: ["tone"],
    useScope: ({ props }) => setContext(ToneKey, () => props.tone ?? "cool"),
    part: (_part, ctx) => () => ({ props: { "data-tone": ctx.state?.(), "data-checked": String(ctx.api.checked) } }),
  })

  const Toned = createParts(checkbox, { root: "label", label: "span" }, [tone])

  it("takes its Root props, provides to the components inside, patches every part and follows its props", async () => {
    const s = reactive({ tone: "warm" })
    const read = () => getContext<() => string>(ToneKey)
    const { container } = render(
      `<Toned.Root tone={s.tone} defaultChecked><Toned.Label>Terms</Toned.Label><Probe {read} /></Toned.Root>`,
      { s, Toned, read },
    )
    const tones = () => [
      container.querySelector("label")!.dataset.tone,
      container.querySelector("span")!.dataset.tone,
      container.querySelector("i")!.textContent,
    ]
    expect(container.querySelector("label")!.hasAttribute("tone")).toBe(false)
    expect(container.querySelector("span")!.dataset.checked).toBe("true")
    expect(tones()).toEqual(["warm", "warm", "warm"])
    s.tone = "cool"
    await settle()
    expect(tones()).toEqual(["cool", "cool", "cool"])
  })

  it("types Root with every trait's props", () => {
    expectTypeOf<ComponentProps<typeof Toned.Root>>().toHaveProperty("tone")
    expectTypeOf<ComponentProps<typeof Menu.Root>>().toHaveProperty("lazyMount")
    expectTypeOf<ComponentProps<typeof Menu.RootProvider>>().toHaveProperty("unmountOnExit")
    // @ts-expect-error menu has no `nope` part
    void ({ parts: { nope: {} } } satisfies ComponentProps<typeof Menu.PartProps>)
  })
})
