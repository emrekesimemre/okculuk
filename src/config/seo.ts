import { club, pages, type Route } from "./club";
import type { Metadata } from "next";
export function seo(path: Route): Metadata {
  const [label, description] = pages[path],
    title =
      path === "/"
        ? club.name + " | " + club.hero.tag
        : label + " | " + club.name;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      locale: "tr_TR",
      url: path,
      siteName: club.name,
      type: "website",
    },
  };
}
