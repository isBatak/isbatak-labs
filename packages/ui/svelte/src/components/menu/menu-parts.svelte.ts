import {
  createParts,
  definePrimitive,
  defineTrait,
  environment,
  locale,
  presence,
  useSubmenu,
} from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/menu"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type ComponentProps, getContext, setContext, untrack } from "svelte"
import { labelFromGroup } from "../collection/collection-types"
import { Menubar } from "../menubar/menubar-parts"

type OptionProps = Pick<machine.OptionItemProps, "checked" | "onCheckedChange" | "type">

interface ItemOwnProps extends machine.ItemProps, Partial<OptionProps> {
  /** Called when the item is picked. */
  onSelect?: (() => void) | undefined
}

const isOption = (props: ItemOwnProps): props is ItemOwnProps & OptionProps => props.type !== undefined

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return {
    ...api,
    getItemProps: (props: ItemOwnProps) => (isOption(props) ? api.getOptionItemProps(props) : api.getItemProps(props)),
    getItemState: (props: ItemOwnProps): machine.ItemState & { checked?: boolean } =>
      isOption(props) ? api.getOptionItemState(props) : api.getItemState(props),
  }
}

const InsideMenuKey = Symbol("InsideMenu")

const menubar = defineTrait({
  name: "menubar",
  useInput: () => {
    const menubar = Menubar.useContext()
    const isSubmenu = getContext<boolean | undefined>(InsideMenuKey)
    return (): Pick<machine.Props, "menubar"> => ({
      menubar: isSubmenu ? undefined : menubar?.api.getMenuContext(),
    })
  },
  useScope: () => {
    setContext(InsideMenuKey, true)
  },
})

/** A menu inside another one becomes its submenu. */
const submenu = defineTrait({
  name: "submenu",
  useScope: (ctx) => useSubmenu(ctx.parent, ctx).triggerItem,
  part: (part, { state }) => (part === "triggerItem" && typeof state === "object" ? state : undefined),
})

const itemSelect = defineTrait({
  name: "itemSelect",
  part: (part, ctx) => {
    if (part !== "item") return undefined
    const id = $derived<string>(ctx.api.getItemState(ctx.props).id)
    $effect(() => {
      const listener = { id, onSelect: () => ctx.props.onSelect?.() }
      return untrack(() => ctx.api.addItemListener(listener))
    })
    return undefined
  },
})

const fromItem = { from: "item", props: [], fallback: {} } as const

export const Menu = createParts(
  definePrimitive({ ...machine, connect }),
  {
    trigger: { tag: "button", props: ["value"] },
    contextTrigger: { tag: "button", props: ["value"] },
    indicator: "div",
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
    item: { tag: "div", scope: true, props: [...machine.optionItemProps, "onSelect"] },
    itemText: { tag: "div", ...fromItem },
    itemIndicator: { tag: "div", ...fromItem },
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    triggerItem: "div",
    separator: "hr",
    list: "div",
  },
  [
    locale,
    environment,
    menubar,
    submenu,
    itemSelect,
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

export type MenuItemPartProps = Omit<ComponentProps<typeof Menu.Item>, keyof OptionProps | "onSelect">

export interface MenuValueChangeDetails {
  value: string
}

interface MenuRadioGroup {
  readonly value: string | undefined
  pick: (value: string) => void
}

const RadioGroupKey = Symbol("MenuRadioItemGroup")

export const provideMenuRadioGroup = (group: MenuRadioGroup) => setContext(RadioGroupKey, group)

export const useMenuRadioGroup = () => getContext<MenuRadioGroup | undefined>(RadioGroupKey)
