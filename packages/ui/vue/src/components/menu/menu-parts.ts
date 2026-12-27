import {
  createParts,
  definePrimitive,
  defineTrait,
  environment,
  locale,
  type PartComponent,
  type PolymorphicSlots,
  presence,
  type Scope,
  useSubmenu,
} from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/menu"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import {
  type Component,
  computed,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  mergeProps,
  onMounted,
  provide,
  watch,
} from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"
import { useMenubarContext } from "../menubar/menubar-parts"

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

const InsideMenuKey: InjectionKey<boolean> = Symbol("InsideMenu")

const menubar = defineTrait({
  name: "menubar",
  useInput: () => {
    const menubar = useMenubarContext()
    const isSubmenu = inject(InsideMenuKey, false)
    return (): Pick<machine.Props, "menubar"> => ({
      menubar: isSubmenu ? undefined : menubar?.api.value.getMenuContext(),
    })
  },
  useScope: () => provide(InsideMenuKey, true),
})

/** A menu inside another one becomes its submenu. */
const submenu = defineTrait({
  name: "submenu",
  useScope: ({ parent, api, service }) => useSubmenu(parent, { api, service } satisfies Scope).triggerItem,
  part: (part, { state }) => {
    if (part === "triggerItem" && typeof state === "object") return state
  },
})

const itemSelect = defineTrait({
  name: "itemSelect",
  part: (part, { api, props }) => {
    if (part !== "item") return
    const id = computed<string>(() => api.value.getItemState(props.value).id)
    onMounted(() =>
      watch(
        id,
        (id, _previous, onCleanup) => {
          const stop = api.value.addItemListener({ id, onSelect: () => props.value.onSelect?.() })
          if (stop) onCleanup(stop)
        },
        { immediate: true, flush: "post" },
      ),
    )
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

export const useMenu = Menu.useMachine
export const useMenuContext = Menu.useContext
export type UseMenuProps = NonNullable<Parameters<typeof useMenu>[0]>
export type UseMenuReturn = ReturnType<typeof useMenu>

type MenuItemPartProps = Omit<ComponentProps<typeof Menu.Item>, keyof OptionProps | "onSelect">

export const MenuItemBase = Menu.Item as unknown as PartComponent<
  MenuItemPartProps & Pick<ItemOwnProps, "onSelect">,
  PolymorphicSlots
>

export interface MenuCheckboxItemBaseProps extends MenuItemPartProps {
  /** Whether the item is checked. */
  checked: boolean
  /** Called with the new checked state when the item is picked. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
  "onUpdate:checked"?: ((checked: boolean) => void) | undefined
}

export const MenuCheckboxItemBase = defineComponent({
  name: "MenuCheckboxItemBase",
  inheritAttrs: false,
  emits: ["update:checked"],
  setup(_, { attrs, emit, slots }) {
    const onCheckedChange = (checked: boolean) => emit("update:checked", checked)
    return () => h(Menu.Item as Component, mergeProps(attrs, { type: "checkbox", onCheckedChange }), slots)
  },
}) as unknown as PartComponent<MenuCheckboxItemBaseProps, PolymorphicSlots>

export interface MenuValueChangeDetails {
  value: string
}

export const MenuItemGroupBase = withGeneratedId(Menu.ItemGroup, "MenuItemGroupBase")
export type MenuItemGroupBaseProps = ComponentProps<typeof MenuItemGroupBase>

interface RadioGroup {
  value: () => string | undefined
  pick: (value: string) => void
}

const RadioGroupKey: InjectionKey<RadioGroup> = Symbol("MenuRadioItemGroup")

interface RadioGroupProps {
  value?: string | undefined
  modelValue?: string | undefined
  onValueChange?: ((details: MenuValueChangeDetails) => void) | undefined
  "onUpdate:modelValue"?: ((value: string) => void) | undefined
  "onUpdate:value"?: ((value: string) => void) | undefined
}

export const MenuRadioItemGroupBase = defineComponent({
  name: "MenuRadioItemGroupBase",
  inheritAttrs: false,
  props: { value: String, modelValue: String },
  emits: ["valueChange", "update:modelValue", "update:value"],
  setup(props, { attrs, emit, slots }) {
    provide(RadioGroupKey, {
      value: () => props.value ?? props.modelValue,
      pick: (value) => {
        emit("valueChange", { value })
        emit("update:modelValue", value)
        emit("update:value", value)
      },
    })
    return () => h(MenuItemGroupBase as Component, attrs, slots)
  },
}) as unknown as PartComponent<Omit<MenuItemGroupBaseProps, keyof RadioGroupProps> & RadioGroupProps, PolymorphicSlots>

export const MenuRadioItemBase = defineComponent({
  name: "MenuRadioItemBase",
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { attrs, slots }) {
    const group = inject(RadioGroupKey, undefined)
    return () =>
      h(
        Menu.Item as Component,
        {
          ...attrs,
          value: props.value,
          type: "radio",
          checked: group?.value() === props.value,
          onCheckedChange: () => group?.pick(props.value),
        },
        slots,
      )
  },
}) as unknown as PartComponent<MenuItemPartProps, PolymorphicSlots>
