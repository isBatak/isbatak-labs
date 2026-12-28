"use client"

import { splitProps } from "@isbatak/panda-ds/helpers"
import {
  createParts,
  definePrimitive,
  defineTrait,
  environment,
  locale,
  presence,
  useSubmenu,
} from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/menu"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type ComponentProps, createContext, useContext, useEffect, useId, useMemo } from "react"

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

const menubar = defineTrait({
  name: "menubar",
  useInput: (): Pick<machine.Props, "menubar"> => {
    const menubar = useMenubarContext()
    const isSubmenu = useContext(InsideMenuContext)
    return { menubar: isSubmenu ? undefined : menubar?.api.getMenuContext() }
  },
  provide: (children) => <InsideMenuContext.Provider value>{children}</InsideMenuContext.Provider>,
})

const InsideMenuContext = createContext(false)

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
  const parts = useSubmenu(Menu.useContext(), props.value)
  return <Menu.RootProvider parts={parts} {...props} />
}

function Submenu({ controller: _controller, ...props }: MenuRootBaseProps) {
  const [own, rest] = splitProps(props, machine.props)
  return <SubmenuProvider {...rest} value={Menu.useMachine(own)} />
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

export function MenuItemBase({ onSelect, ...props }: MenuItemBaseProps) {
  const { api } = Menu.useContext()!
  const { id } = api.getItemState(props)
  useEffect(() => api.addItemListener({ id, onSelect }), [id, onSelect])
  return <Menu.Item {...props} />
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
  const id = useId()
  return <Menu.ItemGroup {...props} id={props.id ?? id} />
}

export function MenuRadioItemGroupBase({ value, onValueChange, ...props }: MenuItemGroupBaseProps & RadioGroupState) {
  const group = useMemo(() => ({ value, onValueChange }), [value, onValueChange])
  return (
    <RadioGroupContext.Provider value={group}>
      <MenuItemGroupBase {...props} />
    </RadioGroupContext.Provider>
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
