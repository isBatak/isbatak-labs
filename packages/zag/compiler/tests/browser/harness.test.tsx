import { inject } from "vitest"
import { page, userEvent } from "vitest/browser"

import { Counter, DoubleCounter } from "./fixtures/plain.tsx"
import Tabs from "./fixtures/tabs.tsx"
import CompiledTabs from "./fixtures/tabs.tsx?zag=compiled"
import { compareVariants, expectParity, runVariant } from "./harness.tsx"

const tabs = { runtime: Tabs, compiled: CompiledTabs as typeof Tabs }

test("records the DOM, focus and callbacks after every step", async () => {
  const snapshots = await runVariant(Counter, {}, [
    { name: "click", run: () => userEvent.click(page.getByRole("button")) },
  ])
  expect(snapshots.map((snapshot) => snapshot.step)).toEqual(["mount", "click"])
  expect(snapshots[0]?.dom).toContain('data-count="0"')
  expect(snapshots[1]?.dom).toContain('data-count="1"')
  expect(snapshots[1]?.focus).toContain("button")
  expect(snapshots[1]?.calls).toEqual(['onCount {"count":1}'])
  expect(document.body.querySelector("button")).toBeNull()
})

test("reports a difference between variants", async () => {
  const { runtime, compiled } = await compareVariants({ runtime: Counter, compiled: DoubleCounter }, {}, [
    { name: "click", run: () => userEvent.click(page.getByRole("button")) },
  ])
  expect(compiled[0]).toEqual(runtime[0])
  expect(compiled[1]).not.toEqual(runtime[1])
})

test("the compiled variant is a different module from the runtime one", () => {
  expect(tabs.compiled).not.toBe(tabs.runtime)
})

test("the compiled variant imports a shared hook module only under hookStrategy shared", () => {
  expect([...(globalThis.__zagHookModules ?? [])]).toEqual(
    inject("hookStrategy") === "shared" ? ["zag:hook/tabs.js"] : [],
  )
})

test("React Compiler runs on the compiled variant and its hook modules only under memo compiler", () => {
  const compiled = [...(globalThis.__zagReactCompiledModules ?? [])]
  if (inject("memo") === "manual") {
    expect(compiled).toEqual([])
    return
  }
  expect(compiled).toContain("tabs.tsx")
  expect(compiled.includes("zag:hook/tabs.js")).toBe(inject("hookStrategy") === "shared")
})

test("runtime and compiled tabs match on mount, click and arrow keys", async () => {
  const snapshots = await expectParity(tabs, {}, [
    { name: "click B", run: () => userEvent.click(page.getByRole("tab", { name: "B" })) },
    { name: "ArrowRight", run: () => userEvent.keyboard("{ArrowRight}") },
  ])
  expect(snapshots.at(-1)?.calls).toEqual(['onFocusChange {"focusedValue":"d"}', 'onValueChange {"value":"d"}'])
})
