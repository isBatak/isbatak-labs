import { type StudioDoc, listRules, parseScope } from "./doc"
import {
  type ConditionRule,
  conditionRule,
  getToken,
  partClassName,
  recipes,
  resolveReferences,
  resolveStyleValue,
  utilityCategory,
} from "./theme-meta"

/**
 * Turns a studio document into CSS that is injected into the canvas. Declarations go into the same cascade
 * layers Panda generates (`tokens`, `recipes.*`), so they behave exactly like edits to the theme would: a base
 * override still loses to a variant, and instance style props (`utilities`) still win.
 */

const kebab = (value: string) => value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)

function tokenCss(doc: StudioDoc) {
  const light: string[] = []
  const dark: string[] = []

  for (const [key, value] of Object.entries(doc.tokens)) {
    const [category, ...rest] = key.split(".")
    const token = getToken(category!, rest.join("."))
    if (!token || token.semantic) continue
    light.push(`${token.cssVar}: ${resolveReferences(value)};`)
  }

  for (const [key, value] of Object.entries(doc.semanticTokens)) {
    const [category, ...rest] = key.split(".")
    const token = getToken(category!, rest.join("."))
    if (!token) continue
    if (value.base) light.push(`${token.cssVar}: ${resolveReferences(value.base)};`)
    if (value._dark) dark.push(`${token.cssVar}: ${resolveReferences(value._dark)};`)
  }

  let css = ""
  if (light.length) css += `  :where(:root, :host) {\n    ${light.join("\n    ")}\n  }\n`
  if (dark.length) css += `  .dark {\n    ${dark.join("\n    ")}\n  }\n`
  return css ? `@layer tokens {\n${css}}\n` : ""
}

function recipeCss(doc: StudioDoc) {
  const layers = new Map<string, Map<string, ConditionRule & { declarations: string[] }>>()

  for (const rule of listRules(doc)) {
    const recipe = recipes[rule.recipe]
    if (!recipe) continue

    const part = partClassName(recipe, rule.slot)
    const classes = Object.entries(parseScope(rule.scope)).map(([variant, value]) => `.${part}--${variant}_${value}`)
    const compound = classes.length > 1
    const base = compound ? `${classes[0]}:where(${classes.slice(1).join("")})` : (classes[0] ?? `.${part}`)
    const target = rule.state ? conditionRule(rule.state, base) : { selector: base, atRules: [] }
    if (!target) continue

    const layer = compound
      ? "utilities"
      : `recipes.${recipe.slots ? "slots." : ""}${rule.scope === "base" ? "base" : "variants"}`
    const declaration = `${kebab(rule.property)}: ${resolveStyleValue(utilityCategory(rule.property), rule.value)};`

    const blocks = layers.get(layer) ?? new Map()
    const key = [...target.atRules, target.selector].join("\n")
    const block = blocks.get(key) ?? { ...target, declarations: [] }
    block.declarations.push(declaration)
    blocks.set(key, block)
    layers.set(layer, blocks)
  }

  let css = ""
  for (const [layer, blocks] of layers) {
    css += `@layer ${layer} {\n`
    for (const { atRules, selector, declarations } of blocks.values()) {
      const lines = [`${selector} {`, ...declarations.map((declaration) => `  ${declaration}`), "}"]
      const nested = atRules.reduceRight(
        (inner, atRule) => [`${atRule} {`, ...inner.map((line) => `  ${line}`), "}"],
        lines,
      )
      css += nested.map((line) => `  ${line}\n`).join("")
    }
    css += "}\n"
  }
  return css
}

export function generateCss(doc: StudioDoc) {
  return tokenCss(doc) + recipeCss(doc)
}
