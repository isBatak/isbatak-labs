import { defineTrait } from "../define-trait.js"
import { useEnvironmentContext, useLocaleContext } from "../environment.js"

/** Passes `dir` and `locale` from `LocaleProvider` to the machine. */
export const locale = defineTrait({
  name: "locale",
  useInput: () => {
    const context = useLocaleContext()
    return () => ({ locale: context.locale, dir: context.dir })
  },
})

/** Passes `getRootNode` from `EnvironmentProvider` to the machine, for shadow roots and iframes. */
export const environment = defineTrait({
  name: "environment",
  useInput: () => ({ getRootNode: useEnvironmentContext() }),
})
