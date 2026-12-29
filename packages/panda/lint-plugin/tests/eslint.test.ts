import { type Rule, Linter, RuleTester } from "eslint"

import plugin, { createPandaLintPlugin } from "../src/index.ts"
import { preferColorOpacityModifierCases } from "./prefer-color-opacity-modifier.cases.ts"
import { customConditionCases, customConditions, preferConditionCases } from "./prefer-condition.cases.ts"

new RuleTester().run(
  "prefer-color-opacity-modifier",
  plugin.rules["prefer-color-opacity-modifier"] as unknown as Rule.RuleModule,
  preferColorOpacityModifierCases,
)

new RuleTester().run(
  "prefer-condition",
  plugin.rules["prefer-condition"] as unknown as Rule.RuleModule,
  preferConditionCases,
)

new RuleTester().run(
  "prefer-condition with a project's conditions",
  createPandaLintPlugin({ conditions: customConditions }).rules["prefer-condition"] as unknown as Rule.RuleModule,
  customConditionCases,
)

describe("configs.recommended", () => {
  it("turns the rules on in an ESLint flat config", () => {
    const linter = new Linter({ configType: "flat" })
    const messages = linter.verify(`const s = { bg: "color-mix(in oklab, {colors.fg.inverted} 10%, transparent)" }`, [
      plugin.configs.recommended as unknown as Linter.Config,
    ])
    expect(messages.map((message) => message.ruleId)).toEqual(["@isbatak/panda/prefer-color-opacity-modifier"])
  })
})
