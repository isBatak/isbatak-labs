import { createParts, environment, locale, mount } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/collapsible"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { collapsible } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"

const Collapsible = createParts(machine, { root: "div", trigger: "button", content: "div", indicator: "span" }, [
  locale,
  environment,
  mount({ part: "content", visible: (api) => api.visible }),
])

const { withProvider, withContext } = createSlotRecipeContext(collapsible)

export const CollapsibleRoot = withProvider(Collapsible.Root, "root")
export type CollapsibleRootProps = ComponentProps<typeof CollapsibleRoot>

export const CollapsibleRootProvider = withProvider(Collapsible.RootProvider, "root")
export type CollapsibleRootProviderProps = ComponentProps<typeof CollapsibleRootProvider>

export const CollapsibleTrigger = withContext(Collapsible.Trigger, "trigger")
export type CollapsibleTriggerProps = ComponentProps<typeof CollapsibleTrigger>

export const CollapsibleContent = withContext(Collapsible.Content, "content")
export type CollapsibleContentProps = ComponentProps<typeof CollapsibleContent>

const StyledCollapsibleIndicator = withContext(Collapsible.Indicator, "indicator")
export type CollapsibleIndicatorProps = ComponentProps<typeof StyledCollapsibleIndicator>

export function CollapsibleIndicator(props: CollapsibleIndicatorProps) {
  const rest = omit(props, "children")
  return (
    <StyledCollapsibleIndicator {...rest}>{props.children ?? <Icon name="chevron-down" />}</StyledCollapsibleIndicator>
  )
}

export const CollapsibleContext = Collapsible.Context
export type CollapsibleContextProps = ComponentProps<typeof Collapsible.Context>

export const useCollapsible = Collapsible.useMachine
export const useCollapsibleContext = Collapsible.useContext
export type UseCollapsibleReturn = ReturnType<typeof useCollapsible>
