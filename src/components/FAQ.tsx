"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { club } from "@/config/club";
import { sections } from "@/config/content";
import { Heading } from "./ui";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section className="wrap pb-section split faq">
      <Heading {...sections.faq} />
      <div>
        {club.faq.map(([question, answer], i) => {
          const open = openIndex === i;
          return (
            <div key={question}>
              <button
                aria-expanded={open}
                aria-controls={`answer-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
              >
                {question}
                <ChevronDown size={18} aria-hidden />
              </button>
              <div id={`answer-${i}`} aria-hidden={!open}>
                <p>{answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
