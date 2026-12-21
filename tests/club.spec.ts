import { test, expect } from "@playwright/test";
import axe from "axe-core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnnouncementBar } from "../src/components/AnnouncementBar";
import {
  club,
  seasonAnnouncement,
  type AnnouncementConfig,
} from "../src/config/club";

test("Duyuru modları ve dönem sınırları", () => {
  const render = (mode: AnnouncementConfig["mode"], customText = "") =>
    renderToStaticMarkup(
      createElement(AnnouncementBar, {
        config: { ...club.announcement, mode, customText },
      }),
    );
  expect(render("off")).toBe("");
  expect(render("custom", "  ")).toBe("");
  expect(render("custom", "Deneme günü")).toContain("Deneme günü");
  expect(render("evergreen")).toContain(club.announcement.evergreenText);
  expect(render("autoSeason")).toContain('aria-hidden="true"');
  const seasons = [
    "Kış",
    "Kış",
    "İlkbahar",
    "İlkbahar",
    "İlkbahar",
    "Yaz",
    "Yaz",
    "Yaz",
    "Sonbahar",
    "Sonbahar",
    "Sonbahar",
    "Kış",
  ];
  seasons.forEach((season, month) => {
    expect(seasonAnnouncement(new Date(2031, month, 1))).toBe(
      `${month === 11 ? 2032 : 2031} ${season} Dönemi Yeni Kayıtları Açık`,
    );
  });
  expect(seasonAnnouncement(new Date(2031, 11, 31, 23, 59))).toBe(
    seasonAnnouncement(new Date(2032, 0, 1)),
  );
});

