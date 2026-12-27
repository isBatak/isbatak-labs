import * as dialog from "@zag-js/dialog"
import { act } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, expect, test, vi } from "vitest"

afterEach(() => {
  vi.doUnmock("react")
  vi.resetModules()
  document.body.innerHTML = ""
})

async function renderClosed() {
  const { createParts, presence } = await import("../src/react")
  const Dialog = createParts(dialog, { content: "div" }, [presence({ parts: "content" })])
  const container = document.body.appendChild(document.createElement("div"))
  await act(async () =>
    createRoot(container).render(
      <Dialog.Root hideMode="activity">
        <Dialog.Content>Text</Dialog.Content>
      </Dialog.Root>,
    ),
  )
  return container.querySelector<HTMLElement>("[data-dialog-content]")!
}

test("activity mode hides closed content with Activity", async () => {
  const content = await renderClosed()
  expect(content.hidden).toBe(false)
  expect(content.style.display).toBe("none")
})

test("activity mode falls back to hidden where React has no Activity", async () => {
  vi.doMock("react", async (original) => {
    const { Activity: _activity, ...react } = await original<typeof import("react")>()
    return react
  })
  const content = await renderClosed()
  expect(content.hidden).toBe(true)
})
