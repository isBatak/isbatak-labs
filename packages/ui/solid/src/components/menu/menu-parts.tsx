import {
  createParts,
  definePrimitive,
  defineTrait,
  environment,
  locale,
  presence,
  useSubmenu,
} from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/menu"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { ComponentProps } from "@solidjs/web"
import { createContext, createEffect, createMemo, createUniqueId, omit, untrack, useContext } from "solid-js"

import { labelFromGroup } from "../collection/collection-types"
import { useMenubarContext } from "../menubar/menubar-parts"

type OptionProps = Pick<machine.OptionItemProps, "checked" | "onCheckedChange" | "type">
type ItemOwnProps = machine.ItemProps & Partial<OptionProps>

const isOption = (props: ItemOwnProps): props is machine.ItemProps & OptionProps => props.type !== undefined

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return {
    ...api,
    getItemProps: (props: ItemOwnProps) => (isOption(props) ? api.getOptionItemProps(props) : api.getItemProps(props)),
    getItemState: (props: ItemOwnProps): machine.ItemState & { checked?: boolean } =>
      isOption(props) ? api.getOptionItemState(props) : api.getItemState(props),
  }
}

const InsideMenuContext = createContext(false)

const menubar = defineTrait({
  name: "menubar",
  useInput: () => {
    const menubar = useMenubarContext()
    const isSubmenu = useContext(InsideMenuContext)
    return (): Pick<machine.Props, "menubar"> => ({
      menubar: isSubmenu ? undefined : menubar?.api().getMenuContext(),
    })
  },
  provide: (children) => <InsideMenuContext value={true}>{children()}</InsideMenuContext>,
})

const fromItem = { from: "item", props: [], fallback: {} } as const

export const Menu = createParts(
  definePrimitive({ ...machine, itemProps: machine.optionItemProps, connect }),
  {
    trigger: { tag: "button", props: ["value"] },
    contextTrigger: { tag: "button", props: ["value"] },
    indicator: "div",
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
    item: { tag: "div", scope: true },
    itemText: { tag: "div", ...fromItem },
    itemIndicator: { tag: "div", ...fromItem },
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    triggerItem: "div",
    separator: "hr",
    list: "div",
  },
  [locale, environment, menubar, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)

export const useMenu = Menu.useMachine
export const useMenuContext = Menu.useContext
export type UseMenuProps = NonNullable<Parameters<typeof useMenu>[0]>
export type UseMenuReturn = ReturnType<typeof useMenu>

type MenuRootBaseProps = ComponentProps<typeof Menu.Root>
type MenuRootProviderBaseProps = ComponentProps<typeof Menu.RootProvider>

function SubmenuProvider(props: MenuRootProviderBaseProps) {
  const parts = useSubmenu(
    Menu.useContext(),
    untrack(() => props.value),
  )
  return <Menu.RootProvider parts={parts} {...props} />
}

function Submenu(props: MenuRootBaseProps) {
  const rest = omit(props, "controller", ...machine.props)
  const menu = Menu.useMachine(() => props)
  return <SubmenuProvider {...rest} value={menu} />
}

/** A menu inside another one becomes its submenu. */
export function MenuRootBase(props: MenuRootBaseProps) {
  return Menu.useContext() ? <Submenu {...props} /> : <Menu.Root {...props} />
}

export function MenuRootProviderBase(props: MenuRootProviderBaseProps) {
  return Menu.useContext() ? <SubmenuProvider {...props} /> : <Menu.RootProvider {...props} />
}

type MenuItemPartProps = Omit<ComponentProps<typeof Menu.Item>, keyof OptionProps | "onSelect">

export interface MenuItemBaseProps extends MenuItemPartProps {
  /** Called when the item is picked. */
  onSelect?: (() => void) | undefined
}

export function MenuItemBase(props: MenuItemBaseProps) {
  const { api } = Menu.useContext()!
  const rest = omit(props, "onSelect")
  const id = createMemo(() => api().getItemState(rest).id)
  createEffect(id, (id) => untrack(api).addItemListener({ id, onSelect: () => props.onSelect?.() }))
  return <Menu.Item {...rest} />
}

export interface MenuCheckboxItemBaseProps extends MenuItemPartProps {
  /** Whether the item is checked. */
  checked: boolean
  /** Called with the new checked state when the item is picked. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
}

export function MenuCheckboxItemBase(props: MenuCheckboxItemBaseProps) {
  return <Menu.Item {...props} type="checkbox" />
}

export interface MenuValueChangeDetails {
  value: string
}

interface RadioGroupState {
  value?: string | undefined
  onValueChange?: ((details: MenuValueChangeDetails) => void) | undefined
}

const RadioGroupContext = createContext<RadioGroupState>({})

export type MenuItemGroupBaseProps = Omit<ComponentProps<typeof Menu.ItemGroup>, "id"> & { id?: string | undefined }

export function MenuItemGroupBase(props: MenuItemGroupBaseProps) {
  const id = createUniqueId()
  return <Menu.ItemGroup {...props} id={props.id ?? id} />
}

export function MenuRadioItemGroupBase(props: MenuItemGroupBaseProps & RadioGroupState) {
  const rest = omit(props, "value", "onValueChange")
  return (
    <RadioGroupContext value={props}>
      <MenuItemGroupBase {...rest} />
    </RadioGroupContext>
  )
}

export function MenuRadioItemBase(props: MenuItemPartProps) {
  const group = useContext(RadioGroupContext)
  return (
    <Menu.Item
      {...props}
      type="radio"
      checked={group.value === props.value}
      onCheckedChange={() => group.onValueChange?.({ value: props.value })}
    />
  )
}
