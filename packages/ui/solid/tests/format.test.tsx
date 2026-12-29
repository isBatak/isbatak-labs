import { createSignal } from "solid-js"
import { afterEach, expect, it } from "vitest"
import { Format } from "../src/components/format"
import { LocaleProvider } from "../src/components/locale"
import { mount, settle, unmountAll } from "./mount"

afterEach(unmountAll)

it("takes the Intl options, with style as formatStyle and follows them", async () => {
  const [currency, setCurrency] = createSignal("USD")
  const { container } = mount(() => (
    <LocaleProvider locale="en-US">
      <p>
        <Format.Number value={1234.5} formatStyle="currency" currency={currency()} />
      </p>
      <p>
        <Format.RelativeTime value={new Date(Date.now() - 3 * 60 * 60 * 1000)} formatStyle="short" />
      </p>
    </LocaleProvider>
  ))
  const texts = () => [...container.querySelectorAll("p")].map((element) => element.textContent)
  expect(texts()).toEqual(["$1,234.50", "3 hr. ago"])
  setCurrency("EUR")
  await settle()
  expect(texts()).toEqual(["€1,234.50", "3 hr. ago"])
})
