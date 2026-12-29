import { RuleTester } from "oxlint/plugins-dev"

import plugin, { createPandaLintPlugin } from "../src/index.ts"
import { preferColorOpacityModifierCases } from "./prefer-color-opacity-modifier.cases.ts"
import { customConditionCases, customConditions, preferConditionCases } from "./prefer-condition.cases.ts"

RuleTester.describe = describe
RuleTester.it = it

new RuleTester().run(
  "prefer-color-opacity-modifier",
  plugin.rules["prefer-color-opacity-modifier"]!,
  preferColorOpacityModifierCases,
)

new RuleTester().run("prefer-condition", plugin.rules["prefer-condition"]!, preferConditionCases)

new RuleTester().run(
  "prefer-condition with a project's conditions",
  createPandaLintPlugin({ conditions: customConditions }).rules["prefer-condition"]!,
  customConditionCases,
)
