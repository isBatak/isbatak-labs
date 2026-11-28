import { concentricUtilities } from "@isbatak/panda-concentric-preset"
import type { PropertyConfig, UtilityConfig } from "@pandacss/types"

const isRound = (value: unknown, raw: unknown) => raw === "full" || /%|9999|radii-full|infinity/.test(String(value))

const withSquircle = (config: PropertyConfig): PropertyConfig => ({
  ...config,
  transform: (value, args) => {
    const styles = config.transform?.(value, args) ?? {}
    if (value === "inherit") return { ...styles, cornerShape: "inherit" }
    return { ...styles, cornerShape: isRound(value, args.raw) ? "round" : "squircle" }
  },
})

export const utilities: UtilityConfig = Object.fromEntries(
  Object.entries(concentricUtilities)
    .filter(([property]) => property.endsWith("Radius"))
    .map(([property, config]) => [property, withSquircle(config!)]),
)
