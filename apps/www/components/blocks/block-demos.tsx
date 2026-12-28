import { type ReactNode, Suspense } from "react"

import { Dashboard } from "./dashboard"
import { FolderTabs } from "./folder-tabs"
import { TimeInput } from "./time-input"
import { TimePickerDropdown } from "./time-picker-dropdown"
import { TimeWheelsDemo } from "./time-wheels-demo"

export const blockDemos: Record<string, ReactNode> = {
  dashboard: <Dashboard />,
  "folder-tabs": <FolderTabs />,
  "time-wheels": <TimeWheelsDemo />,
  "time-picker-dropdown": <TimePickerDropdown />,
  "time-input": (
    <Suspense>
      <TimeInput />
    </Suspense>
  ),
}
