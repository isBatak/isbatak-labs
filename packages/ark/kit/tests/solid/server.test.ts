import { renderToString } from "@solidjs/web"
import * as dialog from "@zag-js/dialog"
import { createComponent } from "solid-js"
import { createParts, locale, LocaleProvider, presence } from "../../src/solid"

const Dialog = createParts(dialog, { trigger: "button", positioner: "div", content: "div" }, [
  locale,
  presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
])

const html = (props: { defaultOpen?: boolean }) =>
  renderToString(() =>
    createComponent(LocaleProvider, {
      locale: "ar-SA",
      get children() {
        return createComponent(Dialog.Root, {
          ...props,
          lazyMount: true,
          get children() {
            return [
              createComponent(Dialog.Trigger, { children: "Open" }),
              createComponent(Dialog.Positioner, {
                get children() {
                  return createComponent(Dialog.Content, { children: "Terms" })
                },
              }),
            ]
          },
        })
      },
    }),
  )

it("renders the parts to HTML on the server", () => {
  const closed = html({})
  expect(closed).toMatch(/<button[^>]*data-dialog-trigger[^>]*>Open<\/button>/)
  expect(closed).not.toContain("Terms")
  const open = html({ defaultOpen: true })
  expect(open).toMatch(/<div[^>]*data-dialog-content[^>]*dir="rtl"[^>]*>Terms<\/div>/)
  expect(open).toContain('data-state="open"')
})
