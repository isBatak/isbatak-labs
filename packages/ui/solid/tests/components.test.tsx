import { createSignal, For } from "solid-js"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Button } from "../src/components/button"
import { Command, useCommandCollection } from "../src/components/command"
import { DateInput } from "../src/components/date-input"
import { Group } from "../src/components/group"
import { Marquee } from "../src/components/marquee"
import { Stack } from "../src/components/stack"
import { Tabs } from "../src/components/tabs"
import { createTreeCollection, TreeView } from "../src/components/tree-view"
import { click, find, mount, press, settle, stubResizeObserver, unmountAll } from "./mount"

beforeAll(stubResizeObserver)
afterEach(unmountAll)

describe("styled parts", () => {
  it("keep the elements inside when the machine or a style prop changes", async () => {
    const [padding, setPadding] = createSignal<"1" | "2">("1")
    const { container } = mount(() => (
      <Tabs.Root defaultValue="one" p={padding()}>
        <Tabs.List>
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <input />
      </Tabs.Root>
    ))
    await settle()
    const input = container.querySelector("input")!
    input.value = "typed"
    await click("Two")
    setPadding("2")
    await settle()
    expect(find("Two").getAttribute("aria-selected")).toBe("true")
    expect(container.querySelector("input")).toBe(input)
  })
})

