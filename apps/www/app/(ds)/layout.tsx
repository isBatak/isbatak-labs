import type { ReactNode } from "react"

import { DsMobileTitle } from "../../components/ds/ds-mobile-title"
import { DsNav, type DsNavSections } from "../../components/ds/ds-nav"
import { dsNavNodes } from "../../components/ds/ds-nav-data"
import { DocsPage } from "../../components/layout/docs-page"

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  const sections: DsNavSections = {
    components: dsNavNodes("components"),
    styles: dsNavNodes("styles"),
    icons: dsNavNodes("icons"),
  }

  return (
    <DocsPage.Root>
      <DocsPage.Header />
      <DocsPage.MobileBar>
        <DocsPage.NavDrawer title="Design system">
          <DsNav sections={sections} variant="subtle" />
        </DocsPage.NavDrawer>
        <DocsPage.MobileTitle>
          <DsMobileTitle />
        </DocsPage.MobileTitle>
      </DocsPage.MobileBar>
      <DocsPage.Body>
        <DocsPage.Sidebar>
          <DsNav sections={sections} variant="raised" />
        </DocsPage.Sidebar>
        <DocsPage.Panel>
          <DocsPage.Content>{children}</DocsPage.Content>
          <DocsPage.Footer />
        </DocsPage.Panel>
      </DocsPage.Body>
    </DocsPage.Root>
  )
}
