import { seo } from "@/config/seo";
import { Banner } from "@/components/ui";
import { club, privacy } from "@/config/club";
export const metadata = seo("/kvkk");
export default function Page() {
  return (
    <>
      <Banner route="/kvkk" />
      <article className="wrap block-pad privacy">
        {club.demo && (
          <small>
            Örnek metin · Yayından önce kulübün süreçlerine göre
            düzenlenmelidir.
          </small>
        )}
        {privacy.map(([h, t]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{t}</p>
          </section>
        ))}
      </article>
    </>
  );
}
