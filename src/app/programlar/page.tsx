import { CategoryFinder, Schedule } from "@/components/Programs";

import { seo } from "@/config/seo";
import { Banner } from "@/components/ui";

export const metadata = seo("/programlar");
export default function Page() {
  return (
    <>
      <Banner route="/programlar" />
      <CategoryFinder full />
      <Schedule />
    </>
  );
}
