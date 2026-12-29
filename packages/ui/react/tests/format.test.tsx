import { renderToString } from "react-dom/server"
import { expect, it } from "vitest"
import { Format } from "../src/components/format"
import { LocaleProvider } from "../src/components/locale"

it("takes the Intl options, with style as formatStyle", () => {
  const html = renderToString(
    <LocaleProvider locale="en-US">
      <p>
        <Format.Number value={1234.5} formatStyle="currency" currency="USD" />
      </p>
      <p>
        <Format.RelativeTime value={new Date(Date.now() - 3 * 60 * 60 * 1000)} formatStyle="short" />
      </p>
    </LocaleProvider>,
  )
  expect(html).toBe("<p>$1,234.50</p><p>3 hr. ago</p>")
})
