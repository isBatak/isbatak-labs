import { defineTrait } from "../define-trait"
import { useEnvironmentContext, useLocaleContext } from "../environment"

/** Passes `dir` and `locale` from `LocaleProvider` to the machine. */
export const locale = defineTrait({
  name: "locale",
  useInput: () => {
    const context = useLocaleContext()
    return () => ({ ...context() })
  },
})

/** Passes `getRootNode` from `EnvironmentProvider` to the machine, for shadow roots and iframes. */
export const environment = defineTrait({
  name: "environment",
  useInput: () => {
    const getRootNode = useEnvironmentContext()
    return () => ({ getRootNode })
  },
})