test("Rotalar, atış, grup bulucu ve etkileşimler", async ({ page }, info) => {
  const errors: string[] = [];
  const routes = ["/", "/programlar", "/galeri", "/iletisim", "/kvkk"];
  const missing = ["/turnuvalar", "/olmayan-sayfa"];
  const links = new Set<string>();
  const ids = new Map<string, string[]>();
  page.on("response", (res) => {
    if (
      res.status() >= 400 &&
      !(
        res.status() === 404 &&
        res.request().isNavigationRequest() &&
        missing.includes(new URL(res.url()).pathname)
      )
    )
      errors.push(res.status() + " " + res.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    const url = msg.location().url;
    if (
      url &&
      missing.includes(new URL(url, page.url()).pathname) &&
      /^Failed to load resource:.*404/.test(msg.text())
    ) {
      console.log("Beklenen HTTP 404", url);
      return;
    }
    if (msg.type() === "error" || /hydration|hydrated/i.test(msg.text()))
      errors.push(msg.text());
  });
  const screen = async (name: string) => {
    await page.screenshot({ path: info.outputPath(name + ".png") });
  };
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const mobile = info.project.name === "mobile";
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const locations = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)];
  expect(locations.map(([, url]) => new URL(url).pathname).sort()).toEqual(
    [...routes].sort(),
  );
  for (const route of [...routes, ...missing]) {
    const res = await page.goto(route, { waitUntil: "networkidle" });
    expect(res?.status()).toBe(missing.includes(route) ? 404 : 200);
    expect(res?.request().redirectedFrom()).toBeNull();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    if (route === "/") await page.waitForTimeout(650);
    await screen(route.slice(1) || "hero");
    if (missing.includes(route)) {
      await expect(page.locator("h1")).toHaveText("Hedefi biraz kaçırdık");
    } else {
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    }
    if (route === "/") {
      await expect(
        page.getByText(/Kulüp takvimi|Turnuvalar ve duyurular/i),
      ).toHaveCount(0);
      await expect(page.locator(".medals > div")).toHaveCount(3);
      await expect(page.locator(".portrait")).toHaveCount(2);
      const menu = ["Programlar", "Galeri", "İletişim"];
      await expect(page.locator("header nav a")).toHaveText(menu);
      await expect(page.locator("footer nav a")).toHaveText(menu);
      await expect(page.locator("header .wrap .btn")).toHaveText(
        "Deneme Dersi",
      );
      await button("Sonraki fotoğraf").click();
      await expect(page.locator(".hero-img img").last()).toHaveAttribute(
        "src",
        /\/images\/saha\.webp$/,
      );
      if (mobile) {
        await button("Menüyü aç").click();
        await expect(page.locator(".drawer a")).toHaveText([
          ...menu,
          "Deneme Dersi",
        ]);
        await button("Menüyü kapat").click();
        await expect(page.getByRole("dialog")).not.toBeVisible();
      }
      const positions: number[] = [];
      for (const [name, progress] of [
        ["baslangic", 0],
        ["germe", 0.25],
        ["orta", 0.5],
        ["bitis", 1],
      ] as const) {
        await page
          .locator("#atis")
          .evaluate(
            (el, t) =>
              scrollTo(
                0,
                scrollY +
                  el.getBoundingClientRect().top +
                  (el.clientHeight - innerHeight) * t,
              ),
            progress,
          );
        if (progress === 1) {
          const peaks = await page
            .locator(".shot:visible")
            .evaluate(async (svg) => {
              const center =
                svg.querySelector<SVGGraphicsElement>("[data-center]")!;
              const ripple = svg.querySelector("[data-ripple]")!;
              const x = () => center.getScreenCTM()!.e;
              const xStart = x();
              let opacity = 0,
                travel = 0;
              const until = performance.now() + 1150;
              while (performance.now() < until) {
                await new Promise(requestAnimationFrame);
                opacity = Math.max(
                  opacity,
                  Number(getComputedStyle(ripple).opacity),
                );
                travel = Math.max(travel, Math.abs(x() - xStart));
              }
              return { opacity, travel };
            });
          console.log("İsabet", peaks);
          expect.soft(peaks.opacity).toBeGreaterThan(0.2);
          expect.soft(peaks.travel).toBeGreaterThan(0.1);
          expect.soft(peaks.travel).toBeLessThan(8);
        } else await page.waitForTimeout(1150);
        await screen(name);
        const geometry = await page.locator(".shot:visible").evaluate((svg) => {
          const point = (selector: string) => {
            const el = svg.querySelector<SVGGraphicsElement>(selector)!;
            return new DOMPoint(0, 0).matrixTransform(el.getScreenCTM()!);
          };
          const a = point("[data-tip]"),
            b = point("[data-center]");
          return {
            trail: Number(
              getComputedStyle(svg.querySelector("[data-trail]")!).opacity,
            ),
            score: Number(
              getComputedStyle(svg.querySelector("[data-score]")!).opacity,
            ),
            guideTop: document.querySelector(".guide")!.getBoundingClientRect()
              .top,
            delta: Math.hypot(a.x - b.x, a.y - b.y),
            tip: [a.x, a.y],
            center: [b.x, b.y],
            width: innerWidth,
            overflow: document.documentElement.scrollWidth - innerWidth,
          };
        });
        console.log(info.project.name, name, geometry);
        expect(geometry.overflow).toBe(0);
        expect(geometry.tip[0]).toBeGreaterThan(0);
        expect(geometry.tip[0]).toBeLessThan(geometry.width);
        expect(Math.abs(geometry.tip[1] - geometry.center[1])).toBeLessThan(
          0.1,
        );
        expect(geometry.guideTop).toBeGreaterThan(geometry.tip[1] + 16);
        positions.push(geometry.tip[0]);
        if (progress === 0.5) expect(geometry.trail).toBeGreaterThan(0.5);
        else expect(geometry.trail).toBeLessThan(0.01);
        expect(geometry.score).toBe(progress === 1 ? 0 : 1);
        if (progress === 1) expect(geometry.delta).toBeLessThan(0.6);
        else expect(geometry.delta).toBeGreaterThan(50);
      }
      const [start, draw, middle, end] = positions;
      expect(draw).toBeLessThan(start);
      expect(middle).toBeGreaterThan(start);
      expect(end).toBeGreaterThan(middle);
      await expect(page.locator(".values")).toHaveCSS("opacity", "1");
      const finder = page.locator(".panel.soft");
      await finder.getByLabel("Doğum yılı").fill("2016");
      await finder.getByLabel("Yay tercihi").selectOption("Klasik Yay");
      await expect(finder.locator("h3").last()).toHaveText("Küçükler");
      expect(
        decodeURIComponent(
          (await finder.getByRole("link").getAttribute("href"))!,
        ),
      ).toContain("Klasik Yay");
      await button("50m (Makaralı)").click();
      await button("3'lü Hedef").click();
      await expect(page.getByText("50 metre", { exact: true })).toBeVisible();
      await expect(page.locator(".target svg text")).toHaveCount(3);
      await button("70m (Klasik)").click();
      await button("10 Halkalı").click();
      await expect(page.locator(".target svg text")).toHaveCount(1);
    }
    if (route === "/programlar") {
      await button("Açık Hava").click();
      await expect(page.getByText("Cumartesi · 10.00")).toBeVisible();
    }
    if (route === "/galeri") {
      await button("Salon").click();
      await button("İlk derste yay tutuşu").click();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("dialog")).toContainText("18 metre");
      await page.keyboard.press("ArrowLeft");
      await expect(page.getByRole("dialog")).toContainText("İlk derste");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
    }
    ids.set(
      route,
      await page.locator("[id]").evaluateAll((nodes) => nodes.map((n) => n.id)),
    );
    const internal = await page.evaluate(() =>
      Array.from(document.links)
        .filter((a) => a.origin === location.origin)
        .map((a) =>
          a.getAttribute("href")?.startsWith("#")
            ? a.hash
            : a.pathname + a.hash,
        ),
    );
    for (const href of internal) {
      if (href.startsWith("#")) {
        expect(ids.get(route), route + href).toContain(
          decodeURIComponent(href.slice(1)),
        );
      } else {
        links.add(href);
      }
    }
    if (route === "/iletisim") {
      const form = page.locator("form");
      expect(
        await form.evaluate((el) => (el as HTMLFormElement).checkValidity()),
      ).toBeFalsy();
      await form.getByLabel(/Ad soyad/).fill("Örnek Veli");
      await form.getByLabel(/doğum yılı/).fill("2016");
      await button("Özeti Kopyala").click();
      await expect(form.getByLabel("Mesaj özeti")).toHaveValue(/Örnek Veli/);
      let destination = "";
      await page.route("https://wa.me/**", (route) => {
        destination = route.request().url();
        return route.fulfill({ contentType: "text/html", body: "Test" });
      });
      await button("WhatsApp’ta Aç").click();
      await expect
        .poll(() => decodeURIComponent(destination))
        .toContain("Örnek Veli");
    }
  }
  for (const href of links) {
    const [path, hash] = href.split("#");
    expect(routes, href).toContain(path);
    if (hash) expect(ids.get(path), href).toContain(decodeURIComponent(hash));
  }
  expect(errors).toEqual([]);
});

