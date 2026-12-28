import type { ComponentProps } from "svelte"
import { Tabs } from "./tabs-parts"

export { default as TabsRoot, type TabsRootProps } from "./tabs-root.svelte"
export { default as TabsRootProvider, type TabsRootProviderProps } from "./tabs-root-provider.svelte"
export { default as TabsList, type TabsListProps } from "./tabs-list.svelte"
export { default as TabsTrigger, type TabsTriggerProps } from "./tabs-trigger.svelte"
export { default as TabsTriggerLabel, type TabsTriggerLabelProps } from "./tabs-trigger-label.svelte"
export { default as TabsSeparator, type TabsSeparatorProps } from "./tabs-separator.svelte"
export { default as TabsContent, type TabsContentProps } from "./tabs-content.svelte"
export { default as TabsIndicator, type TabsIndicatorProps } from "./tabs-indicator.svelte"

export const TabsContext = Tabs.Context
export type TabsContextProps = ComponentProps<typeof Tabs.Context>

export const useTabs = Tabs.useMachine
export const useTabsContext = Tabs.useContext
export type UseTabsReturn = ReturnType<typeof useTabs>
