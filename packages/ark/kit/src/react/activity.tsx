import * as React from "react"

/** React 19.0, 19.1 and `preact/compat` have no `Activity`, and importing it by name breaks their builds. */
const Activity = { ...React }.Activity as typeof React.Activity | undefined

type HideMode = "display-none" | "activity"

/** `display-none` in place of `activity` where React has no `<Activity>`. */
export const supportedHideMode = (mode: HideMode | undefined): HideMode =>
  mode === "activity" && Activity ? "activity" : "display-none"

export function activityWrap(visible: boolean) {
  if (!Activity) return undefined
  const Component = Activity
  return (element: React.ReactNode) => <Component mode={visible ? "visible" : "hidden"}>{element}</Component>
}
