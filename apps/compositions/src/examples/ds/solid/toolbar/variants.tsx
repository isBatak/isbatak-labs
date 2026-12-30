import { Icon } from "@isbatak/solid-ui/icon"
import { Stack } from "@isbatak/solid-ui/stack"
import { Toolbar } from "@isbatak/solid-ui/toolbar"

export function ToolbarVariantsDemo() {
  return (
    <Stack gap="4" alignItems="flex-start">
      <Toolbar.Root aria-label="Variant outline" variant="outline">
        <Toolbar.Group value="history" aria-label="History">
          <Toolbar.Item value="undo" aria-label="Undo">
            <Icon name="undo" />
          </Toolbar.Item>
          <Toolbar.Item value="redo" aria-label="Redo">
            <Icon name="redo" />
          </Toolbar.Item>
        </Toolbar.Group>
        <Toolbar.Separator />
        <Toolbar.Group value="clipboard" aria-label="Clipboard">
          <Toolbar.Item value="copy" aria-label="Copy">
            <Icon name="copy" />
          </Toolbar.Item>
          <Toolbar.Item value="delete" aria-label="Delete">
            <Icon name="delete" />
          </Toolbar.Item>
        </Toolbar.Group>
      </Toolbar.Root>
      <Toolbar.Root aria-label="Variant subtle" variant="subtle">
        <Toolbar.Group value="history" aria-label="History">
          <Toolbar.Item value="undo" aria-label="Undo">
            <Icon name="undo" />
          </Toolbar.Item>
          <Toolbar.Item value="redo" aria-label="Redo">
            <Icon name="redo" />
          </Toolbar.Item>
        </Toolbar.Group>
        <Toolbar.Separator />
        <Toolbar.Group value="clipboard" aria-label="Clipboard">
          <Toolbar.Item value="copy" aria-label="Copy">
            <Icon name="copy" />
          </Toolbar.Item>
          <Toolbar.Item value="delete" aria-label="Delete">
            <Icon name="delete" />
          </Toolbar.Item>
        </Toolbar.Group>
      </Toolbar.Root>
      <Toolbar.Root aria-label="Variant plain" variant="plain">
        <Toolbar.Group value="history" aria-label="History">
          <Toolbar.Item value="undo" aria-label="Undo">
            <Icon name="undo" />
          </Toolbar.Item>
          <Toolbar.Item value="redo" aria-label="Redo">
            <Icon name="redo" />
          </Toolbar.Item>
        </Toolbar.Group>
        <Toolbar.Separator />
        <Toolbar.Group value="clipboard" aria-label="Clipboard">
          <Toolbar.Item value="copy" aria-label="Copy">
            <Icon name="copy" />
          </Toolbar.Item>
          <Toolbar.Item value="delete" aria-label="Delete">
            <Icon name="delete" />
          </Toolbar.Item>
        </Toolbar.Group>
      </Toolbar.Root>
    </Stack>
  )
}
