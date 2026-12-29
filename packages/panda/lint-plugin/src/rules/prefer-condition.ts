import { defineRule } from "@oxlint/plugins"

export type Conditions = Record<string, unknown>

function normalize(selector: string): string {
  return selector
    .replace(/["']/g, "")
    .replace(/\s+/g, " ")
    .replace(/&\s*>\s*/g, "& > ")
    .trim()
}

function selectorsOf(definition: unknown): string[] {
  if (typeof definition === "string") return definition.startsWith("&") ? [normalize(definition)] : []
  if (Array.isArray(definition)) return definition.flatMap(selectorsOf)
  if (typeof definition !== "object" || definition === null) return []
  return Object.entries(definition).flatMap(([key, value]) =>
    key.startsWith("&") ? [normalize(key)] : selectorsOf(value),
  )
}

function splitList(list: string): string[] {
  return list.split(/,\s*(?![^(]*\))/)
}

const interaction = /^:(hover|active|focus)/

function rawFormsOf(selector: string): string[] {
  const list = /^&:is\(([^()]*)\)(?::not\(.*\))?$/.exec(selector)?.[1]
  if (list) {
    const members = splitList(list)
    const suggested = members.some((member) => interaction.test(member))
      ? members.filter((member) => member.startsWith(":"))
      : members
    return [selector, ...suggested.map((member) => `&${member}`)]
  }

  const descendant = /^& :where\((.*)\)$/.exec(selector)?.[1]
  if (descendant) return [selector, `& ${descendant}`, `& > ${descendant}`]

  return [selector, ...splitList(selector)]
}

function createLookup(conditions: Conditions): Map<string, string> {
  const lookup = new Map<string, string>()
  for (const [name, definition] of Object.entries(conditions)) {
    for (const form of selectorsOf(definition).flatMap(rawFormsOf)) {
      if (!lookup.has(form)) lookup.set(form, `_${name.replace(/^_/, "")}`)
    }
  }
  return lookup
}

export function createPreferCondition(conditions: Conditions) {
  const lookup = createLookup(conditions)

  return defineRule({
    meta: {
      type: "suggestion",
      docs: {
        description: "Use a Panda condition (_icon, _before) instead of the raw selector it stands for",
      },
      messages: {
        preferCondition: "Use the `{{condition}}` condition instead of the selector `{{selector}}`.",
      },
    },
    create(context) {
      return {
        Property({ key }) {
          if (key.type !== "Literal" || typeof key.value !== "string" || !key.value.startsWith("&")) return
          const condition = lookup.get(normalize(key.value))
          if (!condition) return
          context.report({
            node: key,
            messageId: "preferCondition",
            data: { condition, selector: key.value },
          })
        },
      }
    },
  })
}
