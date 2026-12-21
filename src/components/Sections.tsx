import { sections } from "@/config/content";
import { ChevronDown, Medal } from "lucide-react";
import { club } from "@/config/club";
import { Counter } from "./Hero";
import { Heading } from "./ui";
import { ClubMedia } from "./Media";
export function Achievements() {
  return (
    <section className="wrap block-pad split">
      <div>
        <Heading {...sections.medals} />
        <div className="medals">
          {club.medals.map(([type, n]) => (
            <div key={type}>
              <Medal size={38} />
              <strong>
                <Counter value={n} />
              </strong>
              {type}
            </div>
          ))}
        </div>
      </div>
      <div>
        <Heading {...sections.coaches} />
        <div className="grid grid-cols-2 gap-4">
          {club.coaches.map((c) => (
            <article key={c.name}>
              <div className="portrait">
                <ClubMedia id={c.photo} alt={c.name} />
              </div>
              <h3>{c.name}</h3>
              <strong className="text-sm">{c.role}</strong>
              <p className="text-sm mt-2">{c.bio}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Journey() {
  return (
    <section className="wash rings">
      <div className="wrap block-pad">
        <Heading {...sections.journey} />
        <ol className="journey">
          {club.journey.map(([name, text], i) => (
            <li key={name}>
              <b>0{i + 1}</b>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
export function FAQ() {
  return (
    <section className="wrap pb-section split">
      <Heading {...sections.faq} />
      <div>
        {club.faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
