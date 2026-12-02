import { Checkbox } from "@ark-ui/react/checkbox"
import { LocaleProvider } from "@ark-ui/react/locale"
import { useState, type ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkCheckboxFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Checkbox.Root>, "id" | "children"> & {
    locale?: string
  }

export default function ArkCheckboxFixture({ log, locale = "en-US", ...props }: ArkCheckboxFixtureProps) {
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false)
  return (
    <LocaleProvider locale={locale}>
      <button type="button" onClick={() => setFieldsetDisabled((disabled) => !disabled)}>
        Fieldset
      </button>
      <form
        onChange={(event) => {
          const target = event.nativeEvent.target
          if (target instanceof HTMLInputElement) log("form change", { checked: target.checked })
        }}
      >
        <fieldset disabled={fieldsetDisabled}>
          <Checkbox.Root
            id="checkbox"
            name="terms"
            onCheckedChange={(details) => log("onCheckedChange", details)}
            {...props}
          >
            <Checkbox.Context>
              {(api) => (
                <>
                  <button type="button" onClick={() => api.toggleChecked()}>
                    Toggle
                  </button>
                  <button type="button" onClick={() => api.setChecked("indeterminate")}>
                    Indeterminate
                  </button>
                  <span data-testid="state">{JSON.stringify(api.getRootState())}</span>
                </>
              )}
            </Checkbox.Context>
            <Checkbox.Control>
              <Checkbox.Indicator>✓</Checkbox.Indicator>
              <Checkbox.Indicator indeterminate>–</Checkbox.Indicator>
            </Checkbox.Control>
            <Checkbox.Label>Accept</Checkbox.Label>
            <Checkbox.HiddenInput />
          </Checkbox.Root>
        </fieldset>
        <button type="reset">Reset</button>
      </form>
    </LocaleProvider>
  )
}
