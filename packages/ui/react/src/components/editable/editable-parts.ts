"use client"

import {
  createParts,
  definePrimitive,
  useFieldContext,
  useFieldsetContext,
  useLocaleContext,
  useEnvironmentContext,
} from "@isbatak/ark-kit/react"
import { createAnatomy } from "@zag-js/utils/anatomy"
import { dataAttr } from "@zag-js/dom-query"
import { createSplitProps } from "@zag-js/utils/object"
import * as machine from "@zag-js/editable"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type ComponentProps, createElement, useState } from "react"

const parts = createAnatomy("editable")
  .parts(
    "root",
    "label",
    "area",
    "preview",
    "input",
    "hiddenInput",
    "control",
    "editTrigger",
    "submitTrigger",
    "cancelTrigger",
  )
  .build()

interface TextProps {
  /** The name `Editable.HiddenInput` submits the saved text under. */
  name?: string | undefined
  /** The id of the form `Editable.HiddenInput` belongs to. */
  form?: string | undefined
  /** The text shown while the value is empty. */
  placeholder?: string | undefined
  /** Keeps people from starting an edit. */
  readOnly?: boolean | undefined
  /** Marks the text invalid. */
  invalid?: boolean | undefined
  /** Marks the input required. */
  required?: boolean | undefined
  /** How many characters the input takes. */
  maxLength?: number | undefined
}

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  const { scope, prop } = service
  const text = prop as unknown as <K extends keyof TextProps>(key: K) => TextProps[K]
  const value = prop("getValueText")("")
  const disabled = !!prop("disabled")
  const empty = value === ""
  const state = {
    "data-disabled": dataAttr(disabled),
    "data-invalid": dataAttr(text("invalid")),
    "data-readonly": dataAttr(text("readOnly")),
    "data-placeholder-shown": dataAttr(empty),
    "data-focus": dataAttr(api.editing),
  }
  return {
    ...api,
    /** The committed text. */
    value,
    empty,
    getRootProps: () => normalize.element({ ...parts.root.attrs(scope.id), ...state, dir: prop("dir") }),
    getAreaProps: () => normalize.element({ ...parts.area.attrs(scope.id), ...state, dir: prop("dir") }),
    getControlProps: () => normalize.element({ ...parts.control.attrs(scope.id), dir: prop("dir") }),
    getLabelProps: () =>
      normalize.label({
        ...parts.label.attrs(scope.id),
        ...state,
        dir: prop("dir"),
        htmlFor: api.getInputProps().id,
        onClick: () => {
          if (!api.editing) api.edit()
        },
      }),
    getPreviewProps: () =>
      normalize.element({
        ...api.getPreviewProps(),
        ...state,
        "aria-disabled": disabled || undefined,
        children: empty ? text("placeholder") : value,
      }),
    getInputProps: () =>
      normalize.input({
        ...api.getInputProps(),
        placeholder: text("placeholder"),
        maxLength: text("maxLength"),
        "aria-required": text("required") || undefined,
        "aria-invalid": text("invalid") || undefined,
        "data-invalid": dataAttr(text("invalid")),
      }),
    getHiddenInputProps: () =>
      normalize.input({
        ...parts.hiddenInput.attrs(scope.id),
        type: "hidden",
        name: text("name"),
        form: text("form"),
        disabled,
        value,
      }),
    getEditTriggerProps: () =>
      normalize.button({
        ...parts.editTrigger.attrs(scope.id),
        type: "button",
        "aria-label": "Edit",
        hidden: api.editing,
        disabled: disabled || !api.isEditable(""),
        onClick: () => api.edit(),
      }),
    getSubmitTriggerProps: () =>
      normalize.button({
        ...parts.submitTrigger.attrs(scope.id),
        type: "button",
        "aria-label": "Save",
        hidden: !api.editing,
        disabled,
        onClick: () => api.commit(),
      }),
    getCancelTriggerProps: () =>
      normalize.button({
        ...parts.cancelTrigger.attrs(scope.id),
        type: "button",
        "aria-label": "Cancel",
        hidden: !api.editing,
        disabled,
        onClick: () => api.cancel(),
      }),
  }
}

