import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { DsMobileBar } from "../../components/ds/ds-mobile-bar"
import type { DsNavSections } from "../../components/ds/ds-nav"
import { dsNavNodes } from "../../components/ds/ds-nav-data"
import { DsPanel } from "../../components/ds/ds-panel"
import { DsSidebar } from "../../components/ds/ds-sidebar"
import { SiteHeader } from "../../components/layout/site-header"

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  const sections: DsNavSections = {
    components: dsNavNodes("components"),
    styles: dsNavNodes("styles"),
    icons: dsNavNodes("icons"),
  }

  return (
    <styled.div data-shell bg="bg.shell" pt={{ base: "calc({sizes.header} + {sizes.subnav})", lg: "0" }}>
      <SiteHeader size="full" shell />
      <DsMobileBar sections={sections} />
      <styled.div display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", lg: "{sizes.60} minmax(0, 1fr)" }}>
        <DsSidebar sections={sections} />
        <DsPanel>{children}</DsPanel>
      </styled.div>
    </styled.div>
  )
}
