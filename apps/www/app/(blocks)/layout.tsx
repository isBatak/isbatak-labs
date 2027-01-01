import type { ReactNode } from "react"

import { blockNavNodes } from "../../components/blocks/block-nav-data"
import { DocsPage } from "../../components/layout/docs-page"

export default function BlocksLayout({ children }: { children: ReactNode }) {
  const nodes = blockNavNodes()

  return (
    <DocsPage.Root>
      <DocsPage.Header />
      <DocsPage.MobileBar>
        <DocsPage.NavDrawer title="Blocks">
          <DocsPage.Nav nodes={nodes} label="Blocks" variant="subtle" />
        </DocsPage.NavDrawer>
        <DocsPage.MobileTitle>Blocks</DocsPage.MobileTitle>
      </DocsPage.MobileBar>
      <DocsPage.Body>
        <DocsPage.Sidebar>
          <DocsPage.Nav nodes={nodes} label="Blocks" variant="raised" />
        </DocsPage.Sidebar>
        <DocsPage.Panel>
          <DocsPage.Content>{children}</DocsPage.Content>
          <DocsPage.Footer />
        </DocsPage.Panel>
      </DocsPage.Body>
    </DocsPage.Root>
  )
}
