import { fileURLToPath } from "node:url"
import { bindRules, loadPandaProject } from "@pandacss/eslint-plugin"

const { linter, project } = await loadPandaProject({
  configPath: fileURLToPath(new URL("./packages/panda/ds/panda.config.ts", import.meta.url)),
})

export const conditions = project.compiler.config().conditions

export default { meta: { name: "@pandacss" }, rules: bindRules(linter, project) }
