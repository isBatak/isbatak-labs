import { createParts, eachPresence, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/navigation-menu"
import { type ComponentProps, Portal } from "@solidjs/web"
import { createMemo, Show } from "solid-js"

export const NavigationMenu = createParts(
  machine,
  {
    root: "nav",
    list: "div",
    item: { tag: "div", scope: true, props: ["value", "disabled"] },
    trigger: { tag: "button", from: "item", props: [] },
    triggerProxy: { tag: "div", from: "item", props: [] },
    viewportProxy: { tag: "div", from: "item", props: [] },
    content: { tag: "div", from: "item", props: [] },
    link: { tag: "a", from: "item", props: ["current", "onSelect", "closeOnClick"] },
    indicator: "div",
    itemIndicator: { tag: "div", from: "item", props: [] },
    viewportPositioner: { tag: "div", scope: true, props: ["align"] },
    viewport: { tag: "div", from: "viewportPositioner", props: [], fallback: {} },
    arrow: "div",
  },
  [
    locale,
    environment,
    eachPresence({
      part: ["content", "viewport", "indicator"],
      present: (api, own) => (own.value === undefined ? api.open : api.value === own.value),
    }),
  ],
)

export const useNavigationMenu = NavigationMenu.useMachine
export const useNavigationMenuContext = NavigationMenu.useContext
export type UseNavigationMenuProps = NonNullable<Parameters<typeof useNavigationMenu>[0]>
export type UseNavigationMenuReturn = ReturnType<typeof useNavigationMenu>

type NavigationMenuRootBaseProps = ComponentProps<typeof NavigationMenu.Root>

/** The recipe spaces the viewport from the trigger, so the pointer can cross the gap. */
export function NavigationMenuRootBase(props: NavigationMenuRootBaseProps) {
  return <NavigationMenu.Root {...props} positioning={{ gutter: 0, ...props.positioning }} />
}

/** Renders into the viewport when there is one, and hands focus over between the two places. */
export function NavigationMenuContentBase(props: ComponentProps<typeof NavigationMenu.Content>) {
  const { api } = NavigationMenu.useContext()!
  const viewport = createMemo(() => (api().hasViewport ? api().getViewportNode() : null))
  return (
    <Show when={viewport()} fallback={<NavigationMenu.Content {...props} />}>
      {(node) => (
        <>
          <NavigationMenu.ViewportProxy />
          <NavigationMenu.TriggerProxy />
          <Portal mount={node()}>
            <NavigationMenu.Content {...props} />
          </Portal>
        </>
      )}
    </Show>
  )
}
