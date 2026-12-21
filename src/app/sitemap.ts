import { club, pages } from "@/config/club";
export default function sitemap() {
  return Object.keys(pages).map((path) => ({ url: club.url + path }));
}
