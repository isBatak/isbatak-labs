"use client"

import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { mergeProps } from "@zag-js/react"
import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
import { type Ref, useEffect, useImperativeHandle, useRef } from "react"

import { Field } from "./field-parts"

export interface FieldInputProps extends HTMLArkProps<"input"> {
  ref?: Ref<HTMLInputElement> | undefined
}

export function FieldInput(props: FieldInputProps) {
  const field = Field.useContext()
  return <ark.input {...mergeProps(field?.api.getInputProps() ?? {}, props)} />
}

export interface FieldSelectProps extends HTMLArkProps<"select"> {
  ref?: Ref<HTMLSelectElement> | undefined
}

export function FieldSelect(props: FieldSelectProps) {
  const field = Field.useContext()
  return <ark.select {...mergeProps(field?.api.getSelectProps() ?? {}, props)} />
}

export interface FieldTextareaProps extends HTMLArkProps<"textarea"> {
  /** Grows with its content. */
  autoresize?: boolean | undefined
  ref?: Ref<HTMLTextAreaElement> | undefined
}

export function FieldTextarea({ autoresize, ref, ...props }: FieldTextareaProps) {
  const field = Field.useContext()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => textareaRef.current!, [])
  useEffect(() => (autoresize ? autoresizeTextarea(textareaRef.current) : undefined), [autoresize])
  const style = autoresize ? { resize: "none" as const } : {}
  return <ark.textarea {...mergeProps(field?.api.getTextareaProps() ?? {}, { style }, props)} ref={textareaRef} />
}
