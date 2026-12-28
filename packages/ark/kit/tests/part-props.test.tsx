import type { NormalizeProps, PropTypes } from "@zag-js/types"
import * as tabs from "@zag-js/tabs"
import { renderToStaticMarkup } from "react-dom/server"
import { createParts, definePrimitive } from "../src/react"

interface CellProps {
  row: number
  column: number
}

const grid = definePrimitive({
  name: "grid",
  cellProps: ["row", "column"] as (keyof CellProps)[],
  connect: <T extends PropTypes>(normalize: NormalizeProps<T>) => ({
    getCellProps: (props: Partial<CellProps>) => normalize.element({ "data-own": Object.keys(props).join() }),
    getPlainProps: () => normalize.element({ "data-plain": "" }),
  }),
})

describe("part props", () => {
  it("takes a part's props from the list the source exports under its name", () => {
    const Grid = createParts(grid, { cell: "div", plain: "p" })
    expect(renderToStaticMarkup(<Grid.Cell row={1} column={2} title="x" />)).toBe(
      '<div data-own="row,column" title="x"></div>',
    )
    expect(renderToStaticMarkup(<Grid.Plain title="x" />)).toBe('<p data-plain="" title="x"></p>')
  })

  it("lets an explicit list win", () => {
    const Grid = createParts(grid, { cell: { tag: "div", props: ["row"] } })
    expect(renderToStaticMarkup(<Grid.Cell row={1} />)).toBe('<div data-own="row"></div>')
    expectTypeOf(Grid.Cell).parameter(0).toHaveProperty("row")
    expectTypeOf(Grid.Cell).parameter(0).not.toHaveProperty("column")
  })

  it("types the props of a Zag module's parts", () => {
    const Tabs = createParts(tabs, { root: "div", list: "div", trigger: "button", content: "div" })
    expectTypeOf(Tabs.Trigger).parameter(0).toHaveProperty("value").toEqualTypeOf<string>()
    expectTypeOf(Tabs.Content).parameter(0).toHaveProperty("value").toEqualTypeOf<string>()
    // @ts-expect-error a trigger needs its value
    ;<Tabs.Trigger />
  })
})
