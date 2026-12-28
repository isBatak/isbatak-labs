import { ark, type HTMLArkProps } from "@isbatak/ark-kit/solid"
import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
import { mergeProps } from "@zag-js/solid"
import { createEffect, omit, untrack } from "solid-js"

import { Field } from "./field-parts"

export type FieldInputProps = HTMLArkProps<"input">

export function FieldInput(props: FieldInputProps) {
  const field = Field.useContext()
  return <ark.input {...mergeProps(() => field?.api().getInputProps() ?? {}, props)} />
}

export type FieldSelectProps = HTMLArkProps<"select">

export function FieldSelect(props: FieldSelectProps) {
  const field = Field.useContext()
  return <ark.select {...mergeProps(() => field?.api().getSelectProps() ?? {}, props)} />
}

export type FieldTextareaProps = HTMLArkProps<"textarea"> & {
  /** Grows with its content. */
  autoresize?: boolean | undefined
}

export function FieldTextarea(props: FieldTextareaProps) {
  let textarea!: HTMLTextAreaElement
  const field = Field.useContext()
  const rest = omit(props, "autoresize")
  createEffect(
    () => props.autoresize,
    (autoresize) => (autoresize ? autoresizeTextarea(textarea) : undefined),
  )
  return (
    <ark.textarea
      {...mergeProps(
        () => field?.api().getTextareaProps() ?? {},
        () => (props.autoresize ? { style: { resize: "none" } } : {}),
        rest,
      )}
      ref={[(node: HTMLTextAreaElement) => (textarea = node), untrack(() => props.ref)]}
    />
  )
}
