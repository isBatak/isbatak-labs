export interface Summary {
  n: number
  mean: number
  median: number
  p95: number
  min: number
  max: number
  ci95: { low: number; high: number }
}

const z95 = 1.959964

const quantile = (sorted: readonly number[], q: number) => {
  const position = (sorted.length - 1) * q
  const lower = Math.floor(position)
  const upper = Math.ceil(position)
  const low = sorted[lower] ?? Number.NaN
  const high = sorted[upper] ?? Number.NaN
  return low + (high - low) * (position - lower)
}

const medianInterval = (sorted: readonly number[]) => {
  const n = sorted.length
  const spread = (z95 * Math.sqrt(n)) / 2
  const lowRank = Math.max(1, Math.floor(n / 2 - spread))
  const highRank = Math.min(n, Math.ceil(1 + n / 2 + spread))
  return { low: sorted[lowRank - 1] ?? Number.NaN, high: sorted[highRank - 1] ?? Number.NaN }
}

export function summarize(values: readonly number[]): Summary {
  if (values.length === 0) throw new Error("Cannot summarize an empty sample")
  const sorted = [...values].sort((a, b) => a - b)
  return {
    n: sorted.length,
    mean: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    median: quantile(sorted, 0.5),
    p95: quantile(sorted, 0.95),
    min: sorted[0] ?? Number.NaN,
    max: sorted[sorted.length - 1] ?? Number.NaN,
    ci95: medianInterval(sorted),
  }
}
