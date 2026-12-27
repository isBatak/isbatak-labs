export interface ModelValueProps {
  modelValue?: string | number | undefined
  "onUpdate:modelValue"?: ((value: string) => void) | undefined
}

/** `v-model` on a component that renders a text control. */
export function useModelValue(
  props: { modelValue?: unknown },
  emit: (event: "update:modelValue", value: string) => void,
) {
  const onInput = (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).value)
  return () => (props.modelValue === undefined ? { onInput } : { value: props.modelValue, onInput })
}
