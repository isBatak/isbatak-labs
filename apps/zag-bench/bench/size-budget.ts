import { readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

import type { BundleSize } from "./bundle-size.ts"
import type { Variant } from "../src/variants.ts"

export interface SizeBudget {
  zagRcVsRcGzipBytes: number
  zagRcGzipBytes: number
  rcGzipBytes: number
}

export const sizeBudgetPath = fileURLToPath(new URL("../size-budget.json", import.meta.url))

export const readSizeBudget = async (path = sizeBudgetPath): Promise<SizeBudget> =>
  JSON.parse(await readFile(path, "utf8")) as SizeBudget

export const measuredGap = (bundles: readonly { variant: Variant; size: BundleSize }[]): SizeBudget | undefined => {
  const zagRc = bundles.find((bundle) => bundle.variant === "zag-rc")?.size.total.gzipBytes
  const rc = bundles.find((bundle) => bundle.variant === "rc")?.size.total.gzipBytes
  if (zagRc === undefined || rc === undefined) return undefined
  return { zagRcVsRcGzipBytes: zagRc - rc, zagRcGzipBytes: zagRc, rcGzipBytes: rc }
}

export interface BudgetOutcome {
  over: boolean
  budget: SizeBudget
  measured: SizeBudget
}

export const compareToBudget = (measured: SizeBudget, budget: SizeBudget): BudgetOutcome => ({
  over: measured.zagRcVsRcGzipBytes > budget.zagRcVsRcGzipBytes,
  budget,
  measured,
})

export const describeOutcome = ({ over, budget, measured }: BudgetOutcome) =>
  over
    ? `zag-rc vs rc gzip gap grew to ${measured.zagRcVsRcGzipBytes} B, over the recorded budget of ` +
      `${budget.zagRcVsRcGzipBytes} B. The budget file is left as is; raising it is the user's decision.`
    : `zag-rc vs rc gzip gap is ${measured.zagRcVsRcGzipBytes} B, within the recorded budget of ` +
      `${budget.zagRcVsRcGzipBytes} B.`

export async function recordSizeBudget(measured: SizeBudget, path = sizeBudgetPath): Promise<BudgetOutcome> {
  const outcome = compareToBudget(measured, await readSizeBudget(path))
  if (!outcome.over) await writeFile(path, `${JSON.stringify(measured, null, 2)}\n`)
  return outcome
}
