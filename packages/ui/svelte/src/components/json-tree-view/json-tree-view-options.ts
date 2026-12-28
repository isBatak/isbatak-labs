import type { JsonNodePreviewOptions } from "@zag-js/utils/json-tree"
import { createContext } from "svelte"

export interface JsonTreeViewOptions extends Partial<JsonNodePreviewOptions> {
  /** Whether to put quotes around the keys. */
  quotesOnKeys?: boolean | undefined
}

export const [useJsonTreeViewOptions, provideJsonTreeViewOptions] = createContext<() => JsonTreeViewOptions>()
