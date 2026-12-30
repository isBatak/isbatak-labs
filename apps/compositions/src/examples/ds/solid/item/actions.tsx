import { Button } from "@isbatak/solid-ui/button"
import { Icon } from "@isbatak/solid-ui/icon"
import { Item } from "@isbatak/solid-ui/item"
import { Stack } from "@isbatak/solid-ui/stack"
import { Switch } from "@isbatak/solid-ui/switch"

export function ItemActionsDemo() {
  return (
    <Stack gap="4" maxW="sm">
      <Item.Root surface="outline">
        <Item.Media>
          <Icon name="moon" />
        </Item.Media>
        <Item.Content>
          <Item.Title>Dark mode</Item.Title>
        </Item.Content>
        <Item.Actions>
          <Switch.Root>
            <Switch.HiddenInput aria-label="Dark mode" />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Root>
        </Item.Actions>
      </Item.Root>
      <Item.Root surface="outline">
        <Item.Content>
          <Item.Title>Two-factor authentication</Item.Title>
          <Item.Description>Protect your account with a code</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Button size="sm" variant="outline">
            Set up
          </Button>
        </Item.Actions>
      </Item.Root>
    </Stack>
  )
}
