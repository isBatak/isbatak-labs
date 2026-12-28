import { ark } from "@isbatak/ark-kit/solid"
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
import { usePresenceContext } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { menu } from "@isbatak/panda-ds/recipes"

import { CloseButton } from "../button/close-button"
import { Icon } from "../icon/icon"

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

export function MenuIndicator(props: MenuIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledMenuIndicator {...rest}>{props.children ?? <Icon name="chevron-down" />}</StyledMenuIndicator>
}

const StyledMenuBackdrop = withContext(ark.div, "backdrop")
export type MenuBackdropProps = ComponentProps<typeof StyledMenuBackdrop>

export function MenuBackdrop(props: MenuBackdropProps) {
  const presence = usePresenceContext()
  return (
    <Show when={presence && !presence.unmounted()}>
      <StyledMenuBackdrop {...presence?.getPresenceProps()} {...props} />
    </Show>
  )
}

export const MenuPositioner = withContext(Menu.Positioner, "positioner")
export type MenuPositionerProps = ComponentProps<typeof MenuPositioner>

export const MenuList = withContext(Menu.List, "list")
export type MenuListProps = ComponentProps<typeof MenuList>

const StyledMenuContent = withContext(Menu.Content, "content")
export type MenuContentProps = ComponentProps<typeof StyledMenuContent>

/** Holds its children in a `Menu.List`, which scrolls them. With `asChild` or `render`, add the list yourself. */
export function MenuContent(props: MenuContentProps) {
  const rest = omit(props, "children")
  return (
    <StyledMenuContent {...rest}>
      <Show when={props.asChild || props.render} fallback={<MenuList>{props.children}</MenuList>}>
        {props.children}
      </Show>
    </StyledMenuContent>
  )
}

const StyledMenuCloseTrigger = withContext(ark.button, "closeTrigger")
export type MenuCloseTriggerProps = ComponentProps<typeof StyledMenuCloseTrigger>

export function MenuCloseTrigger(props: MenuCloseTriggerProps) {
  const rest = omit(props, "onClick", "children")
  const menu = useMenuContext()
  const onClick = (event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
    if (typeof props.onClick === "function") props.onClick(event)
    if (event.defaultPrevented) return
    menu?.api().setOpen(false)
  }
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledMenuCloseTrigger
          asChild={(triggerProps) => <CloseButton {...triggerProps()} size="sm" />}
          onClick={onClick}
          {...rest}
        />
      }
    >
      <StyledMenuCloseTrigger type="button" aria-label="Close" onClick={onClick} {...rest}>
        {content()}
      </StyledMenuCloseTrigger>
    </Show>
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

export function MenuItemIndicator(props: MenuItemIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledMenuItemIndicator {...rest}>{props.children ?? <Icon name="check" />}</StyledMenuItemIndicator>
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
export type MenuContextProps = ComponentProps<typeof Menu.Context>

export const MenuItemContext = Menu.ItemContext
export type MenuItemContextProps = ComponentProps<typeof Menu.ItemContext>
