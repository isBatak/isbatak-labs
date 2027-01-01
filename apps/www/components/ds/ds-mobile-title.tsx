"use client"

import { usePathname } from "next/navigation"

import { sectionLabels, sectionOf } from "./ds-sections"

export function DsMobileTitle() {
  return sectionLabels[sectionOf(usePathname())]
}
