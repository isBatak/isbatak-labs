import * as dialog from "@zag-js/dialog"
import { createParts, locale, LocaleProvider, presence } from "../../src/svelte"

const Dialog = createParts(dialog, { trigger: "button", positioner: "div", content: "div" }, [
  locale,
  presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
])

export const scope = (props: { defaultOpen?: boolean }) => ({ Dialog, LocaleProvider, props })

export const template = `<LocaleProvider locale="ar-SA">
  <Dialog.Root lazyMount {...props}>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Positioner><Dialog.Content>Terms</Dialog.Content></Dialog.Positioner>
  </Dialog.Root>
</LocaleProvider>`
