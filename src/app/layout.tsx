import type { Metadata } from "next";
import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-ext-800.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/barlow-condensed/latin-ext-800-italic.css";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { club, theme } from "@/config/club";
export const metadata: Metadata = { metadataBase: new URL(club.url) };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const directory = path.join(process.cwd(), "public/images");
  const files = existsSync(directory) ? readdirSync(directory) : [];
  const data = {
    "@context": "https://schema.org",
    "@type": "SportsClub",
    name: club.name,
    sport: "Okçuluk",
    url: club.url,
    telephone: club.phone,
    email: club.mail,
    address: club.address,
  };
  return (
    <html lang="tr" style={theme as React.CSSProperties}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
          }}
        />
        <Shell files={files}>{children}</Shell>
      </body>
    </html>
  );
}
