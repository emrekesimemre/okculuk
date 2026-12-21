import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { club, theme } from "@/config/club";
export const size = { width: 1200, height: 630 };
export const alt = club.name;
export const contentType = "image/png";
export default async function Image() {
  const accent = theme["--brand-accent"],
    base = theme["--surface-base"],
    primary = theme["--brand-primary"];
  const fonts = await Promise.all(
    ["latin", "latin-ext"].map(async (name) => ({
      name,
      data: await readFile(
        process.cwd() +
          "/node_modules/@fontsource/barlow-condensed/files/barlow-condensed-" +
          name +
          "-800-italic.woff",
      ),
    })),
  );
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: base,
        color: primary,
        borderBottom: "12px solid " + accent,
        padding: 80,
        fontSize: 114,
        lineHeight: 1,
      }}
    >
      <div style={{ display: "flex", fontSize: 46, marginBottom: 48 }}>
        {club.name}
      </div>
      {club.hero.title.map((line, i) => (
        <div
          key={line}
          style={{
            display: "flex",
            color: i ? theme["--brand-bright"] : primary,
          }}
        >
          {line.toLocaleUpperCase("tr")}
        </div>
      ))}
      {[
        theme["--surface-card"],
        theme["--ink"],
        theme["--brand-bright"],
        theme["--target-red"],
        accent,
      ].map((color, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            position: "absolute",
            left: 775 + i * 58,
            top: 25 + i * 58,
            width: 580 - i * 116,
            height: 580 - i * 116,
            borderRadius: "50%",
            background: color,
          }}
        />
      ))}
    </div>,
    { ...size, fonts },
  );
}
