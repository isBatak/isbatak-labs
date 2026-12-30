import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/toolbar"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { toolbar } from "@isbatak/panda-ds/recipes"

const Toolbar = createParts(
  definePrimitive({
    ...machine,
    groupProps: ["value", "disabled"] as const,
    linkProps: ["value"] as const,
    inputProps: machine.itemProps,
  }),
  {
    root: "div",
    group: "div",
    separator: "div",
    item: "button",
    link: "a",
    input: "input",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(toolbar)

export const ToolbarRoot = withProvider(Toolbar.Root, "root")
export type ToolbarRootProps = ComponentProps<typeof ToolbarRoot>

export const ToolbarRootProvider = withProvider(Toolbar.RootProvider, "root")
export type ToolbarRootProviderProps = ComponentProps<typeof ToolbarRootProvider>

export const ToolbarGroup = withContext(Toolbar.Group, "group")
export type ToolbarGroupProps = ComponentProps<typeof ToolbarGroup>

export const ToolbarSeparator = withContext(Toolbar.Separator, "separator")
export type ToolbarSeparatorProps = ComponentProps<typeof ToolbarSeparator>

export const ToolbarItem = withContext(Toolbar.Item, "item")
export type ToolbarItemProps = ComponentProps<typeof ToolbarItem>

export const ToolbarLink = withContext(Toolbar.Link, "link")
export type ToolbarLinkProps = ComponentProps<typeof ToolbarLink>

export const ToolbarInput = withContext(Toolbar.Input, "input")
export type ToolbarInputProps = ComponentProps<typeof ToolbarInput>

export const ToolbarContext = Toolbar.Context
export type ToolbarContextProps = ComponentProps<typeof ToolbarContext>

export const useToolbar = Toolbar.useMachine
export const useToolbarContext = Toolbar.useContext
export type UseToolbarProps = NonNullable<Parameters<typeof useToolbar>[0]>
export type UseToolbarReturn = ReturnType<typeof useToolbar>
