import { useEnvironmentContext } from "@ark-ui/react/environment"
import { useLocaleContext } from "@ark-ui/react/locale"
import { defineTrait } from "../define-trait"

/** Passes `dir` from Ark's `LocaleProvider` to the machine. */
export const locale = defineTrait({
  name: "locale",
  input: () => ({ dir: useLocaleContext().dir }),
})

/** Passes `getRootNode` from Ark's `EnvironmentProvider` to the machine, for shadow roots and iframes. */
export const environment = defineTrait({
  name: "environment",
  input: () => ({ getRootNode: useEnvironmentContext().getRootNode }),
})
