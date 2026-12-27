import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/toggle-group"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { toggleGroup } from "@isbatak/panda-ds/recipes"

const ToggleGroup = createParts(machine, { root: "div", item: "button" }, [locale, environment])

const { withProvider, withContext } = createSlotRecipeContext(toggleGroup)

export const ToggleGroupRoot = withProvider(ToggleGroup.Root, "root")
export type ToggleGroupRootProps = ComponentProps<typeof ToggleGroupRoot>

export const ToggleGroupRootProvider = withProvider(ToggleGroup.RootProvider, "root")
export type ToggleGroupRootProviderProps = ComponentProps<typeof ToggleGroupRootProvider>

export const ToggleGroupItem = withContext(ToggleGroup.Item, "item")
export type ToggleGroupItemProps = ComponentProps<typeof ToggleGroupItem>

export const ToggleGroupContext = ToggleGroup.Context
export type ToggleGroupContextProps = ComponentProps<typeof ToggleGroup.Context>

export const useToggleGroup = ToggleGroup.useMachine
export const useToggleGroupContext = ToggleGroup.useContext
export type UseToggleGroupReturn = ReturnType<typeof useToggleGroup>
