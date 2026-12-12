import { ark } from "@ark-ui/vue/factory"
import { Tabs } from "@ark-ui/vue/tabs"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { tabs } from "@isbatak/panda-ds/recipes"

const { withProvider, withContext } = createSlotRecipeContext(tabs)

export const TabsRoot = withProvider(Tabs.Root, "root")
export type TabsRootProps = ComponentProps<typeof TabsRoot>

export const TabsRootProvider = withProvider(Tabs.RootProvider, "root")
export type TabsRootProviderProps = ComponentProps<typeof TabsRootProvider>

export const TabsList = withContext(Tabs.List, "list")
export type TabsListProps = ComponentProps<typeof TabsList>

export const TabsTrigger = withContext(Tabs.Trigger, "trigger")
export type TabsTriggerProps = ComponentProps<typeof TabsTrigger>

export const TabsTriggerLabel = withContext(ark.span, "triggerLabel")
export type TabsTriggerLabelProps = ComponentProps<typeof TabsTriggerLabel>

export const TabsSeparator = withContext(ark.span, "separator", { defaultProps: { "aria-hidden": true } })
export type TabsSeparatorProps = ComponentProps<typeof TabsSeparator>

export const TabsContent = withContext(Tabs.Content, "content")
export type TabsContentProps = ComponentProps<typeof TabsContent>

export const TabsIndicator = withContext(Tabs.Indicator, "indicator")
export type TabsIndicatorProps = ComponentProps<typeof TabsIndicator>

export const TabsContext = Tabs.Context
export type TabsContextProps = Tabs.ContextProps
