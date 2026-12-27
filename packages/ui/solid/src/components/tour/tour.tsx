import { ark } from "@isbatak/ark-kit/solid"
import {
  Tour,
  TourActionTriggerBase,
  TourArrowBase,
  TourBackdropBase,
  TourDescriptionBase,
  TourProgressTextBase,
  TourRootBase,
  TourSpotlightBase,
  TourTitleBase,
} from "./tour-parts"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { tour } from "@isbatak/panda-ds/recipes"

import { CloseButton } from "../button/close-button"

const { withRootProvider, withContext } = createSlotRecipeContext(tour)

export const TourRoot = withRootProvider(TourRootBase)
export type TourRootProps = ComponentProps<typeof TourRoot>

export const TourBackdrop = withContext(TourBackdropBase, "backdrop")
export type TourBackdropProps = ComponentProps<typeof TourBackdrop>

export const TourSpotlight = withContext(TourSpotlightBase, "spotlight")
export type TourSpotlightProps = ComponentProps<typeof TourSpotlight>

export const TourPositioner = withContext(Tour.Positioner, "positioner")
export type TourPositionerProps = ComponentProps<typeof TourPositioner>

export const TourContent = withContext(Tour.Content, "content")
export type TourContentProps = ComponentProps<typeof TourContent>

export const TourArrow = withContext(TourArrowBase, "arrow")
export type TourArrowProps = ComponentProps<typeof TourArrow>

export const TourArrowTip = withContext(Tour.ArrowTip, "arrowTip")
export type TourArrowTipProps = ComponentProps<typeof TourArrowTip>

export const TourTitle = withContext(TourTitleBase, "title")
export type TourTitleProps = ComponentProps<typeof TourTitle>

export const TourDescription = withContext(TourDescriptionBase, "description")
export type TourDescriptionProps = ComponentProps<typeof TourDescription>

export const TourProgressText = withContext(TourProgressTextBase, "progressText")
export type TourProgressTextProps = ComponentProps<typeof TourProgressText>

const StyledTourCloseTrigger = withContext(Tour.CloseTrigger, "closeTrigger")
export type TourCloseTriggerProps = ComponentProps<typeof StyledTourCloseTrigger>

export function TourCloseTrigger(props: TourCloseTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledTourCloseTrigger asChild={(triggerProps) => <CloseButton {...triggerProps()} size="sm" />} {...rest} />
      }
    >
      <StyledTourCloseTrigger {...rest}>{content()}</StyledTourCloseTrigger>
    </Show>
  )
}

export const TourControl = withContext(ark.div, "control")
export type TourControlProps = ComponentProps<typeof TourControl>

export const TourActionTrigger = withContext(TourActionTriggerBase, "actionTrigger")
export type TourActionTriggerProps = ComponentProps<typeof TourActionTrigger>

export { TourActions, type TourActionsProps } from "./tour-parts"

export const TourContext = Tour.Context
export type TourContextProps = ComponentProps<typeof Tour.Context>
