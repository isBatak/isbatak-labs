import { iconNames } from "@isbatak/icons"

import type { IconName } from "../../ui/icon"

export interface NavNode {
  id: string
  title: string
  icon: IconName
  permalink?: string
  prototype?: boolean
  children?: NavNode[]
}

interface NavSource {
  title: string
  permalink: string
  icon?: string | undefined
}

const isIconName = (name: string | undefined): name is IconName => iconNames.some((icon) => icon === name)

export const toNavNode = ({ title, permalink, icon }: NavSource, fallback: IconName): NavNode => ({
  id: permalink,
  title,
  permalink,
  icon: isIconName(icon) ? icon : fallback,
})
