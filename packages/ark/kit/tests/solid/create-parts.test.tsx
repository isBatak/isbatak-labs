import * as caliper from "@isbatak/zag-caliper"
import * as checkbox from "@zag-js/checkbox"
import * as tabs from "@zag-js/tabs"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { createSignal, flush, omit } from "solid-js"
import { ark, createParts, definePrimitive, type HTMLArkProps } from "../../src/solid"
import { mount, settle, unmountAll } from "./mount"

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" })

const caliperPrimitive = definePrimitive({
  anatomy: caliper.anatomy,
  machine: caliper.machine,
  connect: caliper.connect,
  props: caliper.props,
  standalone: true,
})

const Caliper = createParts(caliperPrimitive, {
  root: "figure",
  overlayTrigger: "button",
  canvas: "div",
  frame: { tag: "div", props: caliper.frameProps },
  dimension: { tag: "div", props: caliper.dimensionProps },
})

const badge = definePrimitive({
  name: "badge",
  props: ["tone"],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    getRootProps: ({ tone = "neutral" }: { tone?: "neutral" | "warm" } = {}) =>
      normalize.element({ "data-badge-root": "", "data-tone": tone }),
    getDotProps: ({ size = 1 }: { size?: number } = {}) => normalize.element({ "data-size": size }),
  }),
})

const Badge = createParts(badge, {
  root: "span",
  dot: { tag: "i", props: ["size"], resolve: (own, api) => ({ size: (own.size ?? 1) + Object.keys(api).length }) },
})

interface CounterProps {
  id: string
  start?: number
}

const log: string[] = []

const counter = definePrimitive({
  name: "counter",
  props: ["start"],
  create: () => ({
    mount: (getProps: () => CounterProps) => {
      log.push(`mount ${getProps().start ?? 0}`)
      return () => log.push("unmount")
    },
    sync: (props: CounterProps) => log.push(`sync ${props.start ?? 0}`),
    connect: <T extends PropTypes>(props: CounterProps, normalize: NormalizeProps<T>) => ({
      start: props.start ?? 0,
      getValueProps: () => normalize.element({ "data-start": props.start ?? 0 }),
    }),
  }),
})

const Counter = createParts(counter, { value: { tag: "output", children: (api) => <b>{api().start}</b> } })

const Tinted = (props: HTMLArkProps<"div"> & { tone?: "warm" | "cool" }) => (
  <ark.div {...omit(props, "tone")} class={[props.class, `tone-${props.tone ?? "cool"}`]} />
)

const Styled = createParts(caliperPrimitive, {
  root: "figure",
  canvas: Tinted,
  dimension: { tag: Tinted, props: caliper.dimensionProps },
})

interface ItemProps {
  value: string
  disabled?: boolean
}

const list = definePrimitive({
  name: "list",
  itemProps: ["value", "disabled"] as (keyof ItemProps)[],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    selected: "b",
    getItemState: ({ value }: ItemProps) => ({ selected: value === "b" }),
    getItemProps: ({ value }: ItemProps) => normalize.element({ "data-item": value }),
    getItemTriggerProps: ({ value, disabled }: ItemProps) => normalize.button({ "data-trigger": value, disabled }),
  }),
})

const List = createParts(list, {
  item: { tag: "li", scope: true },
  itemTrigger: { tag: "button", from: "item" },
})

afterEach(unmountAll)

