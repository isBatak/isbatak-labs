import { afterEach, expect, it, vi } from "vitest"
import { Toc } from "../src/components/toc"
import { mount, settle, unmountAll } from "./mount"

afterEach(unmountAll)

const items = [
  { value: "a", depth: 1 },
  { value: "b", depth: 1 },
  { value: "c", depth: 1 },
]

it("marks every heading in view", async () => {
  class Observer {
    constructor(private report: (entries: unknown[]) => void) {}
    observe(target: Element) {
      queueMicrotask(() => this.report([{ target, isIntersecting: target.id !== "c", rootBounds: null }]))
    }
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  vi.stubGlobal("IntersectionObserver", Observer)
  mount(
    `<h2 id="a">A</h2><h2 id="b">B</h2><h2 id="c">C</h2>
      <TocRoot :items="items">
        <TocItem :item="items[0]"><TocLink href="#a">A</TocLink></TocItem>
        <TocItem :item="items[1]"><TocLink href="#b">B</TocLink></TocItem>
        <TocItem :item="items[2]"><TocLink href="#c">C</TocLink></TocItem>
      </TocRoot>`,
    { Toc },
    { items },
  )
  await settle(80)
  expect([...document.querySelectorAll("a[data-active]")].map((link) => link.textContent)).toEqual(["A", "B"])
})
