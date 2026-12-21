import { club } from "@/config/club";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: club.url + "/sitemap.xml",
  };
}