describe("createParts", () => {
  it("drives a Zag machine module and keeps the elements while it updates", async () => {
    const onCheckedChange = vi.fn()
    const { container } = mount(() => (
      <Checkbox.Root defaultChecked class="field" onCheckedChange={onCheckedChange}>
        <Checkbox.Control />
        <Checkbox.Label>Terms</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
    ))
    await settle()
    const root = container.querySelector("label")!
    const control = container.querySelector("[data-checkbox-control]")!
    expect(root.className).toBe("field")
    expect(root.dataset.state).toBe("checked")
    container.querySelector("input")!.click()
    await settle()
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ checked: false }))
    expect(control.getAttribute("data-state")).toBe("unchecked")
    expect(container.querySelector("[data-checkbox-control]")).toBe(control)
  })

  it("follows a controlled prop", async () => {
    const [checked, setChecked] = createSignal(false)
    const { container } = mount(() => <Checkbox.Root checked={checked()} />)
    await settle()
    expect(container.querySelector("label")!.dataset.state).toBe("unchecked")
    setChecked(true)
    await settle()
    expect(container.querySelector("label")!.dataset.state).toBe("checked")
  })

  it("gives `use` everything it was passed when the machine lists no props", () => {
    const { anatomy, machine, connect } = checkbox
    const Unlisted = createParts(definePrimitive({ anatomy, machine, connect }), { root: "label" })
    function Demo() {
      const value = Unlisted.useMachine({ defaultChecked: true })
      return <Unlisted.RootProvider value={value} />
    }
    const { container } = mount(() => <Demo />)
    expect(container.querySelector("label")!.dataset.state).toBe("checked")
  })

  it("writes out a `false` that the browser would otherwise ignore", () => {
    const pane = definePrimitive({
      name: "pane",
      connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
        getRootProps: () => normalize.element({ draggable: false, contentEditable: true, hidden: false }),
      }),
    })
    const Pane = createParts(pane, { root: "div" })
    const { container } = mount(() => <Pane.Root />)
    expect(container.innerHTML).toBe('<div draggable="false" contenteditable="true"></div>')
  })

  it("throws for a machine part outside Root", () => {
    expect(() => mount(() => <Checkbox.Control />)).toThrow("Checkbox.Control must be inside Checkbox.Root")
  })

  it("keeps a part's own props off the element and passes state to render", async () => {
    const { container } = mount(() => (
      <Caliper.Root overlay={false} class="figure">
        <Caliper.OverlayTrigger />
        <Caliper.Frame magnify={2} data-testid="frame">
          <Caliper.Dimension placement="left" render={(props, state) => <i {...props()} data-axis={state().axis} />} />
        </Caliper.Frame>
      </Caliper.Root>
    ))
    await settle()
    expect(container.querySelector("figure")!.dataset.overlay).toBe("hidden")
    expect(container.querySelector("figure")!.hasAttribute("overlay")).toBe(false)
    expect(container.querySelector("[data-testid=frame]")!.hasAttribute("magnify")).toBe(false)
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
  })

  it("renders standalone and static parts outside Root", () => {
    const { container } = mount(() => (
      <>
        <Caliper.Canvas />
        <Badge.Root tone="warm" />
        <Badge.Dot size={2} />
      </>
    ))
    expect(container.innerHTML).toBe(
      '<div data-caliper-canvas=""></div><span data-badge-root="" data-tone="warm"></span><i data-size="4"></i>',
    )
  })

  it("creates, mounts and syncs a controller", () => {
    log.length = 0
    const [start, setStart] = createSignal(3)
    const { container, unmount } = mount(() => (
      <Counter.Root start={start()}>
        <Counter.Value>!</Counter.Value>
      </Counter.Root>
    ))
    const bold = container.querySelector("b")
    expect(container.innerHTML).toBe('<output data-start="3"><b>3</b>!</output>')
    expect([...log].sort()).toEqual(["mount 3", "sync 3"])
    setStart(4)
    flush()
    expect(container.innerHTML).toBe('<output data-start="4"><b>4</b>!</output>')
    expect(container.querySelector("b")).toBe(bold)
    expect(log.at(-1)).toBe("sync 4")
    unmount()
    expect(log.at(-1)).toBe("unmount")
  })

  it("renders a component given as the tag", () => {
    const { container } = mount(() => (
      <Styled.Root>
        <Styled.Canvas tone="warm" />
        <Styled.Dimension placement="left" render={(props, state) => <i {...props()} data-axis={state().axis} />} />
      </Styled.Root>
    ))
    expect(container.querySelector("[data-caliper-canvas]")!.className).toBe("tone-warm")
    expect(container.querySelector("i")!.className).toBe("tone-cool")
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
  })

  it("types each part from the primitive", () => {
    expectTypeOf(Checkbox.Root).parameter(0).toHaveProperty("defaultChecked")
    expectTypeOf(Checkbox.Root).parameter(0).toHaveProperty("onCheckedChange")
    expectTypeOf(Caliper.Frame).parameter(0).toHaveProperty("magnify")
    expectTypeOf(Caliper.Canvas).parameter(0).not.toHaveProperty("magnify")
    expectTypeOf(Badge.Root).parameter(0).toHaveProperty("tone")
    expectTypeOf(Badge.Root).parameter(0).not.toHaveProperty("defaultValue")
    expectTypeOf(Counter.Root).parameter(0).toHaveProperty("start")
    expectTypeOf(Styled.Canvas).parameter(0).toHaveProperty("tone")
    const Tabs = createParts(tabs, { root: "div", trigger: "button" })
    expectTypeOf(Tabs.Trigger).parameter(0).toHaveProperty("value").toEqualTypeOf<string>()
    // @ts-expect-error checkbox has no `nope` part
    createParts(checkbox, { nope: "div" })
  })
})

