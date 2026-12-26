import { defineTrait } from "../define-trait"
import { useEnvironmentContext, useLocaleContext } from "../environment"

/** Passes `dir` from `LocaleProvider` to the machine. */
export const locale = defineTrait({
  name: "locale",
  useInput: () => ({ dir: useLocaleContext().dir }),
})

/** Passes `getRootNode` from `EnvironmentProvider` to the machine, for shadow roots and iframes. */
export const environment = defineTrait({
  name: "environment",
  useInput: () => ({ getRootNode: useEnvironmentContext() }),
})
