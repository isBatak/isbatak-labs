import type { ReactNode } from "react"

import { prototypeNavNodes } from "../../components/catalog/prototype-nav-data"
import { DocsPage } from "../../components/layout/docs-page"

export default function ExperimentsLayout({ children }: { children: ReactNode }) {
  const nodes = prototypeNavNodes()

  return (
    <DocsPage.Root>
      <DocsPage.Header />
      <DocsPage.MobileBar>
        <DocsPage.NavDrawer title="Experiments">
          <DocsPage.Nav nodes={nodes} label="Experiments" variant="subtle" />
        </DocsPage.NavDrawer>
        <DocsPage.MobileTitle>Experiments</DocsPage.MobileTitle>
      </DocsPage.MobileBar>
      <DocsPage.Body>
        <DocsPage.Sidebar>
          <DocsPage.Nav nodes={nodes} label="Experiments" variant="raised" />
        </DocsPage.Sidebar>
        <DocsPage.Panel>
          <DocsPage.Content>{children}</DocsPage.Content>
          <DocsPage.Footer />
        </DocsPage.Panel>
      </DocsPage.Body>
    </DocsPage.Root>
  )
}
