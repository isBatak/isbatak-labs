import { Icon } from "@isbatak/react-ui/icon"
import { Toolbar } from "@isbatak/react-ui/toolbar"

export function ToolbarDisabledDemo() {
  return (
    <Toolbar.Root aria-label="Editor">
      <Toolbar.Group value="history" aria-label="History">
        <Toolbar.Item value="undo" aria-label="Undo">
          <Icon name="undo" />
        </Toolbar.Item>
        <Toolbar.Item value="redo" aria-label="Redo" disabled>
          <Icon name="redo" />
        </Toolbar.Item>
      </Toolbar.Group>
      <Toolbar.Separator />
      <Toolbar.Item value="copy" aria-label="Copy">
        <Icon name="copy" />
      </Toolbar.Item>
      <Toolbar.Item value="delete" aria-label="Delete" disabled focusableWhenDisabled>
        <Icon name="delete" />
      </Toolbar.Item>
    </Toolbar.Root>
  )
}
