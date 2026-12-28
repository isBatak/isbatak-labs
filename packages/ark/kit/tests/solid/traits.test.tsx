import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as fieldMachine from "@zag-js/field"
import * as fieldsetMachine from "@zag-js/fieldset"
import * as menu from "@zag-js/menu"
import * as tabs from "@zag-js/tabs"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createContext, createSignal, flush, useContext } from "solid-js"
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
} from "../../src/solid"
import { mount, settle, unmountAll } from "./mount"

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

function MenuSub(props: Omit<ComponentProps<typeof Menu.Root>, "parts">) {
  const parent = Menu.useContext()
  const child = Menu.useMachine(props)
  const parts = useSubmenu(parent, child)
  return (
    <Menu.RootProvider value={child} parts={parts}>
      {props.children}
    </Menu.RootProvider>
  )
}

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
    const [language, setLanguage] = createSignal("ar-SA")
    const { container } = mount(() => (
      <LocaleProvider locale={language()}>
        <Checkbox.Root class="context" />
        <Checkbox.Root class="own" dir="ltr" />
        <Checkbox.Root class="unset" dir={undefined} />
      </LocaleProvider>
    ))
    const dirs = () => [...container.querySelectorAll("label")].map((label) => label.dir)
    expect(dirs()).toEqual(["rtl", "ltr", "rtl"])
    setLanguage("en-US")
    await settle()
    expect(dirs()).toEqual(["ltr", "ltr", "ltr"])
  })

  it("starts the machine in the environment's root", async () => {
    const host = document.body.appendChild(document.createElement("div"))
    const shadow = host.attachShadow({ mode: "open" })
    let root: unknown
    const Probe = () => {
      root = Checkbox.useContext()!.service.scope.getRootNode()
      return null
    }
    mount(() => (
      <EnvironmentProvider value={shadow}>
        <Checkbox.Root>
          <Probe />
        </Checkbox.Root>
      </EnvironmentProvider>
    ))
    expect(root).toBe(shadow)
    host.remove()
  })
})

describe("field", () => {
  it("takes the field's state and ids and describes the hidden input", async () => {
    const [invalid, setInvalid] = createSignal(true)
    const { container } = mount(() => (
      <Field.Root id="terms" invalid={invalid()} required>
        <Checkbox.Root>
          <Checkbox.Label>Terms</Checkbox.Label>
          <Checkbox.HiddenInput />
        </Checkbox.Root>
        <Field.Label>Accept</Field.Label>
        <Field.ErrorText>Required</Field.ErrorText>
      </Field.Root>
    ))
    await settle()
    const input = container.querySelector("input")!
    const fieldLabel = [...container.querySelectorAll("label")].find((label) => label.textContent === "Accept")!
    const errorText = [...container.querySelectorAll("span")].find((span) => span.textContent === "Required")!
    expect(input.id).toBeTruthy()
    expect(fieldLabel.htmlFor).toBe(input.id)
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toContain(errorText.id)
    expect(container.querySelector("label")!.hasAttribute("data-invalid")).toBe(true)
    setInvalid(false)
    await settle()
    expect(container.querySelector("label")!.hasAttribute("data-invalid")).toBe(false)
  })

  it("takes disabled from a fieldset without a field, and nothing outside both", () => {
    const { container } = mount(() => (
      <>
        <Fieldset.Root disabled>
          <Checkbox.Root />
        </Fieldset.Root>
        <Checkbox.Root />
      </>
    ))
    expect([...container.querySelectorAll("label")].map((el) => el.hasAttribute("data-disabled"))).toEqual([
      true,
      false,
    ])
  })
})

