import { machineNames, mount, variants, type Mounted } from "./harness.ts"

describe.each(machineNames)("%s", (machine) => {
  test("send, transition and commit", async ({ bench }) => {
    const mounted = {} as Record<(typeof variants)[number], Mounted>
    for (const variant of variants) mounted[variant] = await mount(machine, variant)
    await bench.compare(
      bench("runtime", { writeResult: `results/micro/${machine}-runtime.json` }, () => mounted.runtime.transition()),
      bench("compiled", { writeResult: `results/micro/${machine}-compiled.json` }, () => mounted.compiled.transition()),
    )
    for (const variant of variants) mounted[variant].unmount()
  })
})
