// @vitest-environment node
import * as tabs from "@zag-js/tabs"
import { createParts } from "../../src/web"

it("loads on the server, where `define` does nothing", () => {
  const Tabs = createParts(tabs, { root: { tag: "s-tabs", attributes: { value: String } }, list: "s-tabs-list" })
  expect(() => Tabs.define()).not.toThrow()
  expect(Tabs.List.name).toBe("TabsList")
})
