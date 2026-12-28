import * as server from "svelte/internal/server"
import { render } from "svelte/server"
import { component } from "./compile"
import { scope, template } from "./dialog"

const html = (props: { defaultOpen?: boolean }) => {
  const given = scope(props)
  return render(component(template, Object.keys(given), server, "server"), { props: given }).body
}

it("renders the parts to HTML on the server", async () => {
  const closed = html({})
  expect(closed).toMatch(/<button[^>]*data-dialog-trigger[^>]*>(<!--.*?-->)*Open/)
  expect(closed).not.toContain("Terms")
  const open = html({ defaultOpen: true })
  expect(open).toMatch(/<div[^>]*data-dialog-content[^>]*dir="rtl"[^>]*>(<!--.*?-->)*Terms/)
  expect(open).toContain('data-state="open"')
  // `hydrate.svelte.test.ts` starts from this markup.
  await expect(open).toMatchFileSnapshot("./dialog.html")
})
