import * as caliper from "@isbatak/zag-caliper"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as tabs from "@zag-js/tabs"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { ComponentProps } from "svelte"
import { Ark, createParts, definePrimitive } from "../../src/svelte"
import { html, mount, reactive, settle, unmountAll } from "./mount.svelte"
import Probe from "./probe.svelte"
import Tinted from "./tinted.svelte"

const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span", hiddenInput: "input" })

const Tabs = createParts(tabs, { root: "div", list: "div", trigger: "button", content: "div" })

const Dialog = createParts(dialog, { trigger: "button", content: "div" })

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

interface BadgeProps {
  tone?: "neutral" | "warm"
}

const badge = definePrimitive({
  name: "badge",
  props: ["tone"],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    getRootProps: ({ tone = "neutral" }: BadgeProps = {}) =>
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

const Counter = createParts(counter, { value: { tag: "output", text: (api) => api.start } })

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
    const { container } = mount(
      `<Checkbox.Root defaultChecked class="field" {onCheckedChange}>
        <Checkbox.Control /><Checkbox.Label>Terms</Checkbox.Label><Checkbox.HiddenInput />
      </Checkbox.Root>`,
      { Checkbox, onCheckedChange },
    )
    await settle()
    const root = container.querySelector("label")!
    const control = container.querySelector("[data-checkbox-control]")!
    expect(root.className).toBe("field")
    expect(root.dataset.state).toBe("checked")
    expect(root.textContent).toContain("Terms")
    container.querySelector("input")!.click()
    await settle()
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ checked: false }))
    expect(control.getAttribute("data-state")).toBe("unchecked")
    expect(container.querySelector("[data-checkbox-control]")).toBe(control)
  })

  it("follows a controlled prop, which holds until it changes", async () => {
    const s = reactive({ checked: false })
    const { container } = mount(
      `<Checkbox.Root checked={s.checked} {...{ title: "Terms" }}><Checkbox.HiddenInput /></Checkbox.Root>`,
      { Checkbox, s },
    )
    await settle()
    const root = container.querySelector("label")!
    expect(root.title).toBe("Terms")
    container.querySelector("input")!.click()
    await settle()
    expect(root.dataset.state).toBe("unchecked")
    s.checked = true
    await settle()
    expect(root.dataset.state).toBe("checked")
  })

  it("throws for a machine part outside Root", () => {
    expect(() => mount(`<Checkbox.Control />`, { Checkbox })).toThrow("Checkbox.Control must be inside Checkbox.Root")
  })

  it("keeps a part's own props off the element and passes state to the render snippet", async () => {
    const { container } = mount(
      `<Caliper.Root overlay={false} class="figure">
        <Caliper.OverlayTrigger />
        <Caliper.Frame magnify={2} data-testid="frame">
          <Caliper.Dimension placement="left">
            {#snippet render(props, state)}<i {...props({ class: "own" })} data-axis={state.axis}></i>{/snippet}
          </Caliper.Dimension>
        </Caliper.Frame>
      </Caliper.Root>`,
      { Caliper },
    )
    await settle()
    expect(container.querySelector("figure")!.dataset.overlay).toBe("hidden")
    expect(container.querySelector("figure")!.hasAttribute("overlay")).toBe(false)
    expect(container.querySelector("[data-testid=frame]")!.hasAttribute("magnify")).toBe(false)
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
    expect(container.querySelector("i")!.className).toBe("own")
  })

  it("renders standalone and static parts outside Root", () => {
    const { container } = mount(`<Caliper.Canvas /><Badge.Root tone="warm" /><Badge.Dot size={2} />`, {
      Caliper,
      Badge,
    })
    expect(html(container)).toBe(
      '<div data-caliper-canvas=""></div><span data-badge-root="" data-tone="warm"></span><i data-size="4"></i>',
    )
  })

  it("creates, mounts and syncs a controller", async () => {
    log.length = 0
    const s = reactive({ start: 3 })
    const { container, unmount } = mount(
      `<Counter.Root start={s.start}><Counter.Value><b>!</b></Counter.Value></Counter.Root>`,
      { Counter, s },
    )
    const bold = container.querySelector("b")
    expect(container.querySelector("output")!.textContent).toBe("3!")
    expect(log).toEqual(["mount 3", "sync 3"])
    s.start = 4
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("4!")
    expect(container.querySelector("b")).toBe(bold)
    expect(log.at(-1)).toBe("sync 4")
    unmount()
    expect(log.at(-1)).toBe("unmount")
  })

  it("renders a component given as the tag, whose element the ref gets", () => {
    const s = reactive<{ ref: Element | null }>({ ref: null })
    const { container } = mount(
      `<Styled.Root>
        <Styled.Canvas tint="warm" bind:ref={s.ref} />
        <Styled.Dimension placement="left">
          {#snippet render(props, state)}<i {...props()} data-axis={state.axis}></i>{/snippet}
        </Styled.Dimension>
      </Styled.Root>`,
      { Styled, s },
    )
    expect(container.querySelector("[data-caliper-canvas]")!.className).toBe("tint-warm")
    expect(s.ref).toBe(container.querySelector("[data-caliper-canvas]"))
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
  })

  it("binds a ref to the part's element, and clears it", async () => {
    const s = reactive<{ ref: Element | null; shown: boolean }>({ ref: null, shown: true })
    const { container } = mount(
      `<Checkbox.Root>{#if s.shown}<Checkbox.Control bind:ref={s.ref} />{/if}</Checkbox.Root>`,
      { Checkbox, s },
    )
    expect(s.ref).toBe(container.querySelector("[data-checkbox-control]"))
    s.shown = false
    await settle()
    expect(s.ref).toBeNull()
  })

  it("types each part from the primitive", () => {
    expectTypeOf<ComponentProps<typeof Checkbox.Root>>().toHaveProperty("defaultChecked")
    expectTypeOf<ComponentProps<typeof Checkbox.Root>>().toHaveProperty("onCheckedChange")
    expectTypeOf<ComponentProps<typeof Checkbox.Root>["checked"]>().toEqualTypeOf<checkbox.CheckedState | undefined>()
    expectTypeOf<ComponentProps<typeof Caliper.Frame>>().toHaveProperty("magnify")
    expectTypeOf<ComponentProps<typeof Badge.Root>>().toHaveProperty("tone")
    expectTypeOf<ComponentProps<typeof Counter.Root>>().toHaveProperty("start")
    expectTypeOf<ComponentProps<typeof Styled.Canvas>>().toHaveProperty("tint")
    expectTypeOf<ComponentProps<typeof Tabs.Trigger>["value"]>().toEqualTypeOf<string>()
    // @ts-expect-error a trigger needs its value
    void ({} satisfies ComponentProps<typeof Tabs.Trigger>)
    // @ts-expect-error a machine needs an id
    void (() => Checkbox.useMachine({ checked: true }))
    // @ts-expect-error checkbox has no `nope` part
    createParts(checkbox, { nope: "div" })
  })
})

