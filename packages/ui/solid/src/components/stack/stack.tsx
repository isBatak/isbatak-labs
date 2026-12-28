import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { children, createMemo, For, omit, Show } from "solid-js"
import {
  type HstackProperties,
  type StackProperties,
  type VstackProperties,
  hstack,
  stack,
  vstack,
} from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledStack = styled(ark.div)

type StackElementProps = ComponentProps<typeof StyledStack>

interface SeparatorProp {
  /** `true` for a border between the items, or a function that renders one. */
  separator?: boolean | (() => JSX.Element) | undefined
}

export interface StackProps
  extends Omit<StackElementProps, keyof StackProperties>, Omit<StackProperties, "separator">, SeparatorProp {}

export interface HStackProps
  extends Omit<StackElementProps, keyof HstackProperties>, Omit<HstackProperties, "separator">, SeparatorProp {}

export interface VStackProps
  extends Omit<StackElementProps, keyof VstackProperties>, Omit<VstackProperties, "separator">, SeparatorProp {}

function Separated(props: { separator: () => JSX.Element; children: JSX.Element }) {
  const content = children(() => props.children)
  const items = createMemo(() => content.toArray().filter((child) => child != null && typeof child !== "boolean"))
  return (
    <For each={items()}>
      {(child, index) => (
        <>
          {child}
          <Show when={index() < items().length - 1}>{props.separator()}</Show>
        </>
      )}
    </For>
  )
}

function createStack<P extends SeparatorProp & { children?: JSX.Element }>(pattern: {
  raw: (props: any) => object
  propKeys: readonly string[]
}) {
  return (props: P) => {
    const keys = pattern.propKeys as (keyof P)[]
    const patternProps = pick(props, keys)
    const rest = omit(props, ...keys, "separator", "children")
    const render = () => (typeof props.separator === "function" ? props.separator : undefined)
    const styles = createMemo(() => pattern.raw({ ...patternProps, separator: render() ? undefined : props.separator }))
    return (
      <StyledStack {...(styles() as StackElementProps)} {...(rest as StackElementProps)}>
        <Show when={render()} fallback={props.children}>
          {(separator) => <Separated separator={separator()}>{props.children}</Separated>}
        </Show>
      </StyledStack>
    )
  }
}

export const Stack = createStack<StackProps>(stack)

export const HStack = createStack<HStackProps>(hstack)

export const VStack = createStack<VStackProps>(vstack)

export const StackSeparator = styled(ark.div, {
  base: {
    alignSelf: "stretch",
    flexShrink: "0",
    minW: "[1px]",
    minH: "[1px]",
    bg: "border",
  },
})
export type StackSeparatorProps = ComponentProps<typeof StackSeparator>
