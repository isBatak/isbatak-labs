import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as fieldMachine from "@zag-js/field"
import * as fieldsetMachine from "@zag-js/fieldset"
import * as menu from "@zag-js/menu"
import * as tabs from "@zag-js/tabs"
import { type ComputedRef, computed, defineComponent, h, inject, type InjectionKey, nextTick, provide, ref } from "vue"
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
  useSubmenu,
} from "../../src/vue"
import { mount, named, settle, unmountAll } from "./mount"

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

const MenuSub = defineComponent({
  props: { id: String },
  setup(props, { slots }) {
    const child = Menu.useMachine(props)
    const parts = useSubmenu(Menu.useContext(), child)
    return () => h(Menu.RootProvider, { value: child, parts }, () => slots.default?.())
  },
})

const components = {
  LocaleProvider,
  EnvironmentProvider,
  MenuSub,
  ...named("Field", Field),
  ...named("Fieldset", Fieldset),
  ...named("Dialog", Dialog),
  ...named("Tabs", Tabs),
  ...named("Checkbox", Checkbox),
  ...named("Menu", Menu),
  ...named("Accordion", Accordion),
  ...named("Plain", Plain),
}

const render = (template: string, state: Record<string, unknown> = {}, more: Record<string, any> = {}) =>
  mount({ components: { ...components, ...more }, setup: () => state, template })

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
    const language = ref("ar-SA")
    const { container } = render(
      `<LocaleProvider :locale="language">
        <CheckboxRoot /><CheckboxRoot dir="ltr" /><CheckboxRoot :dir="undefined" />
      </LocaleProvider>`,
      { language },
    )
    const dirs = () => [...container.querySelectorAll("label")].map((label) => label.dir)
    expect(dirs()).toEqual(["rtl", "ltr", "rtl"])
    language.value = "en-US"
    await settle()
    expect(dirs()).toEqual(["ltr", "ltr", "ltr"])
  })

  it("starts the machine in the environment's root", () => {
    const host = document.body.appendChild(document.createElement("div"))
    const shadow = host.attachShadow({ mode: "open" })
    let root: unknown
    const Probe = defineComponent(() => {
      root = Checkbox.useContext()!.service.scope.getRootNode()
      return () => null
    })
    render(
      `<EnvironmentProvider :value="getRoot"><CheckboxRoot><Probe /></CheckboxRoot></EnvironmentProvider>`,
      { getRoot: () => shadow },
      { Probe },
    )
    expect(root).toBe(shadow)
    host.remove()
  })
})

