import { Accordion } from "@ark-ui/react/accordion"
import { LocaleProvider } from "@ark-ui/react/locale"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkAccordionFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Accordion.Root>, "id" | "children"> & {
    locale?: string
  }

export default function ArkAccordionFixture({ log, locale = "en-US", ...props }: ArkAccordionFixtureProps) {
  return (
    <LocaleProvider locale={locale}>
      <Accordion.Root
        id="accordion"
        onValueChange={(details) => log("onValueChange", details)}
        onFocusChange={(details) => log("onFocusChange", details)}
        {...props}
      >
        <Accordion.Context>
          {(api) => (
            <>
              <button type="button" onClick={() => api.setValue(["b", "d"])}>
                Set B and D
              </button>
              <span data-testid="focused-value">{String(api.focusedValue)}</span>
            </>
          )}
        </Accordion.Context>
        <Accordion.Item value="a">
          <Accordion.ItemTrigger>
            A<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel A</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="b">
          <Accordion.ItemTrigger>
            B<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel B</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="c" disabled>
          <Accordion.ItemTrigger>
            C<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel C</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="d">
          <Accordion.ItemTrigger>
            D<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel D</Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </LocaleProvider>
  )
}
