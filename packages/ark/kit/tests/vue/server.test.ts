// @vitest-environment node
import * as dialog from "@zag-js/dialog"
import { createSSRApp, h } from "vue"
import { renderToString } from "vue/server-renderer"
import { createParts, locale, LocaleProvider, presence } from "../../src/vue"

const Dialog = createParts(dialog, { trigger: "button", positioner: "div", content: "div" }, [
  locale,
  presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
])

const html = (props: { defaultOpen?: boolean }) =>
  renderToString(
    createSSRApp(() =>
      h(LocaleProvider, { locale: "ar-SA" }, () =>
        h(Dialog.Root, { ...props, lazyMount: true }, () => [
          h(Dialog.Trigger, () => "Open"),
          h(Dialog.Positioner, () => h(Dialog.Content, () => "Terms")),
        ]),
      ),
    ),
  )

it("renders the parts to HTML on the server", async () => {
  const closed = await html({})
  expect(closed).toMatch(/<button[^>]*data-dialog-trigger[^>]*>(<!--\[-->)?Open/)
  expect(closed).not.toContain("Terms")
  const open = await html({ defaultOpen: true })
  expect(open).toMatch(/<div[^>]*data-dialog-content[^>]*dir="rtl"[^>]*>(<!--\[-->)?Terms/)
  expect(open).toContain('data-state="open"')
})
