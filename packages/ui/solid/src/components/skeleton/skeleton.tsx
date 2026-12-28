import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { skeleton } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"

import { Circle, type CircleProps } from "../circle"
import { Stack, type StackProps } from "../stack"

export const Skeleton = styled(ark.div, skeleton)

export type SkeletonProps = ComponentProps<typeof Skeleton>

export interface SkeletonCircleProps extends SkeletonProps {
  /**
   * The width and height of the circle.
   */
  size?: CircleProps["size"] | undefined
}

export function SkeletonCircle(props: SkeletonCircleProps) {
  const rest = omit(props, "size")
  return <Circle size={props.size} asChild={(circleProps) => <Skeleton {...circleProps} {...rest} />} />
}

export interface SkeletonTextProps extends SkeletonProps {
  /**
   * The number of lines to render. The last line is shorter.
   * @default 3
   */
  noOfLines?: number | undefined
  /**
   * Props for the stack that wraps the lines.
   */
  rootProps?: StackProps | undefined
}

export function SkeletonText(props: SkeletonTextProps) {
  const rest = omit(props, "noOfLines", "rootProps")
  const lines = () => props.noOfLines ?? 3
  return (
    <Stack gap="0" width="full" {...props.rootProps}>
      {Array.from({ length: lines() }, () => (
        <Skeleton _last={{ maxW: lines() === 1 ? "full" : "[80%]" }} {...rest} />
      ))}
    </Stack>
  )
}
