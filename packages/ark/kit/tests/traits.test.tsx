import { Field } from "@ark-ui/react/field"
import { Fieldset } from "@ark-ui/react/fieldset"
import { LocaleProvider } from "@ark-ui/react/locale"
import { usePresenceContext } from "@ark-ui/react/presence"
import * as checkbox from "@zag-js/checkbox"
import * as menu from "@zag-js/menu"
import { act, type ComponentProps, createContext, type ReactNode, useContext } from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { createParts, defineTrait, environment, field, locale, presence, useSubmenu } from "../src/react"

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" }, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }), describe: "hiddenInput" }),
])

const Menu = createParts(
  menu,
  {
    trigger: "button",
    positioner: "div",
    content: "div",
    item: { tag: "div", props: menu.itemProps },
    triggerItem: "div",
  },
  [locale, presence({ parts: "content", gate: ["positioner"] })],
)

function MenuSub({ children, ...props }: Omit<ComponentProps<typeof Menu.Root>, "parts">) {
  const parent = Menu.useContext()
  const menu = Menu.use(props)
  return (
    <Menu.RootProvider value={menu} parts={useSubmenu(parent, menu)}>
      {children}
    </Menu.RootProvider>
  )
}

function mount(node: ReactNode) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(node))
  return { container, unmount: () => act(() => root.unmount()) }
}

beforeAll(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe("locale and environment", () => {
  it("passes dir from the LocaleProvider to the machine", () => {
    const html = renderToStaticMarkup(
      <LocaleProvider locale="ar-SA">
        <Checkbox.Root>
          <Checkbox.Control />
        </Checkbox.Root>
      </LocaleProvider>,
    )
    expect(html).toMatch(/<label[^>]*dir="rtl"/)
  })

  it("lets the user's props win over a trait's input", () => {
    const html = renderToStaticMarkup(
      <LocaleProvider locale="ar-SA">
        <Checkbox.Root dir="ltr" />
      </LocaleProvider>,
    )
    expect(html).toMatch(/<label[^>]*dir="ltr"/)
  })
})

describe("field", () => {
  it("takes the field's state and ids and describes the hidden input", () => {
    const { container, unmount } = mount(
      <Field.Root id="terms" invalid required>
        <Checkbox.Root>
          <Checkbox.Label>Terms</Checkbox.Label>
          <Checkbox.HiddenInput />
        </Checkbox.Root>
        <Field.Label>Accept</Field.Label>
        <Field.ErrorText>Required</Field.ErrorText>
      </Field.Root>,
    )
    const input = container.querySelector("input")!
    const fieldLabel = [...container.querySelectorAll("label")].find((label) => label.textContent === "Accept")!
    const errorText = [...container.querySelectorAll("span")].find((span) => span.textContent === "Required")!
    expect(input.id).toBeTruthy()
    expect(fieldLabel.htmlFor).toBe(input.id)
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toContain(errorText.id)
    expect(container.querySelector("label")?.hasAttribute("data-invalid")).toBe(true)
    unmount()
  })

  it("takes disabled from a fieldset without a field", () => {
    const html = renderToStaticMarkup(
      <Fieldset.Root disabled>
        <Checkbox.Root>
          <Checkbox.HiddenInput />
        </Checkbox.Root>
      </Fieldset.Root>,
    )
    expect(html).toMatch(/<label[^>]*data-disabled/)
  })

  it("changes nothing outside a field", () => {
    const html = renderToStaticMarkup(
      <Checkbox.Root>
        <Checkbox.HiddenInput />
      </Checkbox.Root>,
    )
    expect(html).not.toContain("data-disabled")
    expect(html).not.toContain("aria-describedby")
  })
})

describe("presence", () => {
  it("keeps lazy content and its positioner out until the menu opens", async () => {
    const { container, unmount } = mount(
      <Menu.Root lazyMount unmountOnExit>
        <Menu.Trigger>Open</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="copy">Copy</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>,
    )
    expect(container.querySelector("[data-menu-positioner]")).toBeNull()
    await act(async () => container.querySelector("button")!.click())
    const content = container.querySelector<HTMLElement>("[data-menu-content]")!
    expect(content.dataset.state).toBe("open")
    expect(content.hidden).toBe(false)
    unmount()
  })

  it("hides content that is mounted but closed", () => {
    const html = renderToStaticMarkup(
      <Menu.Root>
        <Menu.Content />
      </Menu.Root>,
    )
    expect(html).toMatch(/<div(?=[^>]*data-menu-content)(?=[^>]*data-state="closed")(?=[^>]*hidden)/)
  })

  it("shares the presence with Ark's presence context", () => {
    const Probe = () => <i>{String(usePresenceContext().unmounted)}</i>
    expect(renderToStaticMarkup(<Menu.Root lazyMount>{<Probe />}</Menu.Root>)).toBe("<i>true</i>")
  })
})

describe("submenu", () => {
  it("links a Sub built from use, RootProvider and useSubmenu to its parent", async () => {
    const { container, unmount } = mount(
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
      </Menu.Root>,
    )
    const triggerItem = container.querySelector<HTMLElement>('[data-menu-trigger="share"]')!
    const child = container.querySelector<HTMLElement>("#share\\:content")!
    expect(triggerItem.getAttribute("role")).toBe("menuitem")
    expect(triggerItem.getAttribute("aria-controls")).toBe(child.id)
    expect(child.dataset.state).toBe("closed")
    await act(async () => triggerItem.click())
    expect(child.dataset.state).toBe("open")
    unmount()
  })
})

describe("PartProps", () => {
  const Plain = createParts(checkbox, { root: "label", control: "div", label: "span" })

  it("patches the root from Root's parts and deeper parts from PartProps, in order", () => {
    const html = renderToStaticMarkup(
      <Plain.Root parts={{ root: { props: { "data-from": "root" } }, label: { props: { "data-layer": "root" } } }}>
        <Plain.PartProps parts={{ label: { props: { "data-layer": "outer" } }, control: { unmount: true } }}>
          <Plain.PartProps
            parts={{ label: (own) => ({ props: { "data-layer": "inner", "data-own": own.x ?? "none" } }) }}
          >
            <Plain.Control />
            <Plain.Label data-user="yes">Terms</Plain.Label>
          </Plain.PartProps>
        </Plain.PartProps>
      </Plain.Root>,
    )
    expect(html).toMatch(/<label[^>]*data-from="root"/)
    expect(html).not.toContain("data-checkbox-control")
    expect(html).toMatch(/<span[^>]*data-layer="inner"[^>]*data-own="none"[^>]*data-user="yes"/)
  })

  it("stops at a nested Root of the same parts", () => {
    const html = renderToStaticMarkup(
      <Plain.Root>
        <Plain.PartProps parts={{ label: { props: { "data-outer": "" } } }}>
          <Plain.Root>
            <Plain.Label>Inner</Plain.Label>
          </Plain.Root>
        </Plain.PartProps>
      </Plain.Root>,
    )
    expect(html).not.toContain("data-outer")
  })

  it("warns when two patches replace the same getter", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    renderToStaticMarkup(
      <Plain.Root parts={{ label: { getProps: () => ({}) } }}>
        <Plain.PartProps parts={{ label: { getProps: () => ({ "data-last": "" }) } }}>
          <Plain.Label />
        </Plain.PartProps>
      </Plain.Root>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Checkbox.Label: more than one patch"))
    warn.mockRestore()
  })

  it("warns when two traits take the same Root prop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const a = defineTrait<{ open?: boolean }>({ name: "a", props: ["open"] })
    const b = defineTrait<{ open?: boolean }>({ name: "b", props: ["open"] })
    createParts(checkbox, { root: "label" }, [a, b])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"a" and "b" both take the `open` prop'))
    warn.mockRestore()
  })
})

