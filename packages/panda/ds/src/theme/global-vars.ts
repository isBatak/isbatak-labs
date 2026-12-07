import type { GlobalVarsDefinition } from "@pandacss/types"

import { tabsGlobalVars } from "./recipes/tabs"

export const globalVars: GlobalVarsDefinition = {
  ...tabsGlobalVars,
}
