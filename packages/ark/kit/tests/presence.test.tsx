import { act, Activity } from "react"
import { type Root, createRoot } from "react-dom/client"
import { afterEach, expect, test, vi } from "vitest"
import { usePresence } from "../src/react"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const roots: Root[] = []

afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()))
  document.body.innerHTML = ""
})

function Panel({ present }: { present: boolean }) {
  const presence = usePresence({ present })
  return <div ref={presence.ref} {...presence.getPresenceProps()} />
}

function setup() {
  const container = document.body.appendChild(document.createElement("div"))
  const root = createRoot(container)
  roots.push(root)
  const render = (present: boolean, mode: "visible" | "hidden" = "visible") =>
    act(async () =>
      root.render(
        <Activity mode={mode}>
          <Panel present={present} />
        </Activity>,
      ),
    )
  return { render, panel: () => container.firstElementChild as HTMLElement }
}

test("still animates out after an Activity hides and shows it", async () => {
  const { render, panel } = setup()
  await render(true)
  await render(true, "hidden")
  await render(true)
  const onExitComplete = vi.fn()
  panel().addEventListener("exitcomplete", onExitComplete)
  await render(false)

  await act(() => vi.waitFor(() => expect(onExitComplete).toHaveBeenCalledOnce()))
})

test("is closed when it closed inside a hidden Activity", async () => {
  const { render, panel } = setup()
  await render(true)
  await render(true, "hidden")
  await render(false, "hidden")
  await render(false)

  expect(panel().hidden).toBe(true)
})

test("is open when it opened inside a hidden Activity", async () => {
  const { render, panel } = setup()
  await render(false)
  await render(false, "hidden")
  await render(true, "hidden")
  await render(true)

  expect(panel().hidden).toBe(false)
})
