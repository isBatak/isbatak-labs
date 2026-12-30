import { Icon } from "@isbatak/react-ui/icon"
import { Toolbar } from "@isbatak/react-ui/toolbar"

export function ToolbarDemo() {
  return (
    <Toolbar.Root aria-label="Editor">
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
      <Toolbar.Separator />
      <Toolbar.Item value="publish">Publish</Toolbar.Item>
      <Toolbar.Link value="help" href="#help">
        Help
      </Toolbar.Link>
    </Toolbar.Root>
  )
}
