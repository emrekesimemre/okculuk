import { CTA, Target } from "@/components/ui";
export const metadata = {
  title: "Hedefi biraz kaçırdık | 404",
  description: "Aradığınız sayfa bulunamadı.",
  robots: { index: false },
};
export default function NotFound() {
  return (
    <section className="wrap block-pad text-center">
      <div className="error">
        4
        <svg viewBox="-101 -101 202 202" width="110">
          <Target />
        </svg>
        4
      </div>
      <h1>Hedefi biraz kaçırdık</h1>
      <CTA href="/" kind="primary mt-8">
        Ana sayfaya dön
      </CTA>
    </section>
  );
}
