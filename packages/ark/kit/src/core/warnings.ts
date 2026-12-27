export const dev = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV !== "production"

export function warnSharedTraitProps(
  name: string,
  traits: readonly { name: string; props?: readonly string[] | undefined }[],
) {
  if (!dev) return
  const claimed = new Map<string, string>()
  for (const trait of traits) {
    for (const key of trait.props ?? []) {
      const other = claimed.get(key)
      if (other) console.warn(`[ark-kit] ${name}: traits "${other}" and "${trait.name}" both take the \`${key}\` prop.`)
      else claimed.set(key, trait.name)
    }
  }
}

export function warnReplacedGetters(part: string, patches: readonly { getProps?: unknown }[]) {
  if (!dev || patches.filter((patch) => patch.getProps).length < 2) return
  console.warn(`[ark-kit] ${part}: more than one patch replaces its getter; the last one wins.`)
}

export function warnSharedController(name: string) {
  if (dev) console.warn(`[ark-kit] ${name}: one controller drives two Roots; the last one wins.`)
}
