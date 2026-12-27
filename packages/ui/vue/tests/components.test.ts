import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { defineComponent, h, ref } from "vue"
import { Avatar, AvatarGroup } from "../src/components/avatar"
import { Collapsible } from "../src/components/collapsible"
import { LocaleProvider } from "../src/components/locale"
import { Progress } from "../src/components/progress"
import { ProgressCircle } from "../src/components/progress-circle"
import { Slider } from "../src/components/slider"
import { Tabs, useTabs } from "../src/components/tabs"
import { Toggle } from "../src/components/toggle"
import { ToggleGroup } from "../src/components/toggle-group"
import { click, mount, settle, stubResizeObserver, unmountAll } from "./mount"

beforeAll(stubResizeObserver)
afterEach(unmountAll)

const tabs = `
  <TabsList>
    <TabsTrigger value="one">One</TabsTrigger>
    <TabsTrigger value="two">Two</TabsTrigger>
    <TabsTrigger value="three" disabled>Three</TabsTrigger>
    <TabsIndicator />
  </TabsList>
  <TabsContent value="one">First</TabsContent>
  <TabsContent value="two">Second</TabsContent>`

describe("tabs", () => {
  it("binds v-model through the recipe and keeps the elements inside", async () => {
    const value = ref("one")
    const padding = ref("1")
    const container = mount(
      `<TabsRoot v-model="value" variant="line" :p="padding">${tabs}<input /></TabsRoot>`,
      { Tabs },
      { value, padding },
    )
    await settle()
    const input = container.querySelector("input")!
    const [, two, three] = container.querySelectorAll("button")
    expect(container.querySelector("div")!.className).toContain("tabs__root--variant_line")
    expect(three!.disabled).toBe(true)
    await click(two!)
    padding.value = "2"
    await settle()
    expect(value.value).toBe("two")
    expect(two!.getAttribute("aria-selected")).toBe("true")
    expect(container.querySelector("input")).toBe(input)
  })

  it("mounts content lazily and runs from useTabs", async () => {
    const Demo = defineComponent({
      components: { Root: Tabs.RootProvider },
      setup() {
        const scope = useTabs({ defaultValue: "one" })
        return () => [
          h("output", String(scope.api.value.value)),
          h(Tabs.RootProvider, { value: scope, lazyMount: true }, () => [
            h(Tabs.List, () => [
              h(Tabs.Trigger, { value: "one" }, () => "One"),
              h(Tabs.Trigger, { value: "two" }, () => "Two"),
            ]),
            h(Tabs.Content, { value: "one" }, () => "First"),
            h(Tabs.Content, { value: "two" }, () => "Second"),
          ]),
        ]
      },
    })
    const container = mount(`<Demo />`, { Demo })
    await settle()
    expect(container.textContent).toBe("oneOneTwoFirst")
    await click(container.querySelectorAll("button")[1]!)
    expect(container.querySelector("output")!.textContent).toBe("two")
    expect(container.textContent).toContain("Second")
  })
})

describe("collapsible", () => {
  it("opens with its default indicator, and mounts on the first open", async () => {
    const open = ref(false)
    const container = mount(
      `<CollapsibleRoot v-model:open="open" lazy-mount unmount-on-exit>
        <CollapsibleTrigger>More<CollapsibleIndicator /></CollapsibleTrigger>
        <CollapsibleContent>Details</CollapsibleContent>
      </CollapsibleRoot>`,
      { Collapsible },
      { open },
    )
    await settle()
    expect(container.querySelector("button svg")).not.toBeNull()
    expect(container.textContent).not.toContain("Details")
    await click(container.querySelector("button")!)
    expect(open.value).toBe(true)
    expect(container.textContent).toContain("Details")
    open.value = false
    await settle()
    expect(container.textContent).not.toContain("Details")
  })
})

describe("toggles", () => {
  it("binds pressed and swaps the indicator", async () => {
    const pressed = ref(false)
    const container = mount(
      `<ToggleRoot v-model="pressed"><ToggleIndicator>On<template #fallback>Off</template></ToggleIndicator></ToggleRoot>`,
      { Toggle },
      { pressed },
    )
    await settle()
    expect(container.textContent).toBe("Off")
    await click(container.querySelector("button")!)
    expect([pressed.value, container.textContent]).toEqual([true, "On"])
  })

  it("binds the values of a group", async () => {
    const value = ref<string[]>([])
    const container = mount(
      `<ToggleGroupRoot v-model="value" multiple>
        <ToggleGroupItem value="a">A</ToggleGroupItem><ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroupRoot>`,
      { ToggleGroup },
      { value },
    )
    await settle()
    await click(container.querySelectorAll("button")[0]!)
    await click(container.querySelectorAll("button")[1]!)
    expect(value.value).toEqual(["a", "b"])
  })
})

describe("avatar", () => {
  it("falls back to initials, then an icon, and takes the group's variants", async () => {
    const container = mount(
      `<AvatarGroup size="lg">
        <AvatarRoot><AvatarFallback name="Rosa Bonheur" /><AvatarImage src="rosa.jpg" /></AvatarRoot>
        <AvatarRoot><AvatarFallback /></AvatarRoot>
      </AvatarGroup>`,
      { Avatar, AvatarGroup },
    )
    await settle()
    const roots = container.querySelectorAll<HTMLElement>("[data-avatar-root]")
    expect(roots[0]!.textContent).toBe("RB")
    expect(roots[1]!.querySelector("svg")).not.toBeNull()
    expect(roots[0]!.className).toContain("avatar__root--size_lg")
    expect(roots[0]!.querySelector("img")!.getAttribute("draggable")).toBe("false")
  })
})

describe("progress", () => {
  it("shows the percent unless it is given text, and follows its value", async () => {
    const value = ref<number | null>(20)
    const container = mount(
      `<ProgressRoot :value="value"><ProgressValueText /><ProgressTrack><ProgressRange /></ProgressTrack></ProgressRoot>
      <ProgressCircleRoot :value="40"><ProgressCircleValueText>Halfway</ProgressCircleValueText>
        <ProgressCircleCircle><ProgressCircleTrack /><ProgressCircleRange /></ProgressCircleCircle>
      </ProgressCircleRoot>`,
      { Progress, ProgressCircle },
      { value },
    )
    await settle()
    expect(container.textContent).toContain("20%")
    expect(container.textContent).toContain("Halfway")
    expect(container.querySelector("circle")!.namespaceURI).toBe("http://www.w3.org/2000/svg")
    value.value = 60
    await settle()
    expect(container.textContent).toContain("60%")
  })
})

describe("locale", () => {
  it("sets the direction of parts on Ark and on the kit", () => {
    const container = mount(
      `<LocaleProvider locale="ar-SA">
        <TabsRoot /><SliderRoot :default-value="[1]"><SliderControl /></SliderRoot>
      </LocaleProvider>`,
      { LocaleProvider, Tabs, Slider },
    )
    expect([...container.querySelectorAll("[dir]")].map((element) => element.getAttribute("dir"))).not.toContain("ltr")
    expect(container.querySelectorAll('[dir="rtl"]').length).toBeGreaterThanOrEqual(2)
  })
})