test("Açık tema metin kontrastı", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: typeof axe }).axe.run(
      document,
      { runOnly: ["color-contrast"] },
    );
    return result.violations.flatMap((v) =>
      v.nodes.map((n) => [n.target, n.failureSummary]),
    );
  });
  expect.soft(violations).toEqual([]);
  // Gradient backgrounds are often skipped by automated contrast checkers.
  const ratios = await page.evaluate(() => {
    const rgb = (selector: string, prop = "color") =>
      getComputedStyle(document.querySelector(selector)!)
        .getPropertyValue(prop)
        .match(/\d+/g)!
        .slice(0, 3)
        .map(Number);
    const surface = (variable: string) => {
      const hex = getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim();
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    };
    const luma = (rgb: number[]) =>
      rgb.reduce((sum, v, i) => {
        const c = v / 255;
        return (
          sum +
          [0.2126, 0.7152, 0.0722][i] *
            (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
    const primary = surface("--brand-primary");
    const darkest = surface("--surface-tint").map(
      (v, i) => v * 0.93 + primary[i] * 0.07,
    );
    const ratio = (selector: string, bg = darkest) =>
      (luma(bg) + 0.05) / (luma(rgb(selector)) + 0.05);
    return {
      title: ratio(".hero h1"),
      emphasis: ratio(".hero em"),
      description: ratio(".hero-copy p"),
      button: ratio(".actions .btn", rgb(".actions .btn", "background-color")),
      guide: ratio(".guide"),
      heading: ratio(".values h2"),
      value: ratio(".values strong"),
      details: ratio(".values p"),
      range: ratio(".range span"),
      nav: ratio("header nav a"),
      logo: ratio(
        "header .brand b",
        surface("--surface-card").map((c) => c * 0.9),
      ),
    };
  });
  console.log("Kontrast", ratios);
  for (const [name, value] of Object.entries(ratios))
    expect(value, name).toBeGreaterThanOrEqual(4.5);
});

test("Azaltılmış harekette son kare ve CTA", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("#atis").scrollIntoViewIfNeeded();
  await expect(page.locator(".values")).toHaveCSS("opacity", "1");
  const gallery = page.locator(
    "section:has(.journey) + section:has(.gallery.preview)",
  );
  await gallery.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.4),
  );
  await expect
    .poll(() =>
      gallery.locator(".preview img").evaluateAll((images) =>
        images.every((node) => {
          const image = node as HTMLImageElement;
          return image.complete && image.naturalWidth > 0;
        }),
      ),
    )
    .toBe(true);
  await page.screenshot({
    path: test.info().outputPath("yolculuk-galeri.png"),
  });
  await page.locator(".hero-copy .btn").first().click();
  await expect(page).toHaveURL(/iletisim#ders-formu$/);
  await expect(page.locator("#ders-formu")).toBeInViewport();
});
