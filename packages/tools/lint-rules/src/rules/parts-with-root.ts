import { defineRule, type ESTree } from "@oxlint/plugins"

interface Options {
  rootless?: string[]
}

const uiPackage = /^@isbatak\/(react|vue|solid|svelte|preact)-ui\//

export const partsWithRoot = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Keep the parts of a compound component in the same file as its Root",
    },
    messages: {
      missingRoot:
        "`{{part}}` is used without `{{component}}.Root` in this file. Render the root here, or move every part into the component that renders it.",
    },
    schema: [
      {
        type: "object",
        properties: { rootless: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const rootless = new Set((context.options[0] as Options | undefined)?.rootless)
    const components = new Set<string>()
    const roots = new Set<string>()
    const parts = new Map<string, ESTree.JSXMemberExpression>()

    return {
      ImportDeclaration({ source, specifiers }) {
        if (!uiPackage.test(source.value)) return
        for (const { local } of specifiers) components.add(local.name)
      },
      JSXOpeningElement({ name }) {
        if (name.type !== "JSXMemberExpression" || name.object.type !== "JSXIdentifier") return
        const component = name.object.name
        const part = name.property.name
        if (!components.has(component)) return
        if (part === "Root" || part === "RootProvider") roots.add(component)
        else if (!rootless.has(component) && !rootless.has(`${component}.${part}`) && !parts.has(component))
          parts.set(component, name)
      },
      "Program:exit"() {
        for (const [component, node] of parts) {
          if (roots.has(component)) continue
          context.report({
            node,
            messageId: "missingRoot",
            data: { component, part: `${component}.${node.property.name}` },
          })
        }
      },
    }
  },
})
