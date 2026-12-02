import { variantSetups, variants } from "../../src/variants.ts"
import { loadMachines, machineNames, mount } from "./harness.ts"

describe.each(machineNames)("%s", (machine) => {
  test.each(variants)("the %s variant toggles back and forth and fires one change per transition", async (variant) => {
    const mounted = await mount(machine, variant)
    for (let step = 0; step < 6; step++) await mounted.transition()
    expect(mounted.changes()).toBe(6)
    mounted.unmount()
  })
})

test("runs on the production build of React", async () => {
  const React = await import("react")
  expect(process.env.NODE_ENV).toBe("production")
  expect(React.act, "only the development build of React has act").toBeUndefined()
})

test.each(variants)("the %s variant loads machines built with its compilers", async (variant) => {
  const { zag, reactCompiler } = variantSetups[variant]
  const source = (await loadMachines(variant)).Tabs.toString()
  expect(/useTabsMachine\d*\)?\(/.test(source), "calls the generated tabs hook").toBe(zag !== undefined)
  expect(/\buseMachine\)?\(/.test(source), "calls the Zag runtime").toBe(zag === undefined)
  expect(/const \$ = .+?\(\d+\);/.test(source), "memoised by React Compiler").toBe(reactCompiler)
})