describe("part scope", () => {
  it("passes an item's own props to the parts inside it, and follows them", () => {
    const [value, setValue] = createSignal("a")
    const State = () => {
      const item = List.useItemContext()
      return <i>{String(item().selected)}</i>
    }
    const { container } = mount(() => (
      <List.Item value={value()} disabled>
        <List.ItemTrigger />
        <List.Context>{(api) => api().selected}</List.Context>
        <List.ItemContext>{(item) => <b>{String(item().selected)}</b>}</List.ItemContext>
        <State />
      </List.Item>
    ))
    expect(container.innerHTML).toBe(
      '<li data-item="a"><button data-trigger="a" disabled=""></button>b<b>false</b><i>false</i></li>',
    )
    setValue("b")
    flush()
    expect(container.innerHTML).toBe(
      '<li data-item="b"><button data-trigger="b" disabled=""></button>b<b>true</b><i>true</i></li>',
    )
  })

  it("says which part is missing, unless it has a fallback", () => {
    expect(() => mount(() => <List.ItemTrigger />)).toThrow("List.ItemTrigger must be inside List.Item")
    const Loose = createParts(list, {
      item: { tag: "li", scope: true },
      itemTrigger: { tag: "button", from: "item", fallback: { value: "none" } },
    })
    expect(mount(() => <Loose.ItemTrigger />).container.innerHTML).toBe('<button data-trigger="none"></button>')
  })
})

describe("ark", () => {
  it("renders the element without its own props", () => {
    const { container } = mount(() => (
      <ark.a href="/docs" state={{ open: true }}>
        Docs
      </ark.a>
    ))
    expect(container.innerHTML).toBe('<a href="/docs">Docs</a>')
  })

  it("merges handlers, classes and refs of the part and the child with asChild", () => {
    const calls: string[] = []
    const { container } = mount(() => (
      <ark.button
        class="part"
        ref={() => calls.push("part ref")}
        onClick={() => calls.push("part")}
        asChild={(props) => (
          <a {...props({ class: "own", ref: () => calls.push("own ref"), onClick: () => calls.push("own") })}>Docs</a>
        )}
      />
    ))
    expect(calls).toEqual(["part ref", "own ref"])
    const link = container.querySelector("a")!
    expect(link.className).toBe("part own")
    link.click()
    expect(calls.slice(2)).toEqual(["own", "part"])
  })

  it("rejects asChild together with render", () => {
    expect(() => mount(() => <ark.div asChild={() => <i />} render={() => <b />} />)).toThrow("cannot be used together")
  })
})
