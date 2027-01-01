import { styled } from "styled-system/jsx"

import { DsNav, type DsNavSections } from "./ds-nav"

const Aside = styled("aside", {
  base: {
    display: { base: "none", lg: "block" },
    position: "sticky",
    top: "{sizes.header}",
    alignSelf: "start",
    h: "calc(100dvh - {sizes.header})",
    pt: "2",
    px: "4",
  },
})

export function DsSidebar({ sections }: { sections: DsNavSections }) {
  return (
    <Aside>
      <DsNav sections={sections} variant="raised" />
    </Aside>
  )
}
