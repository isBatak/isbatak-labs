import type { ComponentProps } from "svelte"
import { Menubar } from "./menubar-parts"

export { default as MenubarRoot, type MenubarRootProps } from "./menubar-root.svelte"
export { default as MenubarRootProvider, type MenubarRootProviderProps } from "./menubar-root-provider.svelte"
export { default as MenubarTrigger, type MenubarTriggerProps } from "./menubar-trigger.svelte"

export const MenubarContext = Menubar.Context
export type MenubarContextProps = ComponentProps<typeof Menubar.Context>

export const useMenubar = Menubar.useMachine
export const useMenubarContext = Menubar.useContext
export type UseMenubarProps = Exclude<Parameters<typeof useMenubar>[0], () => unknown>
export type UseMenubarReturn = ReturnType<typeof useMenubar>