describe("bind", () => {
  it("binds the machine's value, and still calls the change listener", async () => {
    const s = reactive<{ value: string | null }>({ value: "a" })
    const onValueChange = vi.fn()
    const { container } = mount(
      `<Tabs.Root bind:value={s.value} {onValueChange}>
        <Tabs.List><Tabs.Trigger value="a">A</Tabs.Trigger><Tabs.Trigger value="b">B</Tabs.Trigger></Tabs.List>
      </Tabs.Root>`,
      { Tabs, s, onValueChange },
    )
    await settle()
    const selected = () => container.querySelector("[aria-selected=true]")!.textContent
    expect(selected()).toBe("A")
    container.querySelectorAll("button")[1]!.click()
    await settle()
    expect(s.value).toBe("b")
    expect(selected()).toBe("B")
    expect(onValueChange).toHaveBeenCalledOnce()
    s.value = "a"
    await settle()
    expect(selected()).toBe("A")
  })

  it("binds a value that starts out undefined, next to spread props", async () => {
    const s = reactive<{ open: boolean | undefined }>({ open: undefined })
    const { container } = mount(
      `<Dialog.Root {...{ id: "terms" }} bind:open={s.open}><Dialog.Trigger>Open</Dialog.Trigger><Dialog.Content /></Dialog.Root>`,
      { Dialog, s },
    )
    await settle()
    container.querySelector("button")!.click()
    await settle()
    expect(s.open).toBe(true)
    s.open = false
    await settle()
    expect(container.querySelector<HTMLElement>("[data-dialog-content]")!.dataset.state).toBe("closed")
  })
})

