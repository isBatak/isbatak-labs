import {
  ark,
  defineTrait,
  type HTMLArkProps,
  type PartComponent,
  type PolymorphicSlots,
  useFieldsetContext,
} from "@isbatak/ark-kit/vue"
import {
  type Component,
  computed,
  type ComputedRef,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  type PropType,
  provide,
  shallowRef,
} from "vue"

interface CheckboxGroupState {
  value: string[]
  full: boolean
  name?: string | undefined
  disabled?: boolean | undefined
  invalid?: boolean | undefined
  readOnly?: boolean | undefined
  toggle: (value: string) => void
}

const CheckboxGroupKey: InjectionKey<ComputedRef<CheckboxGroupState>> = Symbol("CheckboxGroup")

export const checkboxGroup = defineTrait<{ value?: string }>({
  name: "checkboxGroup",
  useInput: (props) => {
    const context = inject(CheckboxGroupKey, undefined)
    return () => {
      const { value } = props
      if (!context || value === undefined) return undefined
      const group = context.value
      const checked = group.value.includes(value)
      return {
        ids: undefined,
        checked,
        name: group.name,
        disabled: group.disabled || (group.full && !checked),
        invalid: group.invalid,
        readOnly: group.readOnly,
        onCheckedChange: () => group.toggle(value),
      }
    }
  },
})

export interface CheckboxGroupBaseProps extends Omit<HTMLArkProps<"div">, "value" | "defaultValue"> {
  /** The values of the checked checkboxes. */
  value?: string[] | undefined
  /** The values of the checked checkboxes, for `v-model`. */
  modelValue?: string[] | undefined
  /** The values checked at first, when `value` is not set. */
  defaultValue?: string[] | undefined
  /** Called with the new values when a checkbox changes. */
  onValueChange?: ((value: string[]) => void) | undefined
  "onUpdate:value"?: ((value: string[]) => void) | undefined
  "onUpdate:modelValue"?: ((value: string[]) => void) | undefined
  /** The name every checkbox submits under. */
  name?: string | undefined
  /** Disables every checkbox. */
  disabled?: boolean | undefined
  /** Marks every checkbox invalid. */
  invalid?: boolean | undefined
  /** Keeps people from changing any checkbox. */
  readOnly?: boolean | undefined
  /** How many can be checked. The others are disabled once it is reached. */
  maxSelectedValues?: number | undefined
}

export const CheckboxGroupBase = defineComponent({
  name: "CheckboxGroup",
  inheritAttrs: false,
  props: {
    value: Array as PropType<string[]>,
    modelValue: Array as PropType<string[]>,
    defaultValue: Array as PropType<string[]>,
    name: String,
    disabled: { type: Boolean, default: undefined },
    invalid: { type: Boolean, default: undefined },
    readOnly: { type: Boolean, default: undefined },
    maxSelectedValues: Number,
  },
  emits: ["valueChange", "update:value", "update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const fieldset = useFieldsetContext()
    const localValue = shallowRef(props.defaultValue ?? [])
    const value = computed(() => props.value ?? props.modelValue ?? localValue.value)

    function toggle(item: string) {
      const current = value.value
      const next = current.includes(item) ? current.filter((other) => other !== item) : [...current, item]
      localValue.value = next
      emit("valueChange", next)
      emit("update:value", next)
      emit("update:modelValue", next)
    }

    provide(
      CheckboxGroupKey,
      computed(() => ({
        value: value.value,
        full: value.value.length >= (props.maxSelectedValues ?? Number.POSITIVE_INFINITY),
        name: props.name,
        disabled: props.disabled ?? fieldset.value?.disabled,
        invalid: props.invalid ?? fieldset.value?.invalid,
        readOnly: props.readOnly,
        toggle,
      })),
    )
    return () => h(ark.div as Component, { role: "group", "data-checkbox-group": "", ...attrs }, slots)
  },
}) as unknown as PartComponent<CheckboxGroupBaseProps, PolymorphicSlots>
