import { LocaleProvider } from "@ark-ui/react/locale"
import { Switch } from "@ark-ui/react/switch"
import { useState, type ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkSwitchFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Switch.Root>, "id" | "children"> & {
    locale?: string
  }

export default function ArkSwitchFixture({ log, locale = "en-US", ...props }: ArkSwitchFixtureProps) {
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
          <Switch.Root
            id="switch"
            name="notifications"
            onCheckedChange={(details) => log("onCheckedChange", details)}
            {...props}
          >
            <Switch.Context>
              {(api) => (
                <>
                  <button type="button" onClick={() => api.toggleChecked()}>
                    Toggle
                  </button>
                  <button type="button" onClick={() => api.setChecked(true)}>
                    On
                  </button>
                  <span data-testid="state">{JSON.stringify(api.getRootState())}</span>
                </>
              )}
            </Switch.Context>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label>Notify</Switch.Label>
            <Switch.HiddenInput />
          </Switch.Root>
        </fieldset>
        <button type="reset">Reset</button>
      </form>
    </LocaleProvider>
  )
}
