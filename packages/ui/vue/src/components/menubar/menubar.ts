import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { menubar } from "@isbatak/panda-ds/recipes"

import { Menu } from "../menu/menu-parts"
import { Menubar } from "./menubar-parts"

const { withProvider, withContext } = createSlotRecipeContext(menubar)

export const MenubarRoot = withProvider(Menubar.Root, "root")
export type MenubarRootProps = ComponentProps<typeof MenubarRoot>

export const MenubarRootProvider = withProvider(Menubar.RootProvider, "root")
export type MenubarRootProviderProps = ComponentProps<typeof MenubarRootProvider>

export const MenubarTrigger = withContext(Menu.Trigger, "trigger")
export type MenubarTriggerProps = ComponentProps<typeof MenubarTrigger>

export const MenubarContext = Menubar.Context
export type MenubarContextProps = ComponentProps<typeof MenubarContext>