describe("field", () => {
  it("takes the field's state and ids and describes the hidden input", async () => {
    const invalid = ref(true)
    const { container } = render(
      `<FieldRoot id="terms" :invalid="invalid" required>
        <CheckboxRoot><CheckboxLabel>Terms</CheckboxLabel><CheckboxHiddenInput /></CheckboxRoot>
        <FieldLabel>Accept</FieldLabel><FieldErrorText>Required</FieldErrorText>
      </FieldRoot>`,
      { invalid },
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
    invalid.value = false
    await settle()
    expect(container.querySelector("label")!.hasAttribute("data-invalid")).toBe(false)
  })

  it("takes disabled from a fieldset without a field, and nothing outside both", () => {
    const { container } = render(`<FieldsetRoot disabled><CheckboxRoot /></FieldsetRoot><CheckboxRoot />`)
    const disabled = [...container.querySelectorAll("label")].map((el) => el.hasAttribute("data-disabled"))
    expect(disabled).toEqual([true, false])
  })
})

describe("presence", () => {
  const tree = `<DialogRoot lazy-mount unmount-on-exit v-bind="props">
    <DialogTrigger>Open</DialogTrigger>
    <DialogBackdrop />
    <DialogPositioner>
      <DialogContent><DialogTitle>Terms</DialogTitle><DialogCloseTrigger>Close</DialogCloseTrigger></DialogContent>
    </DialogPositioner>
  </DialogRoot>`

  it("mounts the content and the backdrop on open and unmounts both on close", async () => {
    const onExitComplete = vi.fn()
    const { container } = render(tree, { props: { onExitComplete } })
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
    const open = ref(true)
    const { container } = render(tree, { props: computed(() => ({ open: open.value })) })
    await settle()
    open.value = false
    await settle(80)
    expect(container.querySelector<HTMLElement>("[data-dialog-content]")?.dataset.state).toBe("closed")
    await settle(300)
    expect(container.querySelector("[data-dialog-content]")).toBeNull()
  })

  it("hides content that is mounted but closed, and shares the first part's presence", () => {
    const Probe = defineComponent(() => {
      const shared = usePresenceContext()
      return () => h("i", String(shared?.unmounted.value))
    })
    const { container } = render(
      `<MenuRoot><MenuContent /></MenuRoot><MenuRoot lazy-mount><Probe /></MenuRoot>`,
      {},
      { Probe },
    )
    const content = container.querySelector<HTMLElement>("[data-menu-content]")!
    expect(content.dataset.state).toBe("closed")
    expect(content.hidden).toBe(true)
    expect(container.querySelector("i")!.textContent).toBe("true")
  })

  it("mounts each tab's content on its first visit and keeps it", async () => {
    const { container } = render(`
      <TabsRoot default-value="one" lazy-mount>
        <TabsList><TabsTrigger value="one">One</TabsTrigger><TabsTrigger value="two">Two</TabsTrigger></TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </TabsRoot>`)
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
    `<AccordionItem value="${value}" data-item="${value}"><AccordionItemTrigger /><AccordionItemContent data-content /></AccordionItem>`
  const content = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > [data-content]`)
  const trigger = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > button`)!
  const toggle = async (value: string) => {
    trigger(value).focus()
    trigger(value).click()
    await settle()
  }

  it("opens and closes each item by itself", async () => {
    render(`<AccordionRoot :default-value="['a']" collapsible>${item("a")}${item("b")}</AccordionRoot>`)
    await settle()
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([false, true])
    expect(content("a")!.id).toBe(trigger("a").getAttribute("aria-controls"))
    await toggle("b")
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([true, false])
  })

  it("mounts on the first open and unmounts after closing", async () => {
    render(`<AccordionRoot collapsible lazy-mount unmount-on-exit>${item("a")}</AccordionRoot>`)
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
      <MenuRoot id="file" open>
        <MenuContent>
          <MenuItem value="new">New</MenuItem>
          <MenuSub id="share">
            <MenuTriggerItem>Share</MenuTriggerItem>
            <MenuContent><MenuItem value="email">Email</MenuItem></MenuContent>
          </MenuSub>
        </MenuContent>
      </MenuRoot>`)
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
    const hidden = ref(true)
    const layer = ref("inner")
    const { container } = render(
      `<PlainRoot :parts="{ root: { props: { 'data-from': 'root' } }, label: { props: { 'data-layer': 'root' } } }">
        <PlainPartProps :parts="{ label: { props: { 'data-layer': 'outer' } }, control: { unmount: hidden } }">
          <PlainPartProps :parts="{ label: () => ({ props: { 'data-layer': layer } }) }">
            <PlainControl /><PlainLabel data-user="yes">Terms</PlainLabel>
          </PlainPartProps>
        </PlainPartProps>
      </PlainRoot>`,
      { hidden, layer },
    )
    const label = container.querySelector("span")!
    expect(container.querySelector("label")!.dataset.from).toBe("root")
    expect(container.querySelector("[data-checkbox-control]")).toBeNull()
    expect([label.dataset.layer, label.dataset.user]).toEqual(["inner", "yes"])
    hidden.value = false
    layer.value = "next"
    await nextTick()
    expect(container.querySelector("[data-checkbox-control]")).not.toBeNull()
    expect(container.querySelector("span")).toBe(label)
    expect(label.dataset.layer).toBe("next")
  })

  it("gives a patch's ref the element, through as-child too, and null when it unmounts", async () => {
    const shown = ref(true)
    const refs: (string | null)[] = []
    const parts = { label: { ref: (element: HTMLElement | null) => refs.push(element && element.localName) } }
    render(
      `<PlainRoot :parts="parts"><PlainLabel v-if="shown" as-child><!-- bold --><b>Terms</b></PlainLabel></PlainRoot>`,
      { shown, parts },
    )
    expect(refs).toEqual(["b"])
    shown.value = false
    await nextTick()
    expect(refs).toEqual(["b", null])
  })

  it("stops at a nested Root of the same parts", () => {
    const { container } = render(`
      <PlainRoot><PlainPartProps :parts="{ label: { props: { 'data-outer': '' } } }">
        <PlainRoot><PlainLabel>Inner</PlainLabel></PlainRoot>
      </PlainPartProps></PlainRoot>`)
    expect(container.querySelector("span")).not.toBeNull()
    expect(container.querySelector("[data-outer]")).toBeNull()
  })

  it("warns about two getters for one part and two traits with one prop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const parts = { label: { getProps: () => ({}) } }
    render(`<PlainRoot :parts="parts"><PlainPartProps :parts="parts"><PlainLabel /></PlainPartProps></PlainRoot>`, {
      parts,
    })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Checkbox.Label: more than one patch"))
    const a = defineTrait<{ open?: boolean }>({ name: "a", props: ["open"] })
    const b = defineTrait<{ open?: boolean }>({ name: "b", props: ["open"] })
    createParts(checkbox, { root: "label" }, [a, b])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"a" and "b" both take the `open` prop'))
  })
})

describe("useMachine, RootProvider and createController", () => {
  it("renders the parts from a scope started outside", async () => {
    const checked = ref(true)
    const Controlled = defineComponent({
      components,
      setup: () => ({
        scope: Checkbox.useMachine(() => ({
          modelValue: checked.value,
          "onUpdate:modelValue": (next) => (checked.value = next === true),
        })),
      }),
      template: `<CheckboxRootProvider :value="scope" class="terms">
        <CheckboxLabel>{{ scope.api.value.checked ? "Agreed" : "Agree" }}</CheckboxLabel><CheckboxHiddenInput />
      </CheckboxRootProvider>`,
    })
    const { container } = mount(Controlled)
    await settle()
    expect(container.querySelector(".terms span")!.textContent).toBe("Agreed")
    container.querySelector("input")!.click()
    await settle()
    expect(checked.value).toBe(false)
    expect(container.querySelector(".terms span")!.textContent).toBe("Agree")
  })

  it("reaches the api from outside Root while it is mounted", async () => {
    const controller = Tabs.createController()
    const shown = ref(true)
    const { container } = render(
      `<output>{{ controller.api.value?.value ?? "none" }}</output>
      <TabsRoot v-if="shown" default-value="one" :controller="controller"><TabsList /></TabsRoot>`,
      { controller, shown },
    )
    await settle()
    const output = container.querySelector("output")!
    expect(output.textContent).toBe("one")
    controller.api.value!.setValue("two")
    await settle()
    expect(output.textContent).toBe("two")
    shown.value = false
    await settle()
    expect(output.textContent).toBe("none")
    type Api = ReturnType<typeof Tabs.useMachine>["api"]["value"]
    expectTypeOf(controller.api).toEqualTypeOf<ComputedRef<Api | undefined>>()
  })

  it("warns when two Roots share a controller and keeps the last", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const controller = Tabs.createController()
    const first = ref(true)
    render(
      `<TabsRoot v-if="first" default-value="one" :controller="controller" />
      <TabsRoot default-value="two" :controller="controller" />`,
      { controller, first },
    )
    await settle()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("one controller drives two Roots"))
    first.value = false
    await settle()
    expect(controller.api.value?.value).toBe("two")
  })
})

describe("defineTrait", () => {
  const ToneKey: InjectionKey<() => string> = Symbol("tone")

  const tone = defineTrait<{ tone?: "warm" | "cool"; muted?: boolean }, () => string>({
    name: "tone",
    props: ["tone", "muted"],
    booleans: ["muted"],
    useScope: ({ props }) => {
      const read = () => (props.muted ? "muted" : (props.tone ?? "cool"))
      provide(ToneKey, read)
      return read
    },
    part:
      (_part, { state, api }) =>
      () => ({ props: { "data-tone": state?.(), "data-checked": String(api.value.checked) } }),
  })

  const Toned = createParts(checkbox, { root: "label", label: "span" }, [tone])

  it("takes its Root props, provides to the components inside, patches every part and follows its props", async () => {
    const value = ref("warm")
    const muted = ref(false)
    const Probe = defineComponent(() => {
      const context = inject(ToneKey)!
      return () => h("i", context())
    })
    const { container } = render(
      `<TonedRoot :tone="value" :muted="muted" default-checked><TonedLabel>Terms</TonedLabel><Probe /></TonedRoot>
      <TonedRoot muted class="bare" />`,
      { value, muted },
      { ...named("Toned", Toned), Probe },
    )
    const tones = () => [
      container.querySelector("label")!.dataset.tone,
      container.querySelector("span")!.dataset.tone,
      container.querySelector("i")!.textContent,
    ]
    expect(container.querySelector("label")!.hasAttribute("tone")).toBe(false)
    expect(container.querySelector("span")!.dataset.checked).toBe("true")
    expect(container.querySelector<HTMLElement>(".bare")!.dataset.tone).toBe("muted")
    expect(tones()).toEqual(["warm", "warm", "warm"])
    value.value = "cool"
    await nextTick()
    expect(tones()).toEqual(["cool", "cool", "cool"])
    muted.value = true
    await nextTick()
    expect(tones()).toEqual(["muted", "muted", "muted"])
  })

  it("types Root with every trait's props", () => {
    expectTypeOf<InstanceType<typeof Toned.Root>["$props"]>().toHaveProperty("tone")
    expectTypeOf<InstanceType<typeof Menu.Root>["$props"]>().toHaveProperty("lazyMount")
    expectTypeOf<InstanceType<typeof Menu.RootProvider>["$props"]>().toHaveProperty("unmountOnExit")
    // @ts-expect-error menu has no `nope` part
    void (() => h(Menu.PartProps, { parts: { nope: {} } }))
  })
})