export const Editable = createParts(
  definePrimitive({ machine: machine.machine, props: machine.props, name: "editable", connect }),
  {
    root: "div",
    label: "label",
    area: "div",
    preview: "span",
    input: "input",
    hiddenInput: "input",
    control: "div",
    editTrigger: "button",
    submitTrigger: "button",
    cancelTrigger: "button",
  },
)

export interface EditableValueChangeDetails {
  value: string
}

export interface EditableEditChangeDetails {
  edit: boolean
}

export interface UseEditableProps
  extends
    TextProps,
    Pick<
      machine.Props,
      | "ids"
      | "getRootNode"
      | "dir"
      | "disabled"
      | "activationMode"
      | "finalFocusEl"
      | "onInteractOutside"
      | "onCancel"
      | "validate"
    > {
  id?: string | undefined
  /** The saved text. */
  value?: string | undefined
  /** The saved text at first, when `value` is not set. */
  defaultValue?: string | undefined
  /** Called when an edit is saved and the text changed. */
  onValueChange?: ((details: EditableValueChangeDetails) => void) | undefined
  /** Whether the input is shown. */
  edit?: boolean | undefined
  /** Whether the input is shown at first, when `edit` is not set. */
  defaultEdit?: boolean | undefined
  /** Called when an edit starts or ends. */
  onEditChange?: ((details: EditableEditChangeDetails) => void) | undefined
}

const splitEditableProps = createSplitProps<UseEditableProps>([
  "id",
  "ids",
  "getRootNode",
  "dir",
  "disabled",
  "activationMode",
  "finalFocusEl",
  "onInteractOutside",
  "onCancel",
  "validate",
  "name",
  "form",
  "placeholder",
  "readOnly",
  "invalid",
  "required",
  "maxLength",
  "value",
  "defaultValue",
  "onValueChange",
  "edit",
  "defaultEdit",
  "onEditChange",
])

const editingValueOf = (edit: boolean | undefined) => (edit === undefined ? undefined : edit ? "" : null)

const saveOrCancel = "[data-editable-submit-trigger], [data-editable-cancel-trigger]"

export function useEditable({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  edit,
  defaultEdit,
  onEditChange,
  onInteractOutside,
  ...props
}: UseEditableProps = {}) {
  const field = useFieldContext()
  const fieldset = useFieldsetContext()
  const { dir } = useLocaleContext()
  const getRootNode = useEnvironmentContext()
  const [localValue, setLocalValue] = useState(defaultValue)
  const value = controlledValue ?? localValue
  const readOnly = props.readOnly ?? field?.readOnly
  return Editable.useMachine({
    dir,
    getRootNode,
    ids: field && { input: field.ids.control },
    ...props,
    ...({ invalid: props.invalid ?? field?.invalid, required: props.required ?? field?.required, readOnly } as {}),
    disabled: props.disabled ?? field?.disabled ?? fieldset?.disabled,
    canEdit: () => !readOnly,
    getValueText: () => value,
    onCommit: ({ text }) => {
      setLocalValue(text)
      onValueChange?.({ value: text })
    },
    editingValue: editingValueOf(edit),
    defaultEditingValue: editingValueOf(defaultEdit),
    onEditingValueChange: (details) => onEditChange?.({ edit: details.editingValue !== null }),
    onInteractOutside: (details) => {
      onInteractOutside?.(details)
      if ((details.target as Element | null)?.closest?.(saveOrCancel)) details.preventDefault()
    },
  })
}

export type UseEditableReturn = ReturnType<typeof useEditable>

type EditableRootBaseProps = UseEditableProps &
  Omit<ComponentProps<typeof Editable.RootProvider>, keyof UseEditableProps | "value">

export function EditableRootBase(props: EditableRootBaseProps) {
  const [own, rest] = splitEditableProps(props)
  return createElement(Editable.RootProvider, { ...rest, value: useEditable(own) })
}
