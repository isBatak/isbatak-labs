import { Tabs } from "@isbatak/react-ui/tabs"

export function TabsCustomIndicatorDemo() {
  return (
    <Tabs.Root
      minW="sm"
      defaultValue="members"
      variant="plain"
      colorPalette="orange"
      css={{
        "--segment-indicator-bg": "colors.colorPalette.solid",
        "--segment-indicator-shadow": "shadows.glaze",
        "--segment-radius": "radii.full",
        "--segment-indicator-fg": "colors.colorPalette.contrast",
      }}
    >
      <Tabs.List>
        <Tabs.Trigger value="members">Members</Tabs.Trigger>
        <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
        <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        <Tabs.Indicator cornerShape="round" />
      </Tabs.List>
      <Tabs.Content value="members">Manage your team members.</Tabs.Content>
      <Tabs.Content value="projects">Manage your projects.</Tabs.Content>
      <Tabs.Content value="settings">Manage your settings.</Tabs.Content>
    </Tabs.Root>
  )
}
