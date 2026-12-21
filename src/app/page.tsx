import { Hero } from "@/components/Hero";
import { ArrowFlightSection } from "@/components/Flight";
import { CategoryFinder, TargetDistanceLab } from "@/components/Programs";
import { Journey } from "@/components/Journey";
import { FAQ } from "@/components/FAQ";
import { Achievements } from "@/components/Sections";
import { Gallery } from "@/components/Gallery";
import { Contact } from "@/components/Contact";
import { seo } from "@/config/seo";

export const metadata = seo("/");
export default function Page() {
  return (
    <>
      <Hero />
      <ArrowFlightSection />
      <CategoryFinder />
      <TargetDistanceLab />
      <Achievements />
      <Journey />
      <Gallery preview />
      <FAQ />
      <Contact />
    </>
  );
}
