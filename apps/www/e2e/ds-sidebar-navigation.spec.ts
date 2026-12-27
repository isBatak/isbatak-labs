import { instant } from "@next/playwright"
import { expect, test } from "@playwright/test"

test("DS sidebar link prefetches the full component page", async ({ page }) => {
  await page.goto("/ds/components/accordion")
  const sidebar = page.getByRole("navigation", { name: "Components" })
  await sidebar.getByRole("row", { name: "Data Display" }).click()
  const link = sidebar.locator('a[href="/ds/components/badge"]')
  await expect(link).toBeVisible()
  const main = page.getByRole("main")

  await instant(page, async () => {
    await link.click()
    await page.waitForURL((url) => url.pathname === "/ds/components/badge" && url.search === "")

    await expect(sidebar).toBeVisible()
    await expect(main.getByRole("heading", { level: 1, name: "Badge" })).toBeVisible()
    await expect(main.getByText("A short label for status, counts or categories.")).toBeVisible()
    await expect(main.getByRole("button", { name: "Code", exact: true }).first()).toBeVisible()
    await expect(main.getByRole("button", { name: "Copy code" })).not.toHaveCount(0)
  })

  await expect(main.getByRole("heading", { name: "Examples", exact: true })).toBeVisible()
})
