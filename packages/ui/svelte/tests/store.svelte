<script lang="ts">
  import { Tabs, useTabs } from "../src/components/tabs"

  const id = $props.id()
  const tabs = useTabs({ id, defaultValue: "one" })
</script>

<output>{tabs.api.value}</output>
<Tabs.RootProvider value={tabs} lazyMount>
  <Tabs.List>
    <Tabs.Trigger value="one">One</Tabs.Trigger>
    <Tabs.Trigger value="two">Two</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="one">First</Tabs.Content>
  <Tabs.Content value="two">Second</Tabs.Content>
</Tabs.RootProvider>