describe("part scope", () => {
  it("passes an item's own props to the parts inside it, and follows them", async () => {
    const s = reactive({ value: "a" })
    const read = () => {
      const item = List.useItemContext()
      return () => item.current.selected
    }
    const { container } = mount(
      `<List.Item value={s.value} disabled><List.ItemTrigger /><List.Context>{#snippet children(api)}{api.selected}{/snippet}</List.Context><List.ItemContext>{#snippet children(item)}<b>{item.selected}</b>{/snippet}</List.ItemContext><Probe {read} /></List.Item>`,
      { List, s, Probe, read },
    )
    const text = () => [
      container.querySelector("li")!.dataset.item,
      container.querySelector("button")!.dataset.trigger,
      container.querySelector("button")!.disabled,
      container.querySelector("li")!.textContent!.trim(),
    ]
    expect(text()).toEqual(["a", "a", true, "bfalsefalse"])
    s.value = "b"
    await settle()
    expect(text()).toEqual(["b", "b", true, "btruetrue"])
  })

  it("says which part is missing, unless it has a fallback", () => {
    expect(() => mount(`<List.ItemTrigger />`, { List })).toThrow("List.ItemTrigger must be inside List.Item")
    const Loose = createParts(list, {
      item: { tag: "li", scope: true },
      itemTrigger: { tag: "button", from: "item", fallback: { value: "none" } },
    })
    expect(html(mount(`<Loose.ItemTrigger />`, { Loose }).container)).toBe('<button data-trigger="none"></button>')
  })
})

describe("Ark", () => {
  it("renders the element without its own props, and SVG in its namespace", () => {
    const { container } = mount(
      `<Ark as="a" href="/docs" state={{ open: true }}>Docs</Ark><Ark as="svg"><Ark as="path" d="M0 0" /></Ark><Ark as="input" value="a" /><Ark as="textarea" value="b" />`,
      { Ark },
    )
    expect(html(container)).toContain('<a href="/docs">Docs</a>')
    expect(container.querySelector("path")!.namespaceURI).toBe("http://www.w3.org/2000/svg")
    expect([container.querySelector("input")!.value, container.querySelector("textarea")!.value]).toEqual(["a", "b"])
  })

  it("merges the part with its child with asChild, and the child wins", () => {
    const calls: string[] = []
    const s = reactive<{ ref: Element | null }>({ ref: null })
    const { container } = mount(
      `<Ark as="button" type="button" class="part" style="color: red" title="part" bind:ref={s.ref} onclick={() => calls.push("part")}>
        {#snippet asChild(props)}
          <a {...props({ class: "own", style: "top: 0px", title: "own", onclick: () => calls.push("own") })}>Docs</a>
        {/snippet}
      </Ark>`,
      { Ark, s, calls },
    )
    const link = container.querySelector("a")!
    expect(container.querySelector("button")).toBeNull()
    expect(s.ref).toBe(link)
    expect([link.className, link.title, link.style.color, link.style.top]).toEqual(["part own", "own", "red", "0px"])
    link.click()
    expect(calls).toEqual(["own", "part"])
  })
})
