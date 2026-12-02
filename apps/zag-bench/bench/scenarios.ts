import type { Page } from "playwright"

import type { FixtureName } from "../src/fixtures/names.ts"

export interface ScenarioOptions {
  count: number
  rounds: number
}

export interface Scenario {
  fixture: FixtureName
  interact: (page: Page, options: ScenarioOptions) => Promise<void>
}

const rerenderParent = (page: Page) => page.getByTestId("rerender-parent").click()

const openContent = (page: Page, scope: "popover" | "tooltip" | "select" | "combobox" | "menu" | "dialog") =>
  page.locator(`[data-${scope}-content][data-state="open"]`)

const tabsScenario = (fixture: FixtureName): Scenario => ({
  fixture,
  interact: async (page, { count, rounds }) => {
    for (let round = 0; round < rounds; round++) {
      await page
        .getByRole("tab", { name: "Settings" })
        .nth(round % count)
        .click()
      await page.keyboard.press("ArrowLeft")
      await page.keyboard.press("End")
      await page.keyboard.press("Home")
      await rerenderParent(page)
    }
  },
})

const popoverScenario = (fixture: FixtureName): Scenario => ({
  fixture,
  interact: async (page, { count, rounds }) => {
    for (let round = 0; round < rounds; round++) {
      await page
        .getByRole("button", { name: "Edit" })
        .nth(round % count)
        .click()
      await openContent(page, "popover").waitFor()
      await page.keyboard.press("Escape")
      await openContent(page, "popover").waitFor({ state: "detached" })
      await rerenderParent(page)
    }
  },
})

const tooltipScenario = (fixture: FixtureName): Scenario => ({
  fixture,
  interact: async (page, { count, rounds }) => {
    for (let round = 0; round < rounds; round++) {
      await page.getByRole("button", { name: `Row ${(round % count) + 1}`, exact: true }).hover()
      await openContent(page, "tooltip").waitFor()
      await page.getByRole("button", { name: "Outside" }).hover()
      await openContent(page, "tooltip").waitFor({ state: "detached" })
      await rerenderParent(page)
    }
  },
})

const toggleOpen = async (page: Page, scope: Parameters<typeof openContent>[1], open: () => Promise<void>) => {
  await open()
  await openContent(page, scope).waitFor()
}

const waitFocused = (page: Page, part: "select-list" | "menu-content") => page.locator(`[data-${part}]:focus`).waitFor()

const nextFrames = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

const waitClosed = async (page: Page, scope: Parameters<typeof openContent>[1]) => {
  await openContent(page, scope).waitFor({ state: "detached" })
  await nextFrames(page)
}

const dashboardScenario = (fixture: FixtureName): Scenario => ({
  fixture,
  interact: async (page, { count, rounds }) => {
    const click = (role: "button" | "tab" | "combobox", name: string) =>
      page.getByRole(role, { name, exact: true }).click()
    for (let round = 0; round < rounds; round++) {
      const row = `Row ${(round % count) + 1}`
      await toggleOpen(page, "select", () => click("combobox", "Sort by"))
      await waitFocused(page, "select-list")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await waitClosed(page, "select")
      await toggleOpen(page, "combobox", () => page.getByRole("combobox", { name: "Owner", exact: true }).fill("go"))
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await waitClosed(page, "combobox")
      await click("button", "Clear value")
      await toggleOpen(page, "tooltip", () => page.getByRole("button", { name: row, exact: true }).hover())
      await page.getByRole("button", { name: "Outside" }).hover()
      await waitClosed(page, "tooltip")
      await toggleOpen(page, "popover", () => click("button", `Quick edit ${row}`))
      await page.keyboard.press("Escape")
      await waitClosed(page, "popover")
      await toggleOpen(page, "menu", () => click("button", `Actions for ${row}`))
      await waitFocused(page, "menu-content")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await openContent(page, "dialog").waitFor()
      await page.keyboard.press("Escape")
      await waitClosed(page, "dialog")
      await click("tab", "Settings")
      await click("button", "Columns")
      await page.getByText("Status column", { exact: true }).click()
      await click("button", "Display")
      await page.getByText("Highlight rows", { exact: true }).click()
      await click("button", round % 2 === 0 ? "Compact" : "Comfortable")
      await click("button", "Columns")
      await click("button", "Display")
      await click("tab", "Rows")
      await rerenderParent(page)
    }
  },
})

export const scenarios: Scenario[] = [
  tabsScenario("tabs-raw"),
  tabsScenario("tabs-ark"),
  popoverScenario("popover-raw"),
  popoverScenario("popover-ark"),
  tooltipScenario("tooltip-raw"),
  tooltipScenario("tooltip-ark"),
  dashboardScenario("dashboard-raw"),
  dashboardScenario("dashboard-ark"),
]
