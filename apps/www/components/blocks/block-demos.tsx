import type { ReactNode } from "react"

import { Dashboard } from "./dashboard"
import { FolderTabs } from "./folder-tabs"

export const blockDemos: Record<string, ReactNode> = {
  dashboard: <Dashboard />,
  "folder-tabs": <FolderTabs />,
}
