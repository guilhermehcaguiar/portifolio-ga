import { expect, test, type Page } from "@playwright/test";

const LOCALES = [
  { path: "/", lang: "pt-BR", other: "EN English", copy: "pt" },
  { path: "/en", lang: "en", other: "PT Português (Brasil)", copy: "en" },
] as const;

const TEXT = {
  pt: {
    filtered: "2 de 7 projetos usam Python",
    total: "7 projetos",
    contactQuery: "contat",
    copied: "E-mail copiado",
  },
  en: {
    filtered: "2 of 7 projects use Python",
    total: "7 projects",
    contactQuery: "contact",
    copied: "Email copied",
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
        page.getByRole("heading", {
          level: 1,
          name: "Guilherme Aguiar",
          exact: true,
        }),
      ).toHaveCount(1);
      for (const id of SECTIONS)
        await expect(page.locator(`#${id}`)).toHaveCount(1);

      const rows = page.locator("#projetos li[data-project]");
      await expect(rows).toHaveCount(7);
      await expect(rows.first().getByRole("link")).toHaveAttribute(
        "href",
        "#case",
      );
      await expect(
        rows.filter({ hasText: "TransLog" }).getByRole("button"),
      ).toBeVisible();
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
      expect(structure).toEqual({
        duplicates: [],
        missing: [],
        overflow: false,
      });

      // Movimento reduzido: sem 3D, ilustração estática e sem animação no nome.
      await expect(page.locator("[data-hero-stage]")).toHaveAttribute(
        "data-status",
        "static",
      );
      await expect(page.locator("[data-hero-stage] canvas")).toHaveCount(0);
      await expect(page.locator("[data-hero-stage] svg")).toBeVisible();
      expect(
        await page
          .locator("h1 i")
          .first()
          .evaluate((node) => getComputedStyle(node).animationName),
      ).toBe("none");

      const shot = page.locator("#case img").first();
      await shot.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          shot.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
        )
        .toBe(true);

      if (locale.lang === "en")
        await expect(page.locator("body")).not.toContainText(
          /Ver projetos|Índice de projetos|Copiar e-mail/,
        );
      expect(errors).toEqual([]);
    });

    test("filtro por tecnologia", async ({ page }) => {
      await page.goto(locale.path);
      const filter = page.locator("[data-index-filter]");
      const status = filter.getByRole("status");
      await expect(status).toHaveText(text.total);
      await filter.getByRole("button", { name: "Python", exact: true }).click();
      await expect(status).toHaveText(text.filtered);
      await expect(page.locator("li[data-project][data-dim]")).toHaveCount(5);
      await expect(
        filter.getByRole("button", { name: "Python", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await filter.getByRole("button").first().click();
      await expect(page.locator("li[data-project][data-dim]")).toHaveCount(0);
      await expect(status).toHaveText(text.total);
    });

    test("cartão de detalhe do projeto", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("body")).not.toContainText(/VetCare/);
      const row = page.locator("#projetos li[data-project='translog']");
      await row.getByRole("button").click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByRole("heading", { name: "TransLog" }),
      ).toBeVisible();
      await expect(
        dialog.locator('a[href^="https://github.com/"][target="_blank"]'),
      ).toHaveAttribute("rel", "noopener noreferrer");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(row.getByRole("button")).toBeFocused();
    });

    test("menu, idioma e paleta de comandos", async ({ page }) => {
      await page.goto(locale.path);

      if (page.viewportSize()!.width < 900) {
        const toggle = page.locator('button[aria-controls="mobile-menu"]');
        await toggle.focus();
        await page.keyboard.press("Enter");
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#mobile-menu a").first()).toBeFocused();
        // O menu cobre a tela e o fundo fica travado e fora do foco.
        const panel = await page.locator("#mobile-menu").boundingBox();
        expect(panel!.height).toBeGreaterThan(page.viewportSize()!.height - 80);
        await expect(page.locator("#conteudo")).toHaveJSProperty("inert", true);
        const before = await page.evaluate(() => scrollY);
        await page.mouse.wheel(0, 600);
        await page.waitForTimeout(200);
        expect(await page.evaluate(() => scrollY)).toBe(before);
        await page.keyboard.press("Escape");
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(toggle).toBeFocused();
        await expect(page.locator("#conteudo")).toHaveJSProperty(
          "inert",
          false,
        );
        await toggle.click();
        await page.locator('#mobile-menu a[href="#projetos"]').click();
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#projetos")).toBeFocused();
      }

      // Busca: botão "Buscar" na barra (PC) ou item dentro do menu (celular).
      const dialog = page.getByRole("dialog");
      if (page.viewportSize()!.width < 900) {
        await expect(
          page.getByRole("button", { name: /^(Buscar|Search)/ }),
        ).toBeHidden();
        await page.locator('button[aria-controls="mobile-menu"]').click();
        await page
          .getByRole("button", {
            name: locale.lang === "en" ? "Search the site" : "Buscar no site",
          })
          .click();
        await expect(page.locator("#mobile-menu")).toBeHidden();
      } else {
        await page.getByRole("button", { name: /^(Buscar|Search)/ }).click();
      }
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();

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
      await expect(page.locator("html")).not.toHaveAttribute(
        "lang",
        locale.lang,
      );
      await expect(page.getByRole("main")).toHaveCount(1);
    });

    test("tema segue o sistema sem escolha salva", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto(locale.path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(
        page.locator('meta[name="theme-color"]').first(),
      ).toHaveAttribute("content", "#0F0F0E");
    });

    test("miniaturas reais no índice do celular", async ({ page }) => {
      await page.goto(locale.path);
      const thumbs = page.locator("[data-thumb]");
      await expect(thumbs).toHaveCount(2);
      if (page.viewportSize()!.width < 900)
        await expect(thumbs.first()).toBeVisible();
      else await expect(thumbs.first()).toBeHidden();
    });

    test("copiar e-mail e tema persistente", async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.goto(locale.path);
      await page
        .getByRole("button", { name: /guilherme\.ghca@hotmail\.com/ })
        .click();
      await expect(page.locator("[data-toast]")).toHaveText(text.copied);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "guilherme.ghca@hotmail.com",
      );

      const html = page.locator("html");
      await expect(html).toHaveAttribute("data-theme", "light");
      await page.getByRole("button", { name: /tema|theme/i }).click();
      await expect(html).toHaveAttribute("data-theme", "dark");
      await page.reload();
      await expect(html).toHaveAttribute("data-theme", "dark");
    });
  });
}
