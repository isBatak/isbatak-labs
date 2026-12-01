import { page, userEvent } from "vitest/browser"

import ArkControlledCaliper from "./fixtures/ark-caliper-controlled.tsx"
import CompiledArkControlledCaliper from "./fixtures/ark-caliper-controlled.tsx?zag=compiled"
import ArkCaliper from "./fixtures/ark-caliper.tsx"
import CompiledArkCaliper from "./fixtures/ark-caliper.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const caliper = { runtime: ArkCaliper, compiled: CompiledArkCaliper as typeof ArkCaliper }
const controlledCaliper = {
  runtime: ArkControlledCaliper,
  compiled: CompiledArkControlledCaliper as typeof ArkControlledCaliper,
}

const toggle: Step = {
  name: "click Measurements",
  run: () => userEvent.click(page.getByRole("button", { name: "Measurements" })),
}

const flip: Step = { name: "click Flip", run: () => userEvent.click(page.getByRole("button", { name: "Flip" })) }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

describe("ark-kit caliper", () => {
  test("the compiled variant specialises ark-caliper's definePrimitive", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].filter((id) => id.startsWith("@isbatak/"))).toEqual([
      "@isbatak/ark-caliper/src/react/caliper.tsx",
    ])
  })

  test("the overlay trigger toggles marks, frame motion and mark motion", async () => {
    const snapshots = await expectParity(caliper, {}, [toggle, toggle, toggle])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Measurements", ['onOverlayChange {"overlay":false}']],
      ["click Measurements", ['onOverlayChange {"overlay":true}']],
      ["click Measurements", ['onOverlayChange {"overlay":false}']],
    ])
    expect(snapshots.map((snapshot) => /data-overlay="(\w+)"/.exec(snapshot.dom)?.[1])).toEqual([
      "visible",
      "hidden",
      "visible",
      "hidden",
    ])
    expect(snapshots[0]?.dom).not.toContain("data-animate")
    expect(snapshots[1]?.dom).toContain("data-animate")
  })

  test("defaultOverlay false starts hidden", async () => {
    await expectParity(caliper, { defaultOverlay: false }, [toggle, toggle])
  })

  test("a parent that follows onOverlayChange", async () => {
    const snapshots = await expectParity(controlledCaliper, { initialOverlay: true, follow: true }, [
      toggle,
      flip,
      toggle,
    ])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Measurements", ['onOverlayChange {"overlay":false}']],
      ["click Flip", []],
      ["click Measurements", ['onOverlayChange {"overlay":false}']],
    ])
  })

  test("a parent that ignores onOverlayChange keeps the overlay", async () => {
    await expectParity(controlledCaliper, { initialOverlay: false, follow: false }, [toggle, toggle, flip, toggle])
  })
})
