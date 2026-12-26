"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { usePresenceContext } from "@isbatak/ark-kit/react"
import type { ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { menu } from "@isbatak/panda-ds/recipes"

import { CloseButton } from "../button/close-button"
import { Icon } from "../icon/icon"
import {
  Menu,
  MenuCheckboxItemBase,
  MenuItemBase,
  MenuItemGroupBase,
  MenuRadioItemBase,
  MenuRadioItemGroupBase,
  MenuRootBase,
  MenuRootProviderBase,
  useMenuContext,
} from "./menu-parts"

const { withRootProvider, withContext } = createSlotRecipeContext(menu)

export const MenuRoot = withRootProvider(MenuRootBase)
export type MenuRootProps = ComponentProps<typeof MenuRoot>

export const MenuRootProvider = withRootProvider(MenuRootProviderBase)
export type MenuRootProviderProps = ComponentProps<typeof MenuRootProvider>

export const MenuTrigger = Menu.Trigger
export type MenuTriggerProps = ComponentProps<typeof MenuTrigger>

export const MenuContextTrigger = withContext(Menu.ContextTrigger, "contextTrigger")
export type MenuContextTriggerProps = ComponentProps<typeof MenuContextTrigger>

const StyledMenuIndicator = withContext(Menu.Indicator, "indicator")
export type MenuIndicatorProps = ComponentProps<typeof StyledMenuIndicator>

export function MenuIndicator({ children, ...props }: MenuIndicatorProps) {
  return <StyledMenuIndicator {...props}>{children ?? <Icon name="chevron-down" />}</StyledMenuIndicator>
}

const StyledMenuBackdrop = withContext(ark.div, "backdrop")
export type MenuBackdropProps = ComponentProps<typeof StyledMenuBackdrop>

export function MenuBackdrop(props: MenuBackdropProps) {
  const presence = usePresenceContext()
  if (!presence || presence.unmounted) return null
  return <StyledMenuBackdrop {...presence.getPresenceProps()} {...props} />
}

export const MenuPositioner = withContext(Menu.Positioner, "positioner")
export type MenuPositionerProps = ComponentProps<typeof MenuPositioner>

export const MenuList = withContext(Menu.List, "list")
export type MenuListProps = ComponentProps<typeof MenuList>

const StyledMenuContent = withContext(Menu.Content, "content")
export type MenuContentProps = ComponentProps<typeof StyledMenuContent>

/** Holds its children in a `Menu.List`, which scrolls them. With `asChild` or `render`, add the list yourself. */
export function MenuContent({ children, ...props }: MenuContentProps) {
  const own = props.asChild || props.render
  return <StyledMenuContent {...props}>{own ? children : <MenuList>{children}</MenuList>}</StyledMenuContent>
}

const StyledMenuCloseTrigger = withContext(ark.button, "closeTrigger")
export type MenuCloseTriggerProps = ComponentProps<typeof StyledMenuCloseTrigger>

export function MenuCloseTrigger({ onClick, children, ...props }: MenuCloseTriggerProps) {
  const menu = useMenuContext()
  const handleClick: MenuCloseTriggerProps["onClick"] = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    menu?.api.setOpen(false)
  }
  if (children) {
    return (
      <StyledMenuCloseTrigger type="button" aria-label="Close" onClick={handleClick} {...props}>
        {children}
      </StyledMenuCloseTrigger>
    )
  }
  return (
    <StyledMenuCloseTrigger asChild onClick={handleClick} {...props}>
      <CloseButton size="sm" />
    </StyledMenuCloseTrigger>
  )
}

export const MenuArrow = withContext(Menu.Arrow, "arrow")
export type MenuArrowProps = ComponentProps<typeof MenuArrow>

export const MenuArrowTip = withContext(Menu.ArrowTip, "arrowTip")
export type MenuArrowTipProps = ComponentProps<typeof MenuArrowTip>

export const MenuItem = withContext(MenuItemBase, "item")
export type MenuItemProps = ComponentProps<typeof MenuItem>

export const MenuItemText = withContext(Menu.ItemText, "itemText")
export type MenuItemTextProps = ComponentProps<typeof MenuItemText>

export const MenuItemCommand = withContext(ark.kbd, "itemCommand")
export type MenuItemCommandProps = ComponentProps<typeof MenuItemCommand>

export const MenuItemGroup = withContext(MenuItemGroupBase, "itemGroup")
export type MenuItemGroupProps = ComponentProps<typeof MenuItemGroup>

export const MenuItemGroupLabel = withContext(Menu.ItemGroupLabel, "itemGroupLabel")
export type MenuItemGroupLabelProps = ComponentProps<typeof MenuItemGroupLabel>

const StyledMenuItemIndicator = withContext(Menu.ItemIndicator, "itemIndicator")
export type MenuItemIndicatorProps = ComponentProps<typeof StyledMenuItemIndicator>

export function MenuItemIndicator({ children, ...props }: MenuItemIndicatorProps) {
  return <StyledMenuItemIndicator {...props}>{children ?? <Icon name="check" />}</StyledMenuItemIndicator>
}

export const MenuCheckboxItem = withContext(MenuCheckboxItemBase, "item")
export type MenuCheckboxItemProps = ComponentProps<typeof MenuCheckboxItem>

export const MenuRadioItemGroup = withContext(MenuRadioItemGroupBase, "itemGroup")
export type MenuRadioItemGroupProps = ComponentProps<typeof MenuRadioItemGroup>

export const MenuRadioItem = withContext(MenuRadioItemBase, "item")
export type MenuRadioItemProps = ComponentProps<typeof MenuRadioItem>

export const MenuTriggerItem = withContext(Menu.TriggerItem, "triggerItem")
export type MenuTriggerItemProps = ComponentProps<typeof MenuTriggerItem>

export const MenuSeparator = withContext(Menu.Separator, "separator")
export type MenuSeparatorProps = ComponentProps<typeof MenuSeparator>

export const MenuContext = Menu.Context
export type MenuContextProps = ComponentProps<typeof MenuContext>

export const MenuItemContext = Menu.ItemContext
export type MenuItemContextProps = ComponentProps<typeof MenuItemContext>
