import { sections } from "@/config/content";
import { ChevronDown } from "lucide-react";
import { club } from "@/config/club";
import { Counter } from "./Hero";
import { Heading } from "./ui";
import { ClubMedia } from "./Media";
import * as motion from "framer-motion/client";
import { MedalBadge } from "./MedalBadge";

const lift = {
  initial: { y: 14 },
  whileInView: { y: 0 },
  viewport: { once: true, amount: "some" },
  transition: { duration: 0.42, ease: "easeOut" },
} as const;

export function Achievements() {
  return (
    <section className="wrap block-pad showcase">
      <div>
        <Heading {...sections.medals} />
        <div className="medals">
          {club.medals.map(([type, n], index) => (
            <motion.div key={type} {...lift}>
              <MedalBadge place={index} />
              <div>
                <strong>
                  <Counter value={n} />
                </strong>
                {type}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <div>
        <Heading {...sections.coaches} />
        <div className="coaches">
          {club.coaches.map((c) => (
            <motion.article key={c.name} {...lift}>
              <div className="portrait">
                <ClubMedia id={c.photo} alt={c.name} />
              </div>
              <div className="coach-info">
                <h3>{c.name}</h3>
                <strong>{c.role}</strong>
                <span>{c.specialty}</span>
                <p>{c.bio}</p>
              </div>
            </motion.article>
          ))}
        </div>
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
