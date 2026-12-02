import { machineNames, mount, type Mounted, type Variant } from "./harness.ts"

const measured = (machine: (typeof machineNames)[number], variant: Variant) => {
  let mounted: Mounted | undefined
  return {
    options: {
      writeResult: `results/micro/${machine}-${variant}.json`,
      async: true,
      async beforeAll() {
        mounted = await mount(machine, variant)
      },
      afterAll() {
        mounted?.unmount()
        mounted = undefined
      },
    },
    transition: () => {
      if (!mounted) throw new Error(`${machine} ${variant} is not mounted`)
      return mounted.transition()
    },
  }
}

describe.each(machineNames)("%s", (machine) => {
  test("send, transition and commit", async ({ bench }) => {
    const runtime = measured(machine, "runtime")
    const compiled = measured(machine, "compiled")
    await bench.compare(
      bench("runtime", runtime.options, runtime.transition),
      bench("compiled", compiled.options, compiled.transition),
    )
  })
})
