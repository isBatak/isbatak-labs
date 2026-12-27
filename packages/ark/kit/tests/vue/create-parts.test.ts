import * as caliper from "@isbatak/zag-caliper"
import * as checkbox from "@zag-js/checkbox"
import * as dialog from "@zag-js/dialog"
import * as tabs from "@zag-js/tabs"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { defineComponent, h, nextTick, reactive, ref, shallowRef } from "vue"
import { ark, createParts, definePrimitive } from "../../src/vue"
import { mount, named, settle, unmountAll } from "./mount"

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
  compact?: boolean
}

const badge = definePrimitive({
  name: "badge",
  props: ["tone", "compact"],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    getRootProps: ({ tone = "neutral", compact }: BadgeProps = {}) =>
      normalize.element({ "data-badge-root": "", "data-tone": tone, "data-compact": String(compact) }),
    getDotProps: ({ size = 1 }: { size?: number } = {}) => normalize.element({ "data-size": size }),
  }),
})

const Badge = createParts(badge, {
  root: { tag: "span", booleans: ["compact"] },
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

const Counter = createParts(counter, { value: { tag: "output", children: (api) => h("b", api.start) } })

const Tinted = defineComponent({
  inheritAttrs: false,
  props: { tint: { type: String, default: "cool" } },
  setup:
    (props, { attrs, slots }) =>
    () =>
      h(ark.div, { ...attrs, class: `tint-${props.tint}` }, slots),
})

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

const components = {
  ...named("Checkbox", Checkbox),
  ...named("Tabs", Tabs),
  ...named("Dialog", Dialog),
  ...named("Caliper", Caliper),
  ...named("Badge", Badge),
  ...named("Counter", Counter),
  ...named("Styled", Styled),
  ...named("List", List),
}

const render = (template: string, state: Record<string, unknown> = {}) =>
  mount({ components, setup: () => state, template })

afterEach(unmountAll)

describe("createParts", () => {
  it("drives a Zag machine module and keeps the elements while it updates", async () => {
    const onCheckedChange = vi.fn()
    const { container } = render(
      `<CheckboxRoot default-checked class="field" @checked-change="onCheckedChange">
        <CheckboxControl /><CheckboxLabel>Terms</CheckboxLabel><CheckboxHiddenInput />
      </CheckboxRoot>`,
      { onCheckedChange },
    )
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

  it("follows a controlled prop, which holds until it changes", async () => {
    const checked = ref(false)
    const { container } = render(`<CheckboxRoot :checked="checked"><CheckboxHiddenInput /></CheckboxRoot>`, { checked })
    await settle()
    const root = container.querySelector("label")!
    container.querySelector("input")!.click()
    await settle()
    expect(root.dataset.state).toBe("unchecked")
    checked.value = true
    await settle()
    expect(root.dataset.state).toBe("checked")
  })

  it("reads a bare attribute as true and leaves one that is missing to the machine", async () => {
    const { container } = render(`
      <CheckboxRoot disabled /><CheckboxRoot />
      <BadgeRoot compact /><BadgeRoot />
      <TabsRoot default-value="a"><TabsTrigger value="b" disabled>B</TabsTrigger></TabsRoot>`)
    await settle()
    expect([...container.querySelectorAll("label")].map((el) => el.hasAttribute("data-disabled"))).toEqual([
      true,
      false,
    ])
    expect([...container.querySelectorAll("span")].map((el) => el.dataset.compact)).toEqual(["true", "undefined"])
    expect(container.querySelector("button")!.disabled).toBe(true)
  })

  it("throws for a machine part outside Root", () => {
    expect(() => render(`<CheckboxControl />`)).toThrow("Checkbox.Control must be inside Checkbox.Root")
  })

  it("keeps a part's own props off the element and passes state to the render slot", async () => {
    const { container } = render(`
      <CaliperRoot :overlay="false" class="figure">
        <CaliperOverlayTrigger />
        <CaliperFrame :magnify="2" data-testid="frame">
          <CaliperDimension placement="left">
            <template #render="{ props, state }"><i v-bind="props" :data-axis="state.axis" /></template>
          </CaliperDimension>
        </CaliperFrame>
      </CaliperRoot>`)
    await settle()
    expect(container.querySelector("figure")!.dataset.overlay).toBe("hidden")
    expect(container.querySelector("figure")!.hasAttribute("overlay")).toBe(false)
    expect(container.querySelector("[data-testid=frame]")!.hasAttribute("magnify")).toBe(false)
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
  })

  it("renders standalone and static parts outside Root", () => {
    const { container } = render(`<CaliperCanvas /><BadgeRoot tone="warm" /><BadgeDot :size="2" />`)
    expect(container.innerHTML).toBe(
      '<div data-caliper-canvas=""></div>' +
        '<span data-badge-root="" data-tone="warm" data-compact="undefined"></span><i data-size="4"></i>',
    )
  })

  it("creates, mounts and syncs a controller", async () => {
    log.length = 0
    const start = ref(3)
    const { container, unmount } = render(`<CounterRoot :start="start"><CounterValue>!</CounterValue></CounterRoot>`, {
      start,
    })
    const bold = container.querySelector("b")
    expect(container.innerHTML).toContain('<output data-start="3"><b>3</b>')
    expect(log).toEqual(["mount 3", "sync 3"])
    start.value = 4
    await nextTick()
    expect(container.querySelector("output")!.textContent).toBe("4!")
    expect(container.querySelector("b")).toBe(bold)
    expect(log.at(-1)).toBe("sync 4")
    unmount()
    expect(log.at(-1)).toBe("unmount")
  })

  it("renders a component given as the tag", () => {
    const { container } = render(`
      <StyledRoot>
        <StyledCanvas tint="warm" />
        <StyledDimension placement="left">
          <template #render="{ props, state }"><i v-bind="props" :data-axis="state.axis" /></template>
        </StyledDimension>
      </StyledRoot>`)
    expect(container.querySelector("[data-caliper-canvas]")!.className).toBe("tint-warm")
    expect(container.querySelector("i")!.className).toBe("tint-cool")
    expect(container.querySelector("i")!.dataset.axis).toBe("y")
  })

  it("gives a ref the part's element", () => {
    const control = shallowRef<{ $el: HTMLElement }>()
    render(`<CheckboxRoot><CheckboxControl ref="control" /></CheckboxRoot>`, { control })
    expect(control.value!.$el.hasAttribute("data-checkbox-control")).toBe(true)
  })

  it("types each part from the primitive", () => {
    type PropsOf<C extends new (...args: any[]) => { $props: any }> = InstanceType<C>["$props"]
    expectTypeOf<PropsOf<typeof Checkbox.Root>>().toHaveProperty("defaultChecked")
    expectTypeOf<PropsOf<typeof Checkbox.Root>>().toHaveProperty("onCheckedChange")
    expectTypeOf<PropsOf<typeof Checkbox.Root>["modelValue"]>().toEqualTypeOf<checkbox.CheckedState | undefined>()
    expectTypeOf<PropsOf<typeof Tabs.Root>["modelValue"]>().toEqualTypeOf<string | null | undefined>()
    expectTypeOf<PropsOf<typeof Dialog.Root>>().toHaveProperty("onUpdate:open")
    expectTypeOf<PropsOf<typeof Dialog.Root>>().not.toHaveProperty("modelValue")
    expectTypeOf<PropsOf<typeof Caliper.Frame>>().toHaveProperty("magnify")
    expectTypeOf<PropsOf<typeof Caliper.Canvas>>().not.toHaveProperty("magnify")
    expectTypeOf<PropsOf<typeof Badge.Root>>().toHaveProperty("tone")
    expectTypeOf<PropsOf<typeof Counter.Root>>().toHaveProperty("start")
    expectTypeOf<PropsOf<typeof Styled.Canvas>>().toHaveProperty("tint")
    expectTypeOf<PropsOf<typeof Tabs.Trigger>["value"]>().toEqualTypeOf<string>()
    // @ts-expect-error checkbox has no `nope` part
    createParts(checkbox, { nope: "div" })
  })
})

describe("inline props", () => {
  const mountProbe = () => {
    const connects: unknown[] = []
    const Probe = createParts(
      definePrimitive({
        anatomy: dialog.anatomy,
        machine: dialog.machine,
        connect: (service, normalize) => {
          connects.push({ ...service.prop("ids") })
          return dialog.connect(service, normalize)
        },
        props: dialog.props,
      }),
      { trigger: "button", content: "div" },
    )
    const state = { count: ref(0), title: ref("a"), shared: reactive({ title: "a" }), calls: [] as number[] }
    return { Probe, connects, state }
  }

  it("count as changed only when their content does, while a listener stays the latest", async () => {
    const { Probe, connects, state } = mountProbe()
    const { container } = mount({
      components: named("Probe", Probe),
      setup: () => state,
      template: `{{ count }}<ProbeRoot :ids="{ title }" @open-change="calls.push(count)"><ProbeTrigger /></ProbeRoot>`,
    })
    await settle()
    const before = connects.length
    state.count.value = 1
    await settle()
    expect(connects).toHaveLength(before)
    state.title.value = "b"
    await settle()
    expect(connects.at(-1)).toEqual({ title: "b" })
    container.querySelector("button")!.click()
    await settle()
    expect(state.calls).toEqual([1])
  })

  it("follow an object that is changed in place", async () => {
    const { Probe, connects, state } = mountProbe()
    mount({
      components: named("Probe", Probe),
      setup: () => state,
      template: `<ProbeRoot :ids="shared"><ProbeTrigger /></ProbeRoot>`,
    })
    await settle()
    state.shared.title = "b"
    await settle()
    expect(connects.at(-1)).toEqual({ title: "b" })
  })
})

describe("v-model", () => {
  it("binds the machine's value", async () => {
    const value = ref<string | null>("a")
    const { container } = render(
      `<TabsRoot v-model="value"><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsRoot>`,
      { value },
    )
    await settle()
    const selected = () => container.querySelector("[aria-selected=true]")!.textContent
    container.querySelectorAll("button")[1]!.click()
    await settle()
    expect(value.value).toBe("b")
    expect(selected()).toBe("B")
    value.value = "a"
    await settle()
    expect(selected()).toBe("A")
  })

  it("prefers `checked`, and still calls the change listener", async () => {
    const checked = ref(false)
    const onCheckedChange = vi.fn()
    const { container } = render(
      `<CheckboxRoot v-model="checked" @checked-change="onCheckedChange"><CheckboxHiddenInput /></CheckboxRoot>`,
      { checked, onCheckedChange },
    )
    await settle()
    container.querySelector("input")!.click()
    await settle()
    expect(checked.value).toBe(true)
    expect(onCheckedChange).toHaveBeenCalledOnce()
    expect(container.querySelector("label")!.dataset.state).toBe("checked")
  })

  it("binds another prop by name", async () => {
    const open = ref(false)
    const { container } = render(
      `<DialogRoot v-model:open="open"><DialogTrigger>Open</DialogTrigger><DialogContent /></DialogRoot>`,
      { open },
    )
    await settle()
    container.querySelector("button")!.click()
    await settle()
    expect(open.value).toBe(true)
    open.value = false
    await settle()
    expect(container.querySelector<HTMLElement>("[data-dialog-content]")!.dataset.state).toBe("closed")
  })

  it("reads a prop with no callback of its own from the one that carries it", async () => {
    const picker = definePrimitive({
      name: "picker",
      props: ["value", "defaultValue", "highlighted", "defaultHighlighted", "onValueChange", "onHover"],
      create: () => ({
        connect: <T extends PropTypes>(
          props: {
            id: string
            value?: string
            defaultValue?: string
            highlighted?: string
            defaultHighlighted?: string
            onValueChange?: (details: { value: string }) => void
            onHover?: (details: { highlighted: string; value: string }) => void
          },
          normalize: NormalizeProps<T>,
        ) => ({
          getRootProps: () => normalize.element({}),
          getItemProps: () =>
            normalize.button({
              onClick: () => props.onValueChange?.({ value: "x" }),
              onPointerEnter: () => props.onHover?.({ highlighted: "y", value: "stale" }),
            }),
        }),
      }),
    })
    const Picker = createParts(picker, { root: { tag: "div", model: "highlighted" }, item: "button" })
    const value = ref("")
    const highlighted = ref("")
    const { container } = mount({
      components: { PickerRoot: Picker.Root, PickerItem: Picker.Item },
      setup: () => ({ value, highlighted }),
      template: `<PickerRoot v-model="highlighted" v-model:value="value"><PickerItem /></PickerRoot>`,
    })
    container.querySelector("button")!.dispatchEvent(new Event("pointerenter"))
    expect([value.value, highlighted.value]).toEqual(["", "y"])
    container.querySelector("button")!.click()
    expect([value.value, highlighted.value]).toEqual(["x", "y"])
  })
})

describe("part scope", () => {
  it("passes an item's own props to the parts inside it, and follows them", async () => {
    const value = ref("a")
    const State = defineComponent(() => {
      const item = List.useItemContext()
      return () => h("i", String(item.value.selected))
    })
    const { container } = mount({
      components: { ...components, State },
      setup: () => ({ value }),
      template: `<ListItem :value="value" disabled><ListItemTrigger /><ListContext v-slot="api">{{ api.selected }}</ListContext><ListItemContext v-slot="item"><b>{{ item.selected }}</b></ListItemContext><State /></ListItem>`,
    })
    const text = () => [
      container.querySelector("li")!.dataset.item,
      container.querySelector("button")!.dataset.trigger,
      container.querySelector("button")!.disabled,
      container.querySelector("li")!.textContent,
    ]
    expect(text()).toEqual(["a", "a", true, "bfalsefalse"])
    value.value = "b"
    await nextTick()
    expect(text()).toEqual(["b", "b", true, "btruetrue"])
  })

  it("says which part is missing, unless it has a fallback", () => {
    expect(() => render(`<ListItemTrigger />`)).toThrow("List.ItemTrigger must be inside List.Item")
    const Loose = createParts(list, {
      item: { tag: "li", scope: true },
      itemTrigger: { tag: "button", from: "item", fallback: { value: "none" } },
    })
    expect(mount(Loose.ItemTrigger).container.innerHTML).toBe('<button data-trigger="none"></button>')
  })
})

describe("ark", () => {
  it("renders the element without its own props", () => {
    const { container } = mount(() => h(ark.a, { href: "/docs", state: { open: true } }, () => "Docs"))
    expect(container.innerHTML).toBe('<a href="/docs">Docs</a>')
  })

  it("merges the part with its child with as-child, and the child wins", async () => {
    const calls: string[] = []
    const own = shallowRef<HTMLElement>()
    const { container } = mount({
      components: { ArkButton: ark.button },
      setup: () => ({ calls, own }),
      template: `<ArkButton type="button" class="part" style="color: red" title="part" as-child @click="calls.push('part')">
        <!-- a link -->
        <a ref="own" class="own" style="top: 0" title="own" @click="calls.push('own')">Docs</a>
      </ArkButton>`,
    })
    const link = container.querySelector("a")!
    expect(container.querySelector("button")).toBeNull()
    expect(own.value).toBe(link)
    expect([link.className, link.title, link.style.color, link.style.top]).toEqual(["part own", "own", "red", "0px"])
    link.click()
    expect(calls).toEqual(["own", "part"])
  })

  it("rejects as-child together with a render slot", () => {
    expect(() => mount(() => h(ark.div, { asChild: true }, { render: () => h("b") }))).toThrow(
      "cannot be used together",
    )
  })
})
