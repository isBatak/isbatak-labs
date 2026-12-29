import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { DsToc, type TocEntry } from "./ds-toc"

interface DsDocLayoutProps {
  toc: TocEntry[]
  children: ReactNode
}

export function DsDocLayout({ toc, children }: DsDocLayoutProps) {
  return (
    <styled.div
      display="grid"
      gridTemplateColumns={{
        base: "minmax(0, 1fr)",
        xl: "minmax(0, 1fr) {sizes.56}",
      }}
      columnGap="16"
      px={{ base: "5", md: "10" }}
    >
      <styled.article minW="0" w="full" maxW="2xl" justifySelf="center" pt={{ base: "10", md: "14" }} pb="24">
        {children}
      </styled.article>
      <DsToc toc={toc} />
    </styled.div>
  )
}
