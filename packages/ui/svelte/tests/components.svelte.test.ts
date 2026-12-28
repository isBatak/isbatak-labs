import { createParts } from "@isbatak/ark-kit/svelte"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { Avatar, AvatarGroup } from "../src/components/avatar"
import { Button } from "../src/components/button"
import { Collapsible } from "../src/components/collapsible"
import { Flex } from "../src/components/flex"
import { Link } from "../src/components/link"
import { LocaleProvider } from "../src/components/locale"
import { Progress } from "../src/components/progress"
import { ProgressCircle } from "../src/components/progress-circle"
import { Slider } from "../src/components/slider"
import { Tabs } from "../src/components/tabs"
import { Toggle } from "../src/components/toggle"
import { ToggleGroup } from "../src/components/toggle-group"
import { click, mount, reactive, settle, stubResizeObserver, unmountAll } from "./mount.svelte"
import Store from "./store.svelte"

beforeAll(stubResizeObserver)
afterEach(unmountAll)

describe("tabs", () => {
  it("binds the value and takes the recipe's variants", async () => {
    const state = reactive({ value: "one" })
    const container = mount(
      `<Tabs.Root bind:value={state.value} variant="line">
        <Tabs.List>
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
          <Tabs.Trigger value="three" disabled>Three</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="one">First</Tabs.Content>
        <Tabs.Content value="two">Second</Tabs.Content>
      </Tabs.Root>`,
      { Tabs, state },
    )
    await settle()
    const [one, two, three] = container.querySelectorAll("button")
    expect(container.querySelector("div")!.className).toContain("tabs__root--variant_line")
    expect(three!.disabled).toBe(true)
    await click(two!)
    expect(state.value).toBe("two")
    expect(two!.getAttribute("aria-selected")).toBe("true")
    state.value = "one"
    await settle()
    expect(one!.getAttribute("aria-selected")).toBe("true")
  })

  it("mounts content lazily and runs from useTabs", async () => {
    const container = mount(`<Store />`, { Store })
    await settle()
    expect(container.querySelector("output")!.textContent).toBe("one")
    expect(container.textContent).not.toContain("Second")
    await click(container.querySelectorAll("button")[1]!)
    expect(container.querySelector("output")!.textContent).toBe("two")
    expect(container.textContent).toContain("Second")
  })
})

describe("asChild", () => {
  const Styled = createParts(
    {
      name: "styled",
      connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
        getHandleProps: () => normalize.element({ style: { touchAction: "none" } }),
      }),
    },
    { handle: "div" },
  )

  const hosts: Record<string, unknown> = { Button, Flex, Link }

  it.each(Object.keys(hosts))("keeps the part's style and ref on a %s", (name) => {
    const state = reactive({ ref: null as Element | null })
    const container = mount(
      `<Styled.Handle bind:ref={state.ref}>{#snippet asChild(props)}<Child {...props()}>Drag</Child>{/snippet}</Styled.Handle>`,
      { Styled, Child: hosts[name], state },
    )
    const element = container.firstElementChild as HTMLElement
    expect(element.style.getPropertyValue("touch-action")).toBe("none")
    expect(state.ref).toBe(element)
  })
})

describe("collapsible", () => {
  it("opens with its default indicator, and mounts on the first open", async () => {
    const state = reactive({ open: false })
    const container = mount(
      `<Collapsible.Root bind:open={state.open} lazyMount unmountOnExit>
        <Collapsible.Trigger>More<Collapsible.Indicator /></Collapsible.Trigger>
        <Collapsible.Content>Details</Collapsible.Content>
      </Collapsible.Root>`,
      { Collapsible, state },
    )
    await settle()
    expect(container.querySelector("button svg")).not.toBeNull()
    expect(container.textContent).not.toContain("Details")
    await click(container.querySelector("button")!)
    expect(state.open).toBe(true)
    expect(container.textContent).toContain("Details")
    state.open = false
    await settle()
    expect(container.textContent).not.toContain("Details")
  })
})

describe("toggles", () => {
  it("binds pressed and swaps the indicator", async () => {
    const state = reactive({ pressed: false })
    const container = mount(
      `<Toggle.Root bind:pressed={state.pressed}>
        <Toggle.Indicator>On{#snippet fallback()}Off{/snippet}</Toggle.Indicator>
      </Toggle.Root>`,
      { Toggle, state },
    )
    await settle()
    expect(container.textContent).toBe("Off")
    await click(container.querySelector("button")!)
    expect([state.pressed, container.textContent]).toEqual([true, "On"])
  })

  it("binds the values of a group", async () => {
    const state = reactive({ value: [] as string[] })
    const container = mount(
      `<ToggleGroup.Root bind:value={state.value} multiple>
        <ToggleGroup.Item value="a">A</ToggleGroup.Item><ToggleGroup.Item value="b">B</ToggleGroup.Item>
      </ToggleGroup.Root>`,
      { ToggleGroup, state },
    )
    await settle()
    await click(container.querySelectorAll("button")[0]!)
    await click(container.querySelectorAll("button")[1]!)
    expect(state.value).toEqual(["a", "b"])
  })
})

describe("avatar", () => {
  it("falls back to initials, then an icon, and takes the group's variants", async () => {
    const container = mount(
      `<AvatarGroup size="lg">
        <Avatar.Root><Avatar.Fallback name="Rosa Bonheur" /><Avatar.Image src="rosa.jpg" /></Avatar.Root>
        <Avatar.Root><Avatar.Fallback /></Avatar.Root>
      </AvatarGroup>`,
      { Avatar, AvatarGroup },
    )
    await settle()
    const roots = container.querySelectorAll<HTMLElement>("[data-avatar-root]")
    expect(roots[0]!.textContent!.trim()).toBe("RB")
    expect(roots[1]!.querySelector("svg")).not.toBeNull()
    expect(roots[0]!.className).toContain("avatar__root--size_lg")
    expect(roots[0]!.querySelector("img")!.getAttribute("draggable")).toBe("false")
  })
})

describe("progress", () => {
  it("shows the percent unless it is given text, and follows its value", async () => {
    const state = reactive({ value: 20 })
    const container = mount(
      `<Progress.Root value={state.value}>
        <Progress.ValueText /><Progress.Track><Progress.Range /></Progress.Track>
      </Progress.Root>
      <ProgressCircle.Root value={40}><ProgressCircle.ValueText>Halfway</ProgressCircle.ValueText>
        <ProgressCircle.Circle><ProgressCircle.Track /><ProgressCircle.Range /></ProgressCircle.Circle>
      </ProgressCircle.Root>`,
      { Progress, ProgressCircle, state },
    )
    await settle()
    expect(container.textContent).toContain("20%")
    expect(container.textContent).toContain("Halfway")
    expect(container.querySelector("circle")!.namespaceURI).toBe("http://www.w3.org/2000/svg")
    state.value = 60
    await settle()
    expect(container.textContent).toContain("60%")
  })
})

describe("locale", () => {
  it("sets the direction of parts on Ark and on the kit", () => {
    const container = mount(
      `<LocaleProvider locale="ar-SA">
        <Tabs.Root /><Slider.Root defaultValue={[1]}><Slider.Control /></Slider.Root>
      </LocaleProvider>`,
      { LocaleProvider, Tabs, Slider },
    )
    expect([...container.querySelectorAll("[dir]")].map((element) => element.getAttribute("dir"))).not.toContain("ltr")
    expect(container.querySelectorAll('[dir="rtl"]').length).toBeGreaterThanOrEqual(2)
  })
})
