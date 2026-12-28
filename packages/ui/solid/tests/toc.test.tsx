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
  mount(() => (
    <>
      <h2 id="a">A</h2>
      <h2 id="b">B</h2>
      <h2 id="c">C</h2>
      <Toc.Root items={items}>
        <Toc.Item item={items[0]!}>
          <Toc.Link href="#a">A</Toc.Link>
        </Toc.Item>
        <Toc.Item item={items[1]!}>
          <Toc.Link href="#b">B</Toc.Link>
        </Toc.Item>
        <Toc.Item item={items[2]!}>
          <Toc.Link href="#c">C</Toc.Link>
        </Toc.Item>
      </Toc.Root>
    </>
  ))
  await settle(80)
  expect([...document.querySelectorAll("a[data-active]")].map((link) => link.textContent)).toEqual(["A", "B"])
})
