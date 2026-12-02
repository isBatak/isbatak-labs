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

const openContent = (page: Page, scope: "popover" | "tooltip") =>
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

export const scenarios: Scenario[] = [
  tabsScenario("tabs-raw"),
  tabsScenario("tabs-ark"),
  popoverScenario("popover-raw"),
  popoverScenario("popover-ark"),
  tooltipScenario("tooltip-raw"),
  tooltipScenario("tooltip-ark"),
]
