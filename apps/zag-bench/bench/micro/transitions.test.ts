import { machineNames, mount, variants } from "./harness.ts"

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