describe("button", () => {
  it("shows the loader while loading and blocks clicks", async () => {
    const onClick = vi.fn()
    const [loading, setLoading] = createSignal(false)
    const { container } = mount(() => (
      <Button loading={loading()} loadingText="Saving" onClick={onClick}>
        Save
      </Button>
    ))
    const button = container.querySelector("button")!
    expect(button.textContent).toBe("Save")
    setLoading(true)
    await settle()
    expect(button.textContent).toContain("Saving")
    expect(button.disabled).toBe(true)
    setLoading(false)
    await settle()
    button.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe("layout", () => {
  it("numbers the items of a group", () => {
    const { container } = mount(() => (
      <Group>
        <button type="button">A</button>
        <button type="button">B</button>
      </Group>
    ))
    const [a, b] = container.querySelectorAll("button")
    expect([a!.hasAttribute("data-first"), b!.hasAttribute("data-last")]).toEqual([true, true])
    expect(b!.style.getPropertyValue("--group-index")).toBe("1")
  })

  it("puts a separator between the items of a stack", () => {
    const { container } = mount(() => (
      <Stack separator={() => <hr />}>
        <i>A</i>
        <i>B</i>
        <i>C</i>
      </Stack>
    ))
    expect([...container.firstElementChild!.children].map((el) => el.tagName)).toEqual(["I", "HR", "I", "HR", "I"])
  })

  it("repeats the content of a marquee", async () => {
    const { container } = mount(() => (
      <Marquee.Root autoFill>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Tick</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
      </Marquee.Root>
    ))
    await settle()
    expect(container.querySelectorAll("[data-marquee-content]").length).toBeGreaterThan(1)
    expect(container.textContent).toMatch(/^(Tick){2,}$/)
  })
})

describe("date input", () => {
  it("renders a segment for every part of the date", async () => {
    const { container } = mount(() => (
      <DateInput.Root>
        <DateInput.Control>
          <DateInput.SegmentGroup>
            <DateInput.Segments />
          </DateInput.SegmentGroup>
        </DateInput.Control>
      </DateInput.Root>
    ))
    await settle()
    expect(container.textContent).toBe("mm/dd/yyyy")
  })
})

describe("tree view", () => {
  it("renders nested nodes and expands a branch", async () => {
    const collection = createTreeCollection({
      nodeToValue: (node) => node.id,
      nodeToString: (node) => node.name,
      rootNode: { id: "root", name: "", children: [{ id: "src", name: "src", children: [{ id: "a", name: "a.ts" }] }] },
    })
    const { container } = mount(() => (
      <TreeView.Root collection={collection}>
        <TreeView.Tree>
          <TreeView.Nodes<{ id: string; name: string }>
            render={(props) => (
              <TreeView.Node>
                <TreeView.NodeIndicator />
                <TreeView.NodeText>{props.node.name}</TreeView.NodeText>
              </TreeView.Node>
            )}
          />
        </TreeView.Tree>
      </TreeView.Root>
    ))
    await settle()
    const nodes = container.querySelectorAll<HTMLElement>("[data-tree-view-node]")
    expect([...nodes].map((node) => node.textContent)).toEqual(["src", "a.ts"])
    nodes[0]!.click()
    await settle()
    expect(nodes[0]!.getAttribute("aria-expanded")).toBe("true")
  })
})

describe("command", () => {
  const items = [
    { value: "open", label: "Open file" },
    { value: "theme", label: "Theme", page: true },
    { value: "dark", label: "Dark", parent: "theme" },
  ]

  function Palette(props: { onSelect: (details: { itemValue: string }) => void }) {
    const command = useCommandCollection({ initialItems: items })
    return (
      <Command.Provider value={command}>
        <Command.Dialog>
          <Command.DialogTrigger>Search</Command.DialogTrigger>
          <Command.DialogContent>
            <Command.Root onSelect={props.onSelect}>
              <Command.Input />
              <Command.List>
                {command.collection.items.map((item) => (
                  <Command.Item item={item}>
                    <Command.ItemText highlight>{item.label}</Command.ItemText>
                  </Command.Item>
                ))}
              </Command.List>
            </Command.Root>
          </Command.DialogContent>
        </Command.Dialog>
      </Command.Provider>
    )
  }

  const shown = () =>
    [...document.querySelectorAll("[data-command-item], [data-combobox-item]")].map((el) => el.textContent)

  it("filters, opens a page, goes back on Escape and closes on select", async () => {
    const onSelect = vi.fn()
    mount(() => <Palette onSelect={onSelect} />)
    await click("Search")
    expect(shown()).toEqual(["Open file", "Theme"])
    const input = document.querySelector("input")!
    input.focus()
    input.value = "the"
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: "e" }))
    await settle()
    expect(shown()).toEqual(["Theme"])
    expect(document.querySelector("mark")!.textContent).toBe("The")
    document.querySelector<HTMLElement>("[role=option]")!.click()
    await settle()
    expect(shown()).toEqual(["Dark"])
    await press("Escape")
    expect(shown()).toEqual(["Theme"])
    expect(document.querySelector("[role=dialog]")).not.toBeNull()
    document.querySelector("input")!.focus()
    await press("Escape")
    await settle()
    expect(document.querySelector("[role=dialog]")).toBeNull()
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})

describe("command collection", () => {
  it("groups and filters items that come from a function", async () => {
    const [items, setItems] = createSignal([
      { label: "Calendar", value: "calendar", group: "Apps" },
      { label: "Profile", value: "profile", group: "Settings" },
    ])
    mount(() => {
      const command = useCommandCollection(() => ({ initialItems: items(), groupBy: (item) => item.group }))
      return (
        <Command.Root command={command}>
          <Command.Input />
          <Command.List>
            <For each={command.collection.group()}>
              {([group, entries]) => (
                <Command.ItemGroup>
                  <Command.ItemGroupLabel>{group}</Command.ItemGroupLabel>
                  <For each={entries}>
                    {(item) => (
                      <Command.Item item={item}>
                        <Command.ItemText highlight>{item.label}</Command.ItemText>
                      </Command.Item>
                    )}
                  </For>
                </Command.ItemGroup>
              )}
            </For>
          </Command.List>
        </Command.Root>
      )
    })
    await settle()
    const options = () => [...document.querySelectorAll("[role=option]")].map((el) => el.textContent)
    expect(options()).toEqual(["Calendar", "Profile"])

    setItems((prev) => [...prev, { label: "Camera", value: "camera", group: "Apps" }])
    await settle()
    expect(options()).toEqual(["Calendar", "Camera", "Profile"])
  })
})
