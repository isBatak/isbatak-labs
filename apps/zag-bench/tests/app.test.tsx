import { renderToString } from "react-dom/server"

import { App } from "../src/app.tsx"

test("renders the fixture index without a fixture param", () => {
  expect(renderToString(<App search="" />)).toContain('href="?fixture=tooltip-ark"')
})

test.each([
  ["tabs-raw", /Overview<\/button>/g],
  ["tabs-ark", /Overview<\/button>/g],
  ["popover-raw", /aria-haspopup="dialog"/g],
  ["popover-ark", /aria-haspopup="dialog"/g],
  ["tooltip-raw", />Row (?:<!-- -->)?\d/g],
  ["tooltip-ark", />Row (?:<!-- -->)?\d/g],
  ["dashboard-raw", /aria-label="Actions for Row \d"/g],
  ["dashboard-ark", /aria-label="Actions for Row \d"/g],
])("renders %s count times inside the re-render shell", (fixture, trigger) => {
  const html = renderToString(<App search={`?fixture=${fixture}&count=3`} />)
  expect(html).toContain(`data-fixture="${fixture}"`)
  expect(html).toContain('data-testid="rerender-parent"')
  expect(html.match(trigger)).toHaveLength(3)
})

test("rejects an unknown fixture and an invalid count", () => {
  expect(() => renderToString(<App search="?fixture=nope" />)).toThrow('Unknown zag-bench fixture "nope"')
  expect(() => renderToString(<App search="?fixture=tabs-raw&count=0" />)).toThrow('Invalid zag-bench count "0"')
})
