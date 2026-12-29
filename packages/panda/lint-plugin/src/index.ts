import { eslintCompatPlugin } from "@oxlint/plugins"
import { preset } from "@pandacss/preset-base"

import { preferColorOpacityModifier } from "./rules/prefer-color-opacity-modifier.ts"
import { type Conditions, createPreferCondition } from "./rules/prefer-condition.ts"

const pluginName = "@isbatak/panda"

export interface PandaLintPluginOptions {
  conditions?: Conditions | undefined
}

export function createPandaLintPlugin({ conditions = preset.conditions as Conditions }: PandaLintPluginOptions = {}) {
  const plugin = eslintCompatPlugin({
    meta: { name: pluginName },
    rules: {
      "prefer-color-opacity-modifier": preferColorOpacityModifier,
      "prefer-condition": createPreferCondition(conditions),
    },
  })

  const recommended = {
    name: `${pluginName}/recommended`,
    plugins: { [pluginName]: plugin },
    rules: {
      [`${pluginName}/prefer-color-opacity-modifier`]: "error",
      [`${pluginName}/prefer-condition`]: "error",
    },
  } as const

  return Object.assign(plugin, { configs: { recommended } })
}

export default createPandaLintPlugin()
