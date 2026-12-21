import { Contact } from "@/components/Contact";
import { seo } from "@/config/seo";
import { Banner } from "@/components/ui";

export const metadata = seo("/iletisim");
export default function Page() {
  return (
    <>
      <Banner route="/iletisim" />
      <Contact full />
    </>
  );
}
