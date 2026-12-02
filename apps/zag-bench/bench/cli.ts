export const positiveInteger = (name: string, value: string) => {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw new Error(`--${name} must be a positive integer, got "${value}"`)
  return number
}

export const checked = <T extends string>(
  name: string,
  list: string[] | undefined,
  is: (value: string) => value is T,
) =>
  list?.map((value) => {
    if (!is(value)) throw new Error(`Unknown --${name} "${value}"`)
    return value
  })

export const browserOptions = {
  iterations: { type: "string", default: "10" },
  count: { type: "string", default: "20" },
  rounds: { type: "string", default: "10" },
  variant: { type: "string", multiple: true },
  fixture: { type: "string", multiple: true },
} as const