describe("presence", () => {
  const tree = (props: Partial<ComponentProps<typeof Dialog.Root>> = {}) => (
    <Dialog.Root lazyMount unmountOnExit {...props}>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>Terms</Dialog.Title>
          <Dialog.CloseTrigger>Close</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  )

  it("mounts the content and the backdrop on open and unmounts both on close", async () => {
    const onExitComplete = vi.fn()
    const { container } = mount(() => tree({ onExitComplete }))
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
    const [open, setOpen] = createSignal(true)
    const { container } = mount(() =>
      tree({
        get open() {
          return open()
        },
      }),
    )
    await settle()
    setOpen(false)
    await settle(80)
    expect(container.querySelector<HTMLElement>("[data-dialog-content]")?.dataset.state).toBe("closed")
    await settle(300)
    expect(container.querySelector("[data-dialog-content]")).toBeNull()
  })

  it("hides content that is mounted but closed, and shares the first part's presence", () => {
    const Probe = () => {
      const presence = usePresenceContext()
      return <i>{String(presence?.unmounted())}</i>
    }
    const { container } = mount(() => (
      <>
        <Menu.Root>
          <Menu.Content />
        </Menu.Root>
        <Menu.Root lazyMount>
          <Probe />
        </Menu.Root>
      </>
    ))
    const content = container.querySelector<HTMLElement>("[data-menu-content]")!
    expect(content.dataset.state).toBe("closed")
    expect(content.hidden).toBe(true)
    expect(container.querySelector("i")!.textContent).toBe("true")
  })

  it("mounts each tab's content on its first visit and keeps it", async () => {
    const { container } = mount(() => (
      <Tabs.Root defaultValue="one" lazyMount>
        <Tabs.List>
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="one">First</Tabs.Content>
        <Tabs.Content value="two">Second</Tabs.Content>
      </Tabs.Root>
    ))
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
  const Item = (props: { value: string }) => (
    <Accordion.Item value={props.value} data-item={props.value}>
      <Accordion.ItemTrigger />
      <Accordion.ItemContent data-content="" />
    </Accordion.Item>
  )
  const content = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > [data-content]`)
  const trigger = (value: string) => document.querySelector<HTMLElement>(`[data-item="${value}"] > button`)!
  const toggle = async (value: string) => {
    trigger(value).focus()
    trigger(value).click()
    await settle()
  }

  it("opens and closes each item by itself", async () => {
    mount(() => (
      <Accordion.Root defaultValue={["a"]} collapsible>
        <Item value="a" />
        <Item value="b" />
      </Accordion.Root>
    ))
    await settle()
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([false, true])
    expect(content("a")!.id).toBe(trigger("a").getAttribute("aria-controls"))
    await toggle("b")
    expect([content("a")!.hidden, content("b")!.hidden]).toEqual([true, false])
  })

  it("mounts on the first open and unmounts after closing", async () => {
    mount(() => (
      <Accordion.Root collapsible lazyMount unmountOnExit>
        <Item value="a" />
      </Accordion.Root>
    ))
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
  it("links a Sub built from use, RootProvider and useSubmenu to its parent", async () => {
    const { container } = mount(() => (
      <Menu.Root id="file" open>
        <Menu.Content>
          <Menu.Item value="new">New</Menu.Item>
          <MenuSub id="share">
            <Menu.TriggerItem>Share</Menu.TriggerItem>
            <Menu.Content>
              <Menu.Item value="email">Email</Menu.Item>
            </Menu.Content>
          </MenuSub>
        </Menu.Content>
      </Menu.Root>
    ))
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
  const Plain = createParts(checkbox, { root: "label", control: "div", label: "span" })

  it("patches the root and deeper parts in order, and follows a signal", () => {
    const [hidden, setHidden] = createSignal(true)
    const [layer, setLayer] = createSignal("inner")
    const { container } = mount(() => (
      <Plain.Root parts={{ root: { props: { "data-from": "root" } }, label: { props: { "data-layer": "root" } } }}>
        <Plain.PartProps parts={{ label: { props: { "data-layer": "outer" } }, control: { unmount: hidden() } }}>
          <Plain.PartProps parts={{ label: () => ({ props: { "data-layer": layer() } }) }}>
            <Plain.Control />
            <Plain.Label data-user="yes">Terms</Plain.Label>
          </Plain.PartProps>
        </Plain.PartProps>
      </Plain.Root>
    ))
    const label = container.querySelector("span")!
    expect(container.querySelector("label")!.dataset.from).toBe("root")
    expect(container.querySelector("[data-checkbox-control]")).toBeNull()
    expect([label.dataset.layer, label.dataset.user]).toEqual(["inner", "yes"])
    setHidden(false)
    setLayer("next")
    flush()
    expect(container.querySelector("[data-checkbox-control]")).not.toBeNull()
    expect(container.querySelector("span")).toBe(label)
    expect(label.dataset.layer).toBe("next")
  })

  it("composes a patch's ref with the user's and wraps the element", () => {
    const refs: string[] = []
    const { container } = mount(() => (
      <Plain.Root
        parts={{ label: { ref: () => refs.push("patch"), wrap: (children: () => JSX.Element) => <b>{children()}</b> } }}
      >
        <Plain.Label ref={() => refs.push("user")} />
      </Plain.Root>
    ))
    expect(refs).toEqual(["patch", "user"])
    expect(container.querySelector("b > span")).not.toBeNull()
  })

  it("stops at a nested Root of the same parts", () => {
    const { container } = mount(() => (
      <Plain.Root>
        <Plain.PartProps parts={{ label: { props: { "data-outer": "" } } }}>
          <Plain.Root>
            <Plain.Label>Inner</Plain.Label>
          </Plain.Root>
        </Plain.PartProps>
      </Plain.Root>
    ))
    expect(container.querySelector("[data-outer]")).toBeNull()
  })

  it("warns about two getters for one part and two traits with one prop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    mount(() => (
      <Plain.Root parts={{ label: { getProps: () => ({}) } }}>
        <Plain.PartProps parts={{ label: { getProps: () => ({}) } }}>
          <Plain.Label />
        </Plain.PartProps>
      </Plain.Root>
    ))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Checkbox.Label: more than one patch"))
    const a = defineTrait<{ open?: boolean }>({ name: "a", props: ["open"] })
    const b = defineTrait<{ open?: boolean }>({ name: "b", props: ["open"] })
    createParts(checkbox, { root: "label" }, [a, b])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"a" and "b" both take the `open` prop'))
  })
})

describe("use, RootProvider and createController", () => {
  it("renders the parts from a scope started outside", async () => {
    const Controlled = () => {
      const scope = Checkbox.useMachine({ defaultChecked: true })
      return (
        <Checkbox.RootProvider value={scope} class="terms">
          <Checkbox.Label>{scope.api().checked ? "Agreed" : "Agree"}</Checkbox.Label>
          <Checkbox.HiddenInput />
        </Checkbox.RootProvider>
      )
    }
    const { container } = mount(() => <Controlled />)
    await settle()
    expect(container.querySelector(".terms span")!.textContent).toBe("Agreed")
    container.querySelector("input")!.click()
    await settle()
    expect(container.querySelector(".terms span")!.textContent).toBe("Agree")
  })

  it("reaches the api from outside Root while it is mounted", async () => {
    const controller = Tabs.createController()
    const [shown, setShown] = createSignal(true)
    const { container } = mount(() => (
      <>
        <output>{controller.api()?.value ?? "none"}</output>
        {shown() && (
          <Tabs.Root defaultValue="one" controller={controller}>
            <Tabs.List />
          </Tabs.Root>
        )}
      </>
    ))
    await settle()
    const output = container.querySelector("output")!
    expect(output.textContent).toBe("one")
    controller.api()!.setValue("two")
    await settle()
    expect(output.textContent).toBe("two")
    setShown(false)
    await settle()
    expect(output.textContent).toBe("none")
    expectTypeOf(controller.api).returns.toEqualTypeOf<
      ReturnType<ReturnType<typeof Tabs.useMachine>["api"]> | undefined
    >()
  })

  it("warns when two Roots share a controller and keeps the last", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const controller = Tabs.createController()
    const [first, setFirst] = createSignal(true)
    mount(() => (
      <>
        {first() && <Tabs.Root defaultValue="one" controller={controller} />}
        <Tabs.Root defaultValue="two" controller={controller} />
      </>
    ))
    await settle()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("one controller drives two Roots"))
    setFirst(false)
    await settle()
    expect(controller.api()?.value).toBe("two")
  })
})

describe("defineTrait", () => {
  const ToneContext = createContext<() => string>(() => "none")

  const tone = defineTrait<{ tone?: "warm" | "cool" }, () => string>({
    name: "tone",
    props: ["tone"],
    useScope:
      ({ props }) =>
      () =>
        props.tone ?? "cool",
    provide: (children, { state }) => <ToneContext value={state}>{children()}</ToneContext>,
    part: (_part, { state, api }) => ({
      get props() {
        return { "data-tone": state?.(), "data-checked": String(api().checked) }
      },
    }),
  })

  const Toned = createParts(checkbox, { root: "label", label: "span" }, [tone])

  it("takes its Root props, provides context, patches every part and follows its props", () => {
    const [value, setValue] = createSignal<"warm" | "cool">("warm")
    const Probe = () => {
      const context = useContext(ToneContext)
      return <i>{context()}</i>
    }
    const { container } = mount(() => (
      <Toned.Root tone={value()} defaultChecked>
        <Toned.Label>Terms</Toned.Label>
        <Probe />
      </Toned.Root>
    ))
    const tones = () => [
      container.querySelector("label")!.dataset.tone,
      container.querySelector("span")!.dataset.tone,
      container.querySelector("i")!.textContent,
    ]
    expect(container.querySelector("label")!.hasAttribute("tone")).toBe(false)
    expect(container.querySelector("span")!.dataset.checked).toBe("true")
    expect(tones()).toEqual(["warm", "warm", "warm"])
    setValue("cool")
    flush()
    expect(tones()).toEqual(["cool", "cool", "cool"])
  })

  it("types Root with every trait's props", () => {
    expectTypeOf(Toned.Root).parameter(0).toHaveProperty("tone")
    expectTypeOf(Menu.Root).parameter(0).toHaveProperty("lazyMount")
    expectTypeOf(Menu.RootProvider).parameter(0).toHaveProperty("unmountOnExit")
    // @ts-expect-error menu has no `nope` part
    void (() => <Menu.PartProps parts={{ nope: {} }} />)
  })
})
