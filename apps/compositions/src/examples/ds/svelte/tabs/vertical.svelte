<script lang="ts">
  import { css } from "styled-system/css"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Tabs } from "@isbatak/svelte-ui/tabs"
</script>

<Stack gap="8">
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="line" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="subtle" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="enclosed" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="outline" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="plain" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
  <Tabs.Root defaultValue="projects" orientation="vertical" variant="folder" class={css({ minW: "md" })}>
    <Tabs.List>
      <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
      <Tabs.Trigger value="inbox">Inbox</Tabs.Trigger>
      <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Content value="projects">Manage your team's projects.</Tabs.Content>
    <Tabs.Content value="inbox">Read the messages sent to you.</Tabs.Content>
    <Tabs.Content value="settings">Change your notification settings.</Tabs.Content>
  </Tabs.Root>
</Stack>
