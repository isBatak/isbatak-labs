import type { ComponentProps } from "svelte"
import { ToggleGroup } from "./toggle-group-parts"

export { default as ToggleGroupRoot, type ToggleGroupRootProps } from "./toggle-group-root.svelte"
export {
  default as ToggleGroupRootProvider,
  type ToggleGroupRootProviderProps,
} from "./toggle-group-root-provider.svelte"
export { default as ToggleGroupItem, type ToggleGroupItemProps } from "./toggle-group-item.svelte"

export const ToggleGroupContext = ToggleGroup.Context
export type ToggleGroupContextProps = ComponentProps<typeof ToggleGroup.Context>

export const useToggleGroup = ToggleGroup.useMachine
export const useToggleGroupContext = ToggleGroup.useContext
export type UseToggleGroupReturn = ReturnType<typeof useToggleGroup>
