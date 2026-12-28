import type { ComponentProps } from "svelte"
import { Drawer } from "./drawer-parts.svelte"

export const DrawerActionTrigger = Drawer.CloseTrigger
export type DrawerActionTriggerProps = ComponentProps<typeof Drawer.CloseTrigger>

export const DrawerContext = Drawer.Context
export type DrawerContextProps = ComponentProps<typeof Drawer.Context>

export const useDrawer = Drawer.useMachine
export const useDrawerContext = Drawer.useContext
export type UseDrawerProps = Exclude<Parameters<typeof useDrawer>[0], () => unknown>
export type UseDrawerReturn = ReturnType<typeof useDrawer>
