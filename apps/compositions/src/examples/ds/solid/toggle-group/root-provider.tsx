import { Button } from "@isbatak/solid-ui/button"
import { Icon } from "@isbatak/solid-ui/icon"
import { HStack, Stack } from "@isbatak/solid-ui/stack"
import { ToggleGroup, useToggleGroup } from "@isbatak/solid-ui/toggle-group"
import { css } from "styled-system/css"

export function ToggleGroupRootProviderDemo() {
  const toggleGroup = useToggleGroup({ defaultValue: ["left"] })

  return (
    <Stack gap="3" align="flex-start">
      <HStack gap="3">
        <ToggleGroup.RootProvider value={toggleGroup} aria-label="Text alignment">
          <ToggleGroup.Item value="left" aria-label="Align left">
            <Icon name="align-left" />
          </ToggleGroup.Item>
          <ToggleGroup.Item value="center" aria-label="Align center">
            <Icon name="align-center" />
          </ToggleGroup.Item>
          <ToggleGroup.Item value="right" aria-label="Align right">
            <Icon name="align-right" />
          </ToggleGroup.Item>
          <ToggleGroup.Item value="justify" aria-label="Justify">
            <Icon name="align-justify" />
          </ToggleGroup.Item>
        </ToggleGroup.RootProvider>
        <Button variant="outline" size="sm" onClick={() => toggleGroup.api().setValue(["center"])}>
          Set to center
        </Button>
      </HStack>
      <p class={css({ color: "fg.muted", textStyle: "sm" })}>Aligned: {toggleGroup.api().value.join(", ")}</p>
    </Stack>
  )
}
