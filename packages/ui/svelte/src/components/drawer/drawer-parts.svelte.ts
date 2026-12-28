import { createParts, defineTrait, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/drawer"
import { normalizeProps } from "@zag-js/svelte"
import { getContext, setContext } from "svelte"
import { createSubscriber } from "svelte/reactivity"

type Stack = ReturnType<typeof machine.createStack>

const StackKey = Symbol("DrawerStack")

export const provideDrawerStack = () => setContext(StackKey, machine.createStack())

const useDrawerStack = () => getContext<Stack | undefined>(StackKey)

const stack = defineTrait({
  name: "stack",
  useInput: () => ({ stack: useDrawerStack() }),
})

export const Drawer = createParts(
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

export function useDrawerStackApi(part: string) {
  const stack = useDrawerStack()
  if (!stack) throw new Error(`Drawer.${part} must be inside Drawer.Stack`)
  const subscribe = createSubscriber((update) => stack.subscribe(update))
  const api = $derived.by(() => {
    subscribe()
    return machine.connectStack(stack.getSnapshot(), normalizeProps)
  })
  return {
    get current() {
      return api
    },
  }
}
