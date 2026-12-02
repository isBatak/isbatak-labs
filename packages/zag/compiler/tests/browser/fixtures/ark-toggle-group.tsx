import { LocaleProvider } from "@ark-ui/react/locale"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { useState, type ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkToggleGroupFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof ToggleGroup.Root>, "id" | "children"> & {
    locale?: string
    toolbar?: boolean
  }

export default function ArkToggleGroupFixture({
  log,
  locale = "en-US",
  toolbar = false,
  ...props
}: ArkToggleGroupFixtureProps) {
  const [allDisabled, setAllDisabled] = useState(false)
  const group = (
    <ToggleGroup.Root id="toggle-group" onValueChange={(details) => log("onValueChange", details)} {...props}>
      <ToggleGroup.Context>
        {(api) => (
          <>
            <button type="button" onClick={() => api.setValue(["italic", "underline"])}>
              Set
            </button>
            <span data-testid="state">{JSON.stringify({ root: api.getRootState(), value: api.value })}</span>
          </>
        )}
      </ToggleGroup.Context>
      <ToggleGroup.Item value="bold" disabled={allDisabled}>
        Bold
      </ToggleGroup.Item>
      <ToggleGroup.Item value="italic" disabled={allDisabled}>
        Italic
      </ToggleGroup.Item>
      <ToggleGroup.Item value="strike" disabled>
        Strike
      </ToggleGroup.Item>
      <ToggleGroup.Item value="underline" disabled={allDisabled}>
        Underline
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  )
  return (
    <LocaleProvider locale={locale}>
      <button type="button" onClick={() => setAllDisabled((disabled) => !disabled)}>
        Disable items
      </button>
      {toolbar ? <div role="toolbar">{group}</div> : group}
      <button type="button">After</button>
    </LocaleProvider>
  )
}
