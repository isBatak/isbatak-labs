import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { merge, omit, Show } from "solid-js"
import { inputAddon, inputElement } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"

import { Group, type GroupProps } from "../group"

export const InputElement = styled(ark.div, inputElement, { defaultProps: { "data-input-element": "" } })
export type InputElementProps = ComponentProps<typeof InputElement>

export const InputAddon = styled(ark.div, inputAddon)
export type InputAddonProps = ComponentProps<typeof InputAddon>

export interface InputGroupProps extends GroupProps {
  startElement?: JSX.Element | undefined
  startElementProps?: InputElementProps | undefined
  endElement?: JSX.Element | undefined
  endElementProps?: InputElementProps | undefined
  startAddon?: JSX.Element | undefined
  startAddonProps?: InputAddonProps | undefined
  endAddon?: JSX.Element | undefined
  endAddonProps?: InputAddonProps | undefined
  startOffset?: string | undefined
  endOffset?: string | undefined
}

export function InputGroup(props: InputGroupProps) {
  const merged = merge({ startOffset: "0px", endOffset: "0px" }, props)
  const rest = omit(
    merged,
    "startElement",
    "startElementProps",
    "endElement",
    "endElementProps",
    "startAddon",
    "startAddonProps",
    "endAddon",
    "endAddonProps",
    "startOffset",
    "endOffset",
    "children",
    "style",
  )
  return (
    <Group
      width="full"
      attached={Boolean(merged.startAddon || merged.endAddon)}
      skip={(child) => child.hasAttribute("data-input-element")}
      data-start-element={merged.startElement ? "" : undefined}
      data-end-element={merged.endElement ? "" : undefined}
      style={{
        "--input-start-offset": merged.startOffset,
        "--input-end-offset": merged.endOffset,
        ...(typeof merged.style === "object" ? merged.style : {}),
      }}
      {...rest}
    >
      <Show when={merged.startAddon}>
        <InputAddon {...merged.startAddonProps}>{merged.startAddon}</InputAddon>
      </Show>
      <Show when={merged.startElement}>
        <InputElement pointerEvents="none" {...merged.startElementProps}>
          {merged.startElement}
        </InputElement>
      </Show>
      {merged.children}
      <Show when={merged.endElement}>
        <InputElement placement="end" {...merged.endElementProps}>
          {merged.endElement}
        </InputElement>
      </Show>
      <Show when={merged.endAddon}>
        <InputAddon {...merged.endAddonProps}>{merged.endAddon}</InputAddon>
      </Show>
    </Group>
  )
}
