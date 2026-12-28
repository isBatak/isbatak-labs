import { mergeProps, normalizeProps, useSyncExternalStore } from "@zag-js/solid"
import { createParts, defineTrait, environment, locale, presence, ark, type HTMLArkProps } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/drawer"
import type { ComponentProps, JSX } from "@solidjs/web"
import { merge, omit, Show, children, createContext, useContext } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { drawer } from "@isbatak/panda-ds/recipes"

import { CloseButton } from "../button/close-button"

type Stack = ReturnType<typeof machine.createStack>

const StackContext = createContext<Stack | null>(null)

const stack = defineTrait({
  name: "stack",
  useInput: () => {
    const stack = useContext(StackContext) ?? undefined
    return () => ({ stack })
  },
})

const Drawer = createParts(
  machine,
  {
    trigger: { tag: "button", props: ["value"] },
    backdrop: "div",
    positioner: "div",
    content: { tag: "div", props: ["draggable"] },
    title: "h2",
    description: "div",
    grabber: "div",
    grabberIndicator: "div",
    closeTrigger: "button",
    swipeArea: { tag: "div", props: ["disabled", "swipeDirection"] },
  },
  [
    locale,
    environment,
    stack,
    presence({ parts: ["content", "backdrop"], gate: ["positioner"], controls: ["trigger"] }),
  ],
)

function DrawerStackBase(props: { children?: JSX.Element }) {
  const stack = machine.createStack()
  return <StackContext value={stack}>{props.children}</StackContext>
}

function useStackApi(part: string) {
  const stack = useContext(StackContext)
  if (!stack) throw new Error(`Drawer.${part} must be inside Drawer.Stack`)
  const snapshot = useSyncExternalStore(stack.subscribe, stack.getSnapshot, stack.getSnapshot)
  return () => machine.connectStack(snapshot(), normalizeProps)
}

function DrawerIndentBase(props: HTMLArkProps<"div">) {
  const api = useStackApi("Indent")
  return <ark.div {...mergeProps(() => api().getIndentProps(), props)} />
}

function DrawerIndentBackgroundBase(props: HTMLArkProps<"div">) {
  const api = useStackApi("IndentBackground")
  return <ark.div {...mergeProps(() => api().getIndentBackgroundProps(), props)} />
}

const { withProvider, withRootProvider, withContext } = createSlotRecipeContext(drawer)

const StyledDrawerRoot = withRootProvider(Drawer.Root, {
  defaultProps: { lazyMount: true, unmountOnExit: true },
})

const swipeDirections = {
  start: "start",
  end: "end",
  top: "up",
  bottom: "down",
} as const

export type DrawerRootProps = ComponentProps<typeof StyledDrawerRoot>

export function DrawerRoot(props: DrawerRootProps) {
  const placement = () => props.placement ?? (props.swipeDirection ? undefined : "end")
  const swipeDirection = () => {
    const value = placement()
    return typeof value === "string" ? swipeDirections[value] : undefined
  }
  return (
    <StyledDrawerRoot
      {...merge(
        {
          get swipeDirection() {
            return swipeDirection()
          },
        },
        props,
      )}
      placement={placement()}
    />
  )
}

export const DrawerRootProvider = withRootProvider(Drawer.RootProvider, {
  defaultProps: { lazyMount: true, unmountOnExit: true },
})
export type DrawerRootProviderProps = ComponentProps<typeof DrawerRootProvider>

export const DrawerTrigger = withContext(Drawer.Trigger, "trigger")
export type DrawerTriggerProps = ComponentProps<typeof DrawerTrigger>

export const DrawerBackdrop = withContext(Drawer.Backdrop, "backdrop")
export type DrawerBackdropProps = ComponentProps<typeof DrawerBackdrop>

export const DrawerPositioner = withContext(Drawer.Positioner, "positioner")
export type DrawerPositionerProps = ComponentProps<typeof DrawerPositioner>

const StyledDrawerContent = withContext(Drawer.Content, "content")

export type DrawerContentProps = ComponentProps<typeof StyledDrawerContent>

export function DrawerContent(props: DrawerContentProps) {
  const rest = omit(props, "onPointerDown")
  return (
    <StyledDrawerContent
      {...rest}
      onPointerDown={(event) => {
        const handler = props.onPointerDown as JSX.EventHandler<HTMLDivElement, PointerEvent> | undefined
        handler?.(event)
        event.stopPropagation()
      }}
    />
  )
}

export const DrawerTitle = withContext(Drawer.Title, "title")
export type DrawerTitleProps = ComponentProps<typeof DrawerTitle>

export const DrawerDescription = withContext(Drawer.Description, "description")
export type DrawerDescriptionProps = ComponentProps<typeof DrawerDescription>

const StyledDrawerCloseTrigger = withContext(Drawer.CloseTrigger, "closeTrigger")
export type DrawerCloseTriggerProps = ComponentProps<typeof StyledDrawerCloseTrigger>

export function DrawerCloseTrigger(props: DrawerCloseTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledDrawerCloseTrigger asChild={(triggerProps) => <CloseButton {...triggerProps()} size="sm" />} {...rest} />
      }
    >
      <StyledDrawerCloseTrigger {...rest}>{content()}</StyledDrawerCloseTrigger>
    </Show>
  )
}

export const DrawerActionTrigger = Drawer.CloseTrigger
export type DrawerActionTriggerProps = ComponentProps<typeof DrawerActionTrigger>

export const DrawerGrabber = withContext(Drawer.Grabber, "grabber")
export type DrawerGrabberProps = ComponentProps<typeof DrawerGrabber>

export const DrawerGrabberIndicator = withContext(Drawer.GrabberIndicator, "grabberIndicator")
export type DrawerGrabberIndicatorProps = ComponentProps<typeof DrawerGrabberIndicator>

export const DrawerSwipeArea = withContext(Drawer.SwipeArea, "swipeArea")
export type DrawerSwipeAreaProps = ComponentProps<typeof DrawerSwipeArea>

export const DrawerStack = DrawerStackBase
export type DrawerStackProps = ComponentProps<typeof DrawerStack>

export const DrawerIndent = withProvider(DrawerIndentBase, "indent")
export type DrawerIndentProps = ComponentProps<typeof DrawerIndent>

export const DrawerIndentBackground = withProvider(DrawerIndentBackgroundBase, "indentBackground")
export type DrawerIndentBackgroundProps = ComponentProps<typeof DrawerIndentBackground>

export const DrawerHeader = withContext("div", "header")
export type DrawerHeaderProps = ComponentProps<typeof DrawerHeader>

export const DrawerBody = withContext("div", "body")
export type DrawerBodyProps = ComponentProps<typeof DrawerBody>

export const DrawerFooter = withContext("div", "footer")
export type DrawerFooterProps = ComponentProps<typeof DrawerFooter>

export const DrawerContext = Drawer.Context
export type DrawerContextProps = ComponentProps<typeof DrawerContext>

export const useDrawer = Drawer.useMachine
export const useDrawerContext = Drawer.useContext
export type UseDrawerProps = NonNullable<Parameters<typeof useDrawer>[0]>
export type UseDrawerReturn = ReturnType<typeof useDrawer>
