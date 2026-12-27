import { ark, type HTMLArkProps, type PartComponent, type PolymorphicSlots } from "@isbatak/ark-kit/vue"
import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
import { type Component, type ComponentPublicInstance, defineComponent, h, mergeProps, shallowRef, watch } from "vue"

import { elementOf } from "../../utils/element-of"
import { Field } from "./field-parts"

interface ModelValueProps {
  modelValue?: string | number | undefined
  "onUpdate:modelValue"?: ((value: string) => void) | undefined
}

type ControlListener = (event: Event) => void

function useModel(props: { modelValue?: unknown }, emit: (event: "update:modelValue", value: string) => void) {
  const onInput: ControlListener = (event) => emit("update:modelValue", (event.target as HTMLInputElement).value)
  return () => (props.modelValue === undefined ? { onInput } : { value: props.modelValue, onInput })
}

export type FieldInputProps = HTMLArkProps<"input"> & ModelValueProps

export const FieldInput = defineComponent({
  name: "FieldInput",
  inheritAttrs: false,
  props: { modelValue: null },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const field = Field.useContext()
    const model = useModel(props, emit)
    return () => h(ark.input as Component, mergeProps(field?.api.value.getInputProps() ?? {}, model(), attrs), slots)
  },
}) as unknown as PartComponent<FieldInputProps, PolymorphicSlots>

export type FieldSelectProps = HTMLArkProps<"select"> & ModelValueProps

export const FieldSelect = defineComponent({
  name: "FieldSelect",
  inheritAttrs: false,
  props: { modelValue: null },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const field = Field.useContext()
    const model = useModel(props, emit)
    return () => h(ark.select as Component, mergeProps(field?.api.value.getSelectProps() ?? {}, model(), attrs), slots)
  },
}) as unknown as PartComponent<FieldSelectProps, PolymorphicSlots>

export type FieldTextareaProps = HTMLArkProps<"textarea"> &
  ModelValueProps & {
    /** Grows with its content. */
    autoresize?: boolean | undefined
  }

export const FieldTextarea = defineComponent({
  name: "FieldTextarea",
  inheritAttrs: false,
  props: { modelValue: null, autoresize: Boolean },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const field = Field.useContext()
    const model = useModel(props, emit)
    const textarea = shallowRef<HTMLElement | null>(null)
    const ref = (target: Element | ComponentPublicInstance | null) => {
      textarea.value = elementOf(target)
    }

    watch(
      () => (props.autoresize ? textarea.value : null),
      (node, _, onCleanup) => {
        const stop = node && autoresizeTextarea(node as HTMLTextAreaElement)
        if (stop) onCleanup(stop)
      },
      { flush: "post" },
    )

    return () =>
      h(
        ark.textarea as Component,
        mergeProps(
          field?.api.value.getTextareaProps() ?? {},
          model(),
          props.autoresize ? { style: { resize: "none" } } : {},
          attrs,
          { ref },
        ),
        slots,
      )
  },
}) as unknown as PartComponent<FieldTextareaProps, PolymorphicSlots>
