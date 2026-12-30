<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Menu } from "@isbatak/svelte-ui/menu"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Toolbar } from "@isbatak/svelte-ui/toolbar"
</script>

<Toolbar.Root aria-label="Editor">
  <Toolbar.Item value="copy" aria-label="Copy">
    <Icon name="copy" />
  </Toolbar.Item>
  <Toolbar.Item value="download" aria-label="Download">
    <Icon name="download" />
  </Toolbar.Item>
  <Toolbar.Separator />
  <Menu.Root>
    <Menu.Trigger>
      {#snippet asChild(props)}
        <Toolbar.Item {...props()} value="share">Share<Icon name="chevron-down" /></Toolbar.Item>
      {/snippet}
    </Menu.Trigger>
    <Portal>
      <Menu.Positioner>
        <Menu.Content>
          <Menu.Item value="email">Email</Menu.Item>
          <Menu.Item value="link">Copy link</Menu.Item>
        </Menu.Content>
      </Menu.Positioner>
    </Portal>
  </Menu.Root>
</Toolbar.Root>
