import { expect, test, type Page } from "@playwright/test";

const LOCALES = [
  { path: "/", lang: "pt-BR", other: "English", copy: "pt" },
  { path: "/en", lang: "en", other: "Português (Brasil)", copy: "en" },
] as const;

const TEXT = {
  pt: {
    filtered: "3 de 8 projetos usam Python",
    total: "8 projetos",
    contactQuery: "contat",
    copied: "E-mail copiado",
    copy: "Copiar e-mail",
  },
  en: {
    filtered: "3 of 8 projects use Python",
    total: "8 projects",
    contactQuery: "contact",
    copied: "Email copied",
    copy: "Copy email",
  },
} as const;

const SECTIONS = [
  "inicio",
  "projetos",
  "case",
  "sobre",
  "stack",
  "beyond-the-code",
  "contato",
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

for (const locale of LOCALES) {
  const text = TEXT[locale.copy];

  test.describe(locale.lang, () => {
    test("conteúdo, estrutura e destinos reais", async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(locale.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale.lang);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(
        page.getByRole("heading", { level: 1, name: "Guilherme Aguiar", exact: true }),
      ).toHaveCount(1);
      for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toHaveCount(1);

      const rows = page.locator("#projetos .index-row");
      await expect(rows).toHaveCount(8);
      await expect(rows.first().getByRole("link")).toHaveAttribute("href", "#case");
      await expect(
        page.getByRole("link", { name: "TransLog" }),
      ).toHaveAttribute("href", "https://translogbr.vercel.app/");
      await expect(
        page.locator('#case a[href="https://alambradowear.vercel.app/"]'),
      ).toHaveCount(1);
      await expect(
        page.locator('#contato a[href="mailto:guilherme.ghca@hotmail.com"]'),
      ).toHaveCount(1);

      const structure = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
        return {
          duplicates: ids.filter((id, i) => ids.indexOf(id) !== i),
          missing: [...document.querySelectorAll('a[href^="#"]')]
            .map((a) => a.getAttribute("href")!)
            .filter((href) => !document.querySelector(href)),
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      });
      expect(structure).toEqual({ duplicates: [], missing: [], overflow: false });

      // Movimento reduzido: sem 3D, ilustração estática e sem animação no nome.
      await expect(page.locator(".hero-stage")).toHaveAttribute("data-status", "static");
      await expect(page.locator(".hero-canvas canvas")).toHaveCount(0);
      await expect(page.locator(".layers-illustration")).toBeVisible();
      expect(
        await page
          .locator(".hero-name i")
          .first()
          .evaluate((node) => getComputedStyle(node).animationName),
      ).toBe("none");

      const shot = page.locator("#case img").first();
      await shot.scrollIntoViewIfNeeded();
      await expect
        .poll(() => shot.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true);

      if (locale.lang === "en")
        await expect(page.locator("body")).not.toContainText(
          /Ver projetos|Índice de projetos|Copiar e-mail/,
        );
      expect(errors).toEqual([]);
    });

    test("filtro por tecnologia", async ({ page }) => {
      await page.goto(locale.path);
      const filter = page.locator(".index-filter");
      const status = filter.getByRole("status");
      await expect(status).toHaveText(text.total);
      await filter.getByRole("button", { name: "Python", exact: true }).click();
      await expect(status).toHaveText(text.filtered);
      await expect(page.locator(".index-row[data-dim]")).toHaveCount(5);
      await expect(
        filter.getByRole("button", { name: "Python", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await filter.getByRole("button").first().click();
      await expect(page.locator(".index-row[data-dim]")).toHaveCount(0);
      await expect(status).toHaveText(text.total);
    });

    test("menu, idioma e paleta de comandos", async ({ page }) => {
      await page.goto(locale.path);

      if (page.viewportSize()!.width < 900) {
        const toggle = page.locator('button[aria-controls="mobile-menu"]');
        await toggle.focus();
        await page.keyboard.press("Enter");
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#mobile-menu a").first()).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(toggle).toBeFocused();
        await toggle.click();
        await page.locator('#mobile-menu a[href="#projetos"]').click();
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#projetos")).toBeFocused();
      }

      await page.locator("body").press("/");
      const palette = page.getByRole("dialog");
      await expect(palette).toBeVisible();
      await expect(palette.getByRole("combobox")).toBeFocused();
      await page.keyboard.type(text.contactQuery);
      await expect(palette.getByRole("option").first()).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await page.keyboard.press("Enter");
      await expect(palette).toBeHidden();
      await expect(page.locator("#contato")).toBeFocused();

      await page.getByRole("link", { name: locale.other, exact: true }).click();
      await expect(page.locator("html")).not.toHaveAttribute("lang", locale.lang);
      await expect(page.getByRole("main")).toHaveCount(1);
    });

    test("copiar e-mail e tema persistente", async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.goto(locale.path);
      await page.getByRole("button", { name: new RegExp(text.copy) }).click();
      await expect(page.locator(".toast")).toHaveText(text.copied);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "guilherme.ghca@hotmail.com",
      );

      const html = page.locator("html");
      await expect(html).toHaveAttribute("data-theme", "light");
      await page.locator(".nav-tools .tool-icon").first().click();
      await expect(html).toHaveAttribute("data-theme", "dark");
      await page.reload();
      await expect(html).toHaveAttribute("data-theme", "dark");
    });
  });
}
