import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { renderToStaticMarkup } from "react-dom/server"
import { createParts, definePrimitive } from "../src/react"

interface ItemProps {
  value: string
  disabled?: boolean
}

const list = definePrimitive({
  name: "list",
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    selected: "b",
    getItemState: ({ value }: ItemProps) => ({ selected: value === "b" }),
    getItemProps: ({ value }: ItemProps) => normalize.element({ "data-item": value }),
    getItemTriggerProps: ({ value, disabled }: ItemProps) => normalize.button({ "data-trigger": value, disabled }),
  }),
})

const List = createParts(list, {
  item: { tag: "li", props: ["value", "disabled"], scope: true },
  itemTrigger: { tag: "button", from: "item" },
})

describe("part scope", () => {
  it("passes an item's own props to the parts inside it", () => {
    expect(
      renderToStaticMarkup(
        <List.Item value="a" disabled>
          <List.ItemTrigger />
        </List.Item>,
      ),
    ).toBe('<li data-item="a"><button data-trigger="a" disabled=""></button></li>')
  })

  it("renders from the api and from the item's state", () => {
    const html = renderToStaticMarkup(
      <List.Item value="b">
        <List.Context>{(api) => api.selected}</List.Context>
        <List.ItemContext>{(state) => String(state.selected)}</List.ItemContext>
      </List.Item>,
    )
    expect(html).toBe('<li data-item="b">btrue</li>')
  })

  it("reads the item's state from a hook", () => {
    const State = () => String(List.useItemContext().selected)
    expect(
      renderToStaticMarkup(
        <List.Item value="b">
          <State />
        </List.Item>,
      ),
    ).toBe('<li data-item="b">true</li>')
  })

  it("says which part is missing", () => {
    expect(() => renderToStaticMarkup(<List.ItemTrigger />)).toThrow("List.ItemTrigger must be inside List.Item")
  })

  it("falls back to the given props outside the part", () => {
    const Loose = createParts(list, {
      item: { tag: "li", props: ["value", "disabled"], scope: true },
      itemTrigger: { tag: "button", from: "item", fallback: { value: "none" } },
    })
    expect(renderToStaticMarkup(<Loose.ItemTrigger />)).toBe('<button data-trigger="none"></button>')
    expect(
      renderToStaticMarkup(
        <Loose.Item value="a">
          <Loose.ItemTrigger />
        </Loose.Item>,
      ),
    ).toBe('<li data-item="a"><button data-trigger="a"></button></li>')
  })

  it("adds a context only for parts with a scope", () => {
    expectTypeOf(List).toHaveProperty("ItemContext")
    expectTypeOf(List).not.toHaveProperty("ItemTriggerContext")
  })
})
