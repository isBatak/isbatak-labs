import { variants, type Variant } from "../../src/variants.ts"
import { machineNames, mount, type Mounted } from "./harness.ts"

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
    await bench.compare(
      ...variants.map((variant) => {
        const { options, transition } = measured(machine, variant)
        return bench(variant, options, transition)
      }),
    )
  })
})
