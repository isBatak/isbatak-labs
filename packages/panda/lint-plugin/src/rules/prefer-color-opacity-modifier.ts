import { type ESTree, defineRule } from "@oxlint/plugins"

const colorMixAlpha =
  /color-mix\(\s*in\s+([a-z-]+)\s*,\s*\{colors\.([\w.-]+)\}\s+(\d+(?:\.\d+)?)%\s*,\s*transparent\s*\)/g

type StringLiteral = ESTree.StringLiteral & { parent?: ESTree.Node }

function propertyKey(node: StringLiteral): string | undefined {
  const parent = node.parent
  if (parent?.type !== "Property" || parent.value !== node) return undefined
  if (parent.key.type === "Identifier") return parent.key.name
  if (parent.key.type === "Literal") return String(parent.key.value)
  return undefined
}

function modifier(path: string, percent: string, shortForm: boolean): string {
  return shortForm ? `${path}/${percent}` : `{colors.${path}/${percent}}`
}

export const preferColorOpacityModifier = defineRule({
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description:
        "Use Panda's color opacity modifier ({colors.x/12} or x/12) instead of a hand-written color-mix(..., transparent)",
    },
    messages: {
      preferModifier: "Use Panda's opacity modifier `{{replacement}}` instead of `{{original}}`.",
      preferModifierSpace:
        "Use Panda's opacity modifier `{{replacement}}` instead of `{{original}}`. Panda mixes in oklab, not {{space}}, so check the color still reads right.",
    },
  },
  create(context) {
    return {
      Literal(literal) {
        if (typeof literal.value !== "string" || !literal.value.includes("color-mix(")) return
        const node = literal as StringLiteral
        const value = node.value
        const matches = [...value.matchAll(colorMixAlpha)]
        if (matches.length === 0) return

        const key = propertyKey(node)
        const whole = matches.length === 1 && matches[0]?.[0] === value.trim()
        const shortForm = whole && key !== undefined && !key.startsWith("--")
        const quote = context.sourceCode.getText(node)[0]

        for (const [index, [original, space = "", path = "", percent = ""]] of matches.entries()) {
          const oklab = space === "oklab"
          context.report({
            node,
            messageId: oklab ? "preferModifier" : "preferModifierSpace",
            data: { original, replacement: modifier(path, percent, shortForm), space },
            ...(oklab && index === 0
              ? {
                  fix: (fixer) => {
                    const fixed = value.replaceAll(colorMixAlpha, (match, s: string, p: string, n: string) =>
                      s === "oklab" ? modifier(p, n, shortForm) : match,
                    )
                    return fixer.replaceText(node, `${quote}${fixed}${quote}`)
                  },
                }
              : {}),
          })
        }
      },
    }
  },
})
