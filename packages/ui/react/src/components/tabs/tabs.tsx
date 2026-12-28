"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { createParts, eachPresence, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/tabs"
import type { ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { tabs } from "@isbatak/panda-ds/recipes"

const Tabs = createParts(
  machine,
  {
    root: "div",
    list: "div",
    trigger: "button",
    content: "div",
    indicator: "span",
  },
  [
    locale,
    environment,
    eachPresence({ part: "content", present: (api, own) => api.value === own.value, immediate: true }),
  ],
)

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

export const useTabs = Tabs.useMachine
export const useTabsContext = Tabs.useContext
export type UseTabsReturn = ReturnType<typeof useTabs>
export type TabsContextProps = ComponentProps<typeof TabsContext>
