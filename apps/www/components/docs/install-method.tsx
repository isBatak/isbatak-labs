"use client"

import { Tabs } from "@isbatak/react-ui/tabs"
import type { ReactNode } from "react"

import { createPreference } from "./preference"

export type InstallMethodId = "cli" | "manual"

const useInstallMethodPreference = createPreference<InstallMethodId, InstallMethodId>(
  "docs-install",
  ["cli", "manual"],
  "cli",
)

export function useInstallMethod() {
  const [installMethod, setInstallMethod] = useInstallMethodPreference()
  return { installMethod, setInstallMethod }
}

export function InstallMethodTabs({ cli, manual }: Record<InstallMethodId, ReactNode>) {
  const { installMethod, setInstallMethod } = useInstallMethod()

  return (
    <Tabs.Root
      variant="enclosed"
      size="2xs"
      my="6"
      value={installMethod}
      onValueChange={(details) => setInstallMethod(details.value as InstallMethodId)}
    >
      <Tabs.List>
        <Tabs.Trigger value="cli">shadcn CLI</Tabs.Trigger>
        <Tabs.Trigger value="manual">Manual</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="cli">{cli}</Tabs.Content>
      <Tabs.Content value="manual">{manual}</Tabs.Content>
    </Tabs.Root>
  )
}
