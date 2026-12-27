import { createParts, eachPresence, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/navigation-menu"
import { type Component, computed, defineComponent, h, type PropType, Teleport } from "vue"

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

/** The recipe spaces the viewport from the trigger, so the pointer can cross the gap. */
export const NavigationMenuRootBase = defineComponent({
  name: "NavigationMenuRootBase",
  inheritAttrs: false,
  props: { positioning: { type: Object as PropType<machine.Props["positioning"]>, default: undefined } },
  setup(props, { attrs, slots }) {
    return () =>
      h(NavigationMenu.Root as Component, { ...attrs, positioning: { gutter: 0, ...props.positioning } }, slots)
  },
}) as unknown as typeof NavigationMenu.Root

/** Renders into the viewport when there is one, and hands focus over between the two places. */
export const NavigationMenuContentBase = defineComponent({
  name: "NavigationMenuContentBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = NavigationMenu.useContext()!
    const viewport = computed(() => (api.value.hasViewport ? api.value.getViewportNode() : null))
    return () => {
      const content = h(NavigationMenu.Content as Component, attrs, slots)
      if (!viewport.value) return content
      return [
        h(NavigationMenu.ViewportProxy as Component),
        h(NavigationMenu.TriggerProxy as Component),
        h(Teleport as unknown as Component, { to: viewport.value }, [content]),
      ]
    }
  },
}) as unknown as typeof NavigationMenu.Content
