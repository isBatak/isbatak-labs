import { Avatar } from "@isbatak/react-ui/avatar"
import { Icon } from "@isbatak/react-ui/icon"
import { Sidebar } from "@isbatak/react-ui/sidebar"

export function SidebarRaisedDemo() {
  return (
    <Sidebar.Root itemVariant="raised" aria-label="Main">
      <Sidebar.Section>
        <Sidebar.SectionTitle>Workspace</Sidebar.SectionTitle>
        <Sidebar.SectionContent>
          <Sidebar.NavItem href="#home" aria-current="page">
            <Sidebar.NavItemStartElement>
              <Icon name="home" />
            </Sidebar.NavItemStartElement>
            <Sidebar.NavItemText>Home</Sidebar.NavItemText>
          </Sidebar.NavItem>
          <Sidebar.NavItem href="#inbox">
            <Sidebar.NavItemStartElement>
              <Icon name="mail" />
            </Sidebar.NavItemStartElement>
            <Sidebar.NavItemText>Inbox</Sidebar.NavItemText>
          </Sidebar.NavItem>
          <Sidebar.NavItem href="#projects">
            <Sidebar.NavItemStartElement>
              <Icon name="folder" />
            </Sidebar.NavItemStartElement>
            <Sidebar.NavItemText>Projects</Sidebar.NavItemText>
            <Sidebar.NavItemEndElement>
              <Icon name="chevron-right" />
            </Sidebar.NavItemEndElement>
          </Sidebar.NavItem>
        </Sidebar.SectionContent>
      </Sidebar.Section>
      <Sidebar.Separator />
      <Sidebar.Section>
        <Sidebar.SectionTitle>Painters</Sidebar.SectionTitle>
        <Sidebar.SectionContent>
          <Sidebar.MenuItem aria-current="true">
            <Sidebar.MenuItemStartElement>
              <Avatar.Root shape="rounded">
                <Avatar.Fallback name="Claude Monet" />
                <Avatar.Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Claude_Monet_1899_Nadar_crop.jpg/330px-Claude_Monet_1899_Nadar_crop.jpg" />
              </Avatar.Root>
            </Sidebar.MenuItemStartElement>
            <Sidebar.MenuItemText>
              <Sidebar.MenuItemTextTitle>Claude Monet</Sidebar.MenuItemTextTitle>
              <Sidebar.MenuItemTextDescription>Impressionism</Sidebar.MenuItemTextDescription>
            </Sidebar.MenuItemText>
          </Sidebar.MenuItem>
          <Sidebar.MenuItem>
            <Sidebar.MenuItemStartElement>
              <Avatar.Root shape="rounded">
                <Avatar.Fallback name="Rembrandt van Rijn" />
                <Avatar.Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg/330px-Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg" />
              </Avatar.Root>
            </Sidebar.MenuItemStartElement>
            <Sidebar.MenuItemText>
              <Sidebar.MenuItemTextTitle>Rembrandt van Rijn</Sidebar.MenuItemTextTitle>
              <Sidebar.MenuItemTextDescription>Dutch Golden Age</Sidebar.MenuItemTextDescription>
            </Sidebar.MenuItemText>
          </Sidebar.MenuItem>
        </Sidebar.SectionContent>
      </Sidebar.Section>
    </Sidebar.Root>
  )
}
