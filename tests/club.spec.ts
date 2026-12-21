import { distances } from "../src/config/programs";
import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnnouncementBar } from "../src/components/AnnouncementBar";
import { ClubMedia } from "../src/components/Media";
import {
  club,
  seasonAnnouncement,
  type AnnouncementConfig,
} from "../src/config/club";

async function checkContrast(page: Page) {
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
  expect.soft(violations, page.url()).toEqual([]);
}

test("Hero başlığı ve eylemleri JavaScript beklemeden görünür", async ({
  browser,
  baseURL,
}, info) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    baseURL,
    viewport: info.project.use.viewport,
  });
  try {
    await page.goto("/");
    for (const el of await page
      .locator(".hero-copy h1,.hero-copy .btn")
      .all()) {
      await expect(el).toBeVisible();
      await expect(el).toBeInViewport();
      await expect(el).toHaveCSS("opacity", "1");
    }
    await expect(
      page
        .locator(".hero-copy")
        .locator("xpath=ancestor::*[contains(@class, 'enter')]"),
    ).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test("Üst logo ana sayfanın başına döner", async ({ page }) => {
  const logo = page.locator("header .brand");
  const scrollY = () => page.evaluate(() => window.scrollY);
  await page.goto("/iletisim#ders-formu");
  await expect.poll(scrollY).toBeGreaterThan(0);
  await logo.click();
  await expect(page).toHaveURL("/");
  await expect.poll(scrollY).toBe(0);

  await page.evaluate(() => {
    location.hash = "deneme";
  });
  await expect.poll(scrollY).toBeGreaterThan(500);
  const start = await scrollY();
  await logo.click();
  await expect(page).toHaveURL("/");
  await page.waitForTimeout(100);
  const middle = await scrollY();
  expect(middle).toBeGreaterThan(0);
  expect(middle).toBeLessThan(start);
  await expect.poll(scrollY).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.scrollTo(0, 850));
  await logo.press("Enter");
  expect(await scrollY()).toBe(0);
});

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
    if (
      ["warning", "error"].includes(msg.type()) ||
      /hydration|hydrated/i.test(msg.text())
    )
      errors.push(msg.text());
  });
  const screen = async (name: string) => {
    await page.screenshot({ path: info.outputPath(name + ".png") });
  };
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const mobile = !!info.project.use.isMobile;
  const checkGrid = async () => {
    await page.mouse.move(0, 0);
    const captions = page.locator(".photo-caption");
    await expect
      .poll(() =>
        captions.evaluateAll((items) =>
          items.every((el) => getComputedStyle(el).opacity === "0"),
        ),
      )
      .toBe(true);
    if (mobile) return;
    const second = page.locator(".gallery button").nth(1);
    await second.hover();
    await expect(captions.nth(1)).toHaveCSS("opacity", "1");
    await page.mouse.move(0, 0);
    await expect(captions.nth(1)).toHaveCSS("opacity", "0");
    const layout = await page.locator(".gallery").evaluate((grid) => {
      const cards = Array.from(grid.children, (item) =>
        item.getBoundingClientRect(),
      );
      return {
        first: cards[0].bottom,
        stack: cards[3].bottom,
        last: cards.at(-1)!.bottom,
        expected: (cards[4] ?? cards[0]).bottom,
      };
    });
    expect(layout.stack).toBeCloseTo(layout.first, 0);
    expect(layout.last).toBeCloseTo(layout.expected, 0);
  };
  const capture = async (
    selector: string,
    name: string,
    offset = mobile ? 120 : 116,
  ) => {
    const section = page.locator(selector);
    await section.evaluate(
      (el, top) => scrollBy(0, el.getBoundingClientRect().top - top),
      offset,
    );
    await expect
      .poll(() =>
        section
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (el) =>
                (el as HTMLImageElement).complete &&
                (el as HTMLImageElement).naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    await page.waitForTimeout(name === "madalyalar" ? 1100 : 520);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    await screen(name);
  };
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
    await expect(page.locator(".range")).toHaveCount(route === "/" ? 1 : 0);
    if (mobile) {
      const smallTargets = await page
        .locator("a:not(.skip),button,select,textarea,input")
        .evaluateAll((els) =>
          els
            .filter((el) => {
              const box = (el.closest(".check") ?? el).getBoundingClientRect();
              return box.width && (box.width < 40 || box.height < 40);
            })
            .map((el) => el.outerHTML.slice(0, 90)),
        );
      expect(smallTargets).toEqual([]);
    }
    if (route === "/") await page.waitForTimeout(650);
    await screen(route.slice(1) || "hero");
    if (route !== "/") await checkContrast(page);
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
      const values = page.locator(".values");
      const reservedHeight = await values.evaluate(
        (el) => el.getBoundingClientRect().height,
      );
      expect(reservedHeight).toBeGreaterThan(0);
      await expect(page.locator(".scroll-hint")).toHaveCSS(
        "position",
        "absolute",
      );
      await page.locator(".scroll-hint").click();
      await expect(page.locator(".scroll-hint")).toHaveCSS("opacity", "0");
      for (const [name, progress] of [
        ["atis-00", 0],
        ["atis-28", 0.28],
        ["anchor", 0.34],
        ["atis-52", 0.52],
        ["atis-76", 0.76],
        ["atis-80", 0.8],
        ["atis-100", 1],
      ] as const) {
        await page
          .locator("#atis")
          .evaluate(
            (el, t) =>
              scrollTo(
                0,
                Math.ceil(
                  scrollY +
                    el.getBoundingClientRect().top +
                    (el.clientHeight - innerHeight) * t,
                ),
              ),
            progress,
          );
        const stage = page.locator(".shot:visible");
        if (progress === 0.76) {
          const measurement = stage.evaluate(async (svg) => {
            const point =
              svg.querySelector<SVGGraphicsElement>("[data-center]")!;
            const ripple = svg.querySelector("[data-ripple]")!;
            const shaft =
              svg.querySelector<SVGGraphicsElement>("[data-shaft]")!;
            const xStart = point.getScreenCTM()!.e;
            let opacity = 0,
              travel = 0;
            const angles: number[] = [];
            const until = performance.now() + 1100;
            while (performance.now() < until) {
              await new Promise(requestAnimationFrame);
              const alpha = Number(getComputedStyle(ripple).opacity);
              opacity = Math.max(opacity, alpha);
              travel = Math.max(
                travel,
                Math.abs(point.getScreenCTM()!.e - xStart),
              );
              if (alpha > 0) angles.push(shaft.getScreenCTM()!.b);
            }
            return {
              opacity,
              travel,
              vibration: Math.max(...angles) - Math.min(...angles),
            };
          });
          await page.waitForTimeout(430);
          await screen(name);
          const peaks = await measurement;
          console.log("İsabet", peaks);
          expect(peaks.opacity).toBeGreaterThan(0.2);
          expect(peaks.travel).toBeGreaterThan(0.1);
          expect(peaks.travel).toBeLessThan(8);
          expect(peaks.vibration).toBeGreaterThan(0.003);
        } else await page.waitForTimeout(950);
        if (name !== "anchor" && progress !== 0.76) await screen(name);
        expect(
          await values.evaluate((el) => el.getBoundingClientRect().height),
        ).toBe(reservedHeight);
        const text = await values
          .locator("h2, .grid > div")
          .evaluateAll((els) =>
            els.map((el) => {
              const style = getComputedStyle(el);
              return {
                opacity: Number(style.opacity),
                y: new DOMMatrix(
                  style.transform === "none" ? undefined : style.transform,
                ).m42,
              };
            }),
          );
        expect(text).toHaveLength(4);
        if (progress === 0.76) {
          expect(text[0].opacity).toBe(1);
          expect(text[1].opacity).toBeGreaterThan(text[2].opacity);
          expect(text[2].opacity).toBeGreaterThan(text[3].opacity);
          expect(text[3].opacity).toBeGreaterThan(0);
          for (const { opacity, y } of text)
            expect(y).toBeCloseTo(8 * (1 - opacity), 2);
        } else {
          const expected =
            progress >= 0.8 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 };
          expect(text).toEqual(Array(4).fill(expected));
        }
        const geometry = await stage.evaluate((svg) => {
          const matrix = (selector: string) =>
            svg.querySelector<SVGGraphicsElement>(selector)!.getScreenCTM()!;
          const tip = matrix("[data-tip]");
          const center = matrix("[data-center]");
          const arrow = matrix("[data-shaft]");
          const string = matrix("[data-string]");
          const nock = new DOMPoint(-192, 0).matrixTransform(tip);
          const notch = new DOMPoint(-98, 0).matrixTransform(string);
          const label = svg
            .querySelector("[data-score]")!
            .getBoundingClientRect();
          const alpha = (selector: string) =>
            Number(getComputedStyle(svg.querySelector(selector)!).opacity);
          return {
            x: tip.e,
            nock: nock.x,
            gap: Math.hypot(nock.x - notch.x, nock.y - notch.y),
            height: center.f - tip.f,
            slope: arrow.b / arrow.a,
            depth: tip.e - center.e,
            centerError: Math.abs(
              ((tip.e - center.e) * arrow.b) / arrow.a + center.f - tip.f,
            ),
            trail: alpha("[data-trail]"),
            score: alpha("[data-score]"),
            labelFits:
              label.right <= innerWidth &&
              label.top >
                document.querySelector("header")!.getBoundingClientRect()
                  .bottom,
            overflow: document.documentElement.scrollWidth - innerWidth,
          };
        });
        console.log(info.project.name, name, geometry);
        await expect(page.locator(".guide")).toHaveCSS(
          "opacity",
          progress === 0 ? "1" : "0",
        );
        expect(geometry.overflow).toBe(0);
        expect(geometry.nock).toBeGreaterThan(0);
        expect(geometry.labelFits).toBe(true);
        if (progress < 0.36) expect(geometry.gap).toBeLessThan(1);
        if (progress === 0.52) {
          expect(geometry.height).toBeGreaterThan(5);
          expect(geometry.trail).toBeGreaterThan(0.5);
          expect(geometry.gap).toBeGreaterThan(20);
        } else expect(geometry.trail).toBeLessThan(0.01);
        if (progress >= 0.68) {
          expect(geometry.score).toBe(1);
          expect(geometry.slope).toBeGreaterThan(0);
          expect(geometry.depth).toBeGreaterThan(5);
          expect(geometry.centerError).toBeLessThan(0.5);
        } else expect(geometry.score).toBe(0);
        positions.push(geometry.x);
      }
      const [start, draw, hold, middle, hit, , end] = positions;
      expect(draw).toBeLessThan(start);
      expect(Math.abs(draw - hold)).toBeLessThan(0.5);
      expect(middle).toBeGreaterThan(start);
      expect(end).toBeGreaterThan(middle);
      expect(Math.abs(end - hit)).toBeLessThan(0.5);
      const finder = page.locator(".panel.soft");
      await finder.getByLabel("Doğum yılı").fill("2016");
      await finder.getByLabel("Yay tercihi").selectOption("Klasik Yay");
      await expect(finder.locator("h3").last()).toHaveText("Küçükler");
      expect(
        decodeURIComponent(
          (await finder.getByRole("link").getAttribute("href"))!,
        ),
      ).toContain("Klasik Yay");
      await capture(".panel.soft", "grup-bulucu");
      await capture("section:has(.lab) .section-heading", "hedefi-tani");
      for (const option of distances) {
        await button(option.label).click();
        const description = page.locator(".lab h3 + p");
        await button("10 Halkalı").click();
        await expect(description).toHaveText(option.text);
        await expect(page.locator(".target svg text")).toHaveCount(1);
        if (option.m === 18)
          await capture(".target", "hedef-tek", mobile ? 100 : 230);
        await button("3'lü Hedef").click();
        await expect(description).toHaveText(option.tripleText);
        expect(option.tripleText).not.toBe(option.text);
        await expect(page.locator(".target svg text")).toHaveCount(3);
        if (option.m === 18)
          await capture(".target", "hedef-uclu", mobile ? 100 : 230);
      }
      await capture(".showcase > div:first-child", "madalyalar");
      await capture(".showcase > div:last-child", "antrenorler");
      for (const portrait of await page.locator(".portrait").all()) {
        const box = await portrait.boundingBox();
        expect(box!.width / box!.height).toBeCloseTo(0.8, 2);
      }
      await capture("section:has(.journey) .wrap .section-heading", "kayit");
      const nodes = page.locator(".step-number span");
      await expect(nodes.first()).toHaveCSS("opacity", "1");
      await capture(
        "section:has(.gallery.preview) > .section-heading",
        "onizleme",
        mobile ? 100 : 116,
      );
      await checkGrid();
      await expect(nodes.last()).toHaveCSS("opacity", "1");
      const faq = page.locator(".faq button");
      const opened = page.locator('.faq [aria-expanded="true"]');
      await expect(opened).toHaveText([club.faq[0][0]]);
      await capture(".faq", "sss", mobile ? 102 : 134);
      await faq.nth(1).click();
      await expect(opened).toHaveText([club.faq[1][0]]);
      await expect(page.locator("#answer-0")).toHaveCSS("opacity", "0");
      await faq.nth(1).click();
      await expect(opened).toHaveCount(0);
      await capture(".closing", "kapanis", mobile ? 178 : 245);
      if (mobile) await expect(page.locator(".mobile-bar")).toHaveCount(0);
      await expect(page.locator(".closing .btn")).toHaveAttribute(
        "href",
        "/iletisim#ders-formu",
      );
      await expect(page.locator(".closing a:last-child")).toHaveAttribute(
        "href",
        /^https:\/\/wa.me\//,
      );
    }
    if (route === "/programlar") {
      await capture(
        "section:has(.check) .section-heading",
        "haftalik-program",
        mobile ? 95 : 120,
      );
      await button("Açık Hava").click();
      await expect(page.getByText("Cumartesi · 10.00")).toBeVisible();
      if (mobile) {
        await page.locator(".footnote").scrollIntoViewIfNeeded();
        await expect(page.locator(".mobile-bar")).toHaveCount(0);
        await expect(page.locator(".footnote")).toBeInViewport({ ratio: 1 });
      }
    }
    if (route === "/galeri") {
      await page.mouse.move(0, 0);
      await capture(".gallery", "galeri-grid", mobile ? 80 : 110);
      await checkGrid();
      await expect(button("Kupa töreni").locator("img")).toHaveCSS(
        "object-position",
        "50% 0%",
      );
      await page.keyboard.press("Tab");
      await button("İlk derste yay tutuşu").focus();
      await expect(page.locator(".photo-caption").first()).toHaveCSS(
        "opacity",
        mobile ? "0" : "1",
      );
      await button("İlk derste yay tutuşu").press("Enter");
      await expect(button("Kapat")).toBeFocused();
      await page.waitForTimeout(350);
      await screen("lightbox");
      await button("Sonraki").focus();
      await page.keyboard.press("Enter");
      await expect(button("Sonraki")).toBeFocused();
      await expect(page.getByRole("dialog")).toContainText(
        "Merkezde buluşan oklar",
      );
      await button("Kapat").click();
      await expect(page.getByRole("dialog")).not.toBeVisible();
      await expect(button("İlk derste yay tutuşu")).toBeFocused();
      await button("Salon").click();
      await button("İlk derste yay tutuşu").click();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("dialog")).toContainText("18 metre");
      await page.keyboard.press("ArrowLeft");
      await expect(page.getByRole("dialog")).toContainText("İlk derste");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
      for (const filter of ["Açık Hava", "Turnuva", "Tümü"]) {
        await button(filter).click();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBe(0);
      }
      const fallback = renderToStaticMarkup(
        createElement(ClubMedia, { id: "eksik", alt: "Galeri görseli" }),
      );
      expect(fallback).not.toContain("<img");
      expect(fallback).toContain("fallback");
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
      await capture("form", "iletisim-form", mobile ? 82 : 110);
      await expect(page.locator(".mobile-bar")).toHaveCount(0);
      expect(
        await form.evaluate((el) => (el as HTMLFormElement).checkValidity()),
      ).toBeFalsy();
      if (mobile) await capture("form [value=send]", "iletisim-gonder", 560);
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
  await checkContrast(page);
  await expect(page.locator(".hero-orbits")).toHaveCSS(
    "animation-name",
    "none",
  );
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
    const closing = surface("--closing-end").map((c) => 0.89 * c + 0.11 * 255);
    return {
      closing: 1 / ratio(".closing h2", closing),
      whatsapp: 1 / ratio(".closing-actions a:last-child", closing),
      trial: ratio(".closing .btn", rgb(".closing .btn", "background-color")),
      step: ratio(".step-number", surface("--brand-accent")),
      medal: ratio(".medals strong"),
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
  await page.screenshot({ path: test.info().outputPath("sabit-isabet.png") });
  await expect(page.locator(".shot:visible [data-score]")).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(page.locator(".shot:visible [data-trail]")).toHaveCSS(
    "opacity",
    "0",
  );
  await expect(page.locator(".guide")).toHaveCSS("opacity", "0");
  for (const line of await page
    .locator(".values h2, .values .grid > div")
    .all()) {
    await expect(line).toHaveCSS("opacity", "1");
    await expect(line).toHaveCSS("transform", "none");
  }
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