describe("use, RootProvider and useContext", () => {
  it("renders the parts from a scope started outside", () => {
    let checked: boolean | undefined
    function Controlled() {
      const scope = Checkbox.use({ defaultChecked: true })
      checked = scope.api.checked
      return (
        <Checkbox.RootProvider value={scope} className="terms">
          <Checkbox.Control />
        </Checkbox.RootProvider>
      )
    }
    const html = renderToStaticMarkup(<Controlled />)
    expect(checked).toBe(true)
    expect(html).toMatch(/<label[^>]*data-state="checked"[^>]*class="terms"/)
    expect(html).toMatch(/<div[^>]*data-checkbox-control[^>]*data-state="checked"/)
  })

  it("reads the nearest Root's scope", () => {
    const Probe = () => <i>{String(Checkbox.useContext()?.api.checked)}</i>
    expect(
      renderToStaticMarkup(
        <Checkbox.Root defaultChecked>
          <Probe />
        </Checkbox.Root>,
      ),
    ).toContain("<i>true</i>")
    expect(renderToStaticMarkup(<Probe />)).toBe("<i>undefined</i>")
  })
})

describe("defineTrait", () => {
  const ToneContext = createContext<string | undefined>(undefined)

  const tone = defineTrait<{ tone?: "warm" | "cool" }, string>({
    name: "tone",
    props: ["tone"],
    useScope: ({ props }) => props.tone ?? "cool",
    provide: (children, { state }) => <ToneContext.Provider value={state}>{children}</ToneContext.Provider>,
    part: (part, { state, api }) => ({
      props: { "data-tone": state ?? "none", "data-checked": part === "control" ? String(api.checked) : undefined },
      wrap: part === "label" ? (element) => <b>{element}</b> : undefined,
    }),
  })

  const Toned = createParts(checkbox, { root: "label", control: "div", label: "span" }, [tone])

  it("takes its Root props, provides context and patches every part", () => {
    const Probe = () => <i>{useContext(ToneContext)}</i>
    const html = renderToStaticMarkup(
      <Toned.Root tone="warm" defaultChecked>
        <Toned.Control />
        <Toned.Label>Terms</Toned.Label>
        <Probe />
      </Toned.Root>,
    )
    expect(html).toMatch(/<label[^>]*data-tone="warm"/)
    expect(html).not.toContain(' tone="warm"')
    expect(html).toMatch(/<div[^>]*data-checkbox-control[^>]*data-tone="warm"[^>]*data-checked="true"/)
    expect(html).toMatch(/<b><span[^>]*data-tone="warm"[^>]*>Terms<\/span><\/b>/)
    expect(html).toContain("<i>warm</i>")
  })

  it("types Root with every trait's props", () => {
    expectTypeOf(Toned.Root).parameter(0).toHaveProperty("tone")
    expectTypeOf(Menu.Root).parameter(0).toHaveProperty("lazyMount")
    expectTypeOf(Menu.Root).parameter(0).toHaveProperty("unmountOnExit")
    expectTypeOf(Menu.RootProvider).parameter(0).toHaveProperty("lazyMount")
    expectTypeOf(Checkbox.use).returns.toHaveProperty("service")
    expectTypeOf(Menu.TriggerItem).toBeFunction()
    expectTypeOf(Menu.PartProps).parameter(0).toHaveProperty("parts")
    // @ts-expect-error menu has no `nope` part
    ;<Menu.PartProps parts={{ nope: {} }} />
  })
})
