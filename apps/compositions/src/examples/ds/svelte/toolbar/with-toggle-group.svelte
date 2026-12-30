<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { ToggleGroup } from "@isbatak/svelte-ui/toggle-group"
  import { Toolbar } from "@isbatak/svelte-ui/toolbar"
  import { css } from "styled-system/css"
</script>

<Toolbar.Root aria-label="Formatting">
  <Toolbar.Context>
    {#snippet children(toolbar)}
      <ToggleGroup.Root
        multiple
        defaultValue={["bold"]}
        {toolbar}
        aria-label="Text style"
        unstyled
        class={css({ display: "flex", gap: "1" })}
      >
        <Toolbar.Item value="bold">
          {#snippet asChild(props)}
            <ToggleGroup.Item {...props()} value="bold" aria-label="Bold" unstyled>
              <Icon name="bold" />
            </ToggleGroup.Item>
          {/snippet}
        </Toolbar.Item>
        <Toolbar.Item value="italic">
          {#snippet asChild(props)}
            <ToggleGroup.Item {...props()} value="italic" aria-label="Italic" unstyled>
              <Icon name="italic" />
            </ToggleGroup.Item>
          {/snippet}
        </Toolbar.Item>
        <Toolbar.Item value="underline">
          {#snippet asChild(props)}
            <ToggleGroup.Item {...props()} value="underline" aria-label="Underline" unstyled>
              <Icon name="underline" />
            </ToggleGroup.Item>
          {/snippet}
        </Toolbar.Item>
      </ToggleGroup.Root>
    {/snippet}
  </Toolbar.Context>
  <Toolbar.Separator />
  <Toolbar.Item value="link" aria-label="Add link">
    <Icon name="link" />
  </Toolbar.Item>
</Toolbar.Root>
