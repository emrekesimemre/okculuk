import { Gallery } from "@/components/Gallery";

import { seo } from "@/config/seo";
import { Banner } from "@/components/ui";

export const metadata = seo("/galeri");
export default function Page() {
  return (
    <>
      <Banner route="/galeri" />
      <Gallery />
    </>
  );
}
