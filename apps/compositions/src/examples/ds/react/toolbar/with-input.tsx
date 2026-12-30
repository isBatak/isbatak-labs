import { Icon } from "@isbatak/react-ui/icon"
import { Toolbar } from "@isbatak/react-ui/toolbar"

export function ToolbarWithInputDemo() {
  return (
    <Toolbar.Root aria-label="Search">
      <Toolbar.Item value="filter" aria-label="Filter">
        <Icon name="filter" />
      </Toolbar.Item>
      <Toolbar.Input value="find" placeholder="Find" aria-label="Find" w="40" />
      <Toolbar.Item value="previous" aria-label="Previous match">
        <Icon name="arrow-up" />
      </Toolbar.Item>
      <Toolbar.Item value="next" aria-label="Next match">
        <Icon name="arrow-down" />
      </Toolbar.Item>
    </Toolbar.Root>
  )
}
