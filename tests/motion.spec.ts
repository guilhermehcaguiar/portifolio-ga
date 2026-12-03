import { expect, test } from "@playwright/test";

// Caminho animado (sem movimento reduzido), só no desktop: 3D, abertura que
// recua, case guiado pela rolagem e navegação ativa.
test("3D, rolagem entre seções e case guiado", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  const stage = page.locator("[data-hero-stage]");
  await expect(stage).toHaveAttribute("data-status", "ready", {
    timeout: 15_000,
  });
  await expect(page.locator("[data-hero-stage] canvas")).toHaveCount(1);

  const scrollPage = (y: number) =>
    page.evaluate((top) => window.scrollTo(0, top), y);

  await scrollPage(450);
  await expect
    .poll(() =>
      page
        .locator("[data-hero-content]")
        .evaluate((el) => getComputedStyle(el).transform),
    )
    .not.toBe("none");

  const caseTop = await page.locator("#case").evaluate((el) => {
    const story = el as HTMLElement;
    return story.offsetTop + (story.offsetHeight - innerHeight) * 0.5;
  });
  await scrollPage(caseTop);
  await expect(page.locator('#case [aria-current="step"]')).toContainText(
    "Catálogo",
  );
  await expect(page.locator('header a[href="#case"]')).toHaveAttribute(
    "aria-current",
    "location",
  );

  const aboutTop = await page
    .locator("#sobre")
    .evaluate((el) => (el as HTMLElement).offsetTop);
  await scrollPage(aboutTop);
  await expect(page.locator('header a[href="#sobre"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(page.locator("[data-rail]")).toHaveAttribute(
    "data-visible",
    "true",
  );

  await scrollPage(0);
  await expect(page.locator("header a[aria-current]")).toHaveCount(0);
  expect(errors).toEqual([]);
});
