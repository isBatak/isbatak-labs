import { flushSync, hydrate, unmount } from "svelte"
import { client } from "./client"
import { component } from "./compile"
import { scope, template } from "./dialog"
import markup from "./dialog.html?raw"
import { settle } from "./mount.svelte"

it("takes over the server's elements, with the same ids", async () => {
  const warn = vi.spyOn(console, "warn")
  const container = document.body.appendChild(document.createElement("div"))
  container.innerHTML = markup
  const trigger = container.querySelector("button")!
  const content = container.querySelector<HTMLElement>("[data-dialog-content]")!
  const ids = [trigger.id, content.id]
  const given = scope({ defaultOpen: true })
  const app = hydrate(component(template, Object.keys(given), client, "client"), { target: container, props: given })
  flushSync()
  await settle()
  expect(container.querySelector("button")).toBe(trigger)
  expect(container.querySelector("[data-dialog-content]")).toBe(content)
  expect([trigger.id, content.id]).toEqual(ids)
  expect(trigger.getAttribute("aria-controls")).toBe(content.id)
  trigger.click()
  await settle()
  expect(content.dataset.state).toBe("closed")
  expect(warn).not.toHaveBeenCalled()
  await unmount(app)
  container.remove()
})
