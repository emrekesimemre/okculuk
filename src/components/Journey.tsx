"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { club } from "@/config/club";
import { sections } from "@/config/content";
import { Heading } from "./ui";

function Step({
  index,
  progress,
}: {
  index: number;
  progress: MotionValue<number>;
}) {
  const [title, text] = club.journey[index];
  const last = club.journey.length - 1;
  const fill = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, p * last - index)),
  );
  const active = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p * last - index + 0.15) / 0.15)),
  );
  return (
    <li>
      {index < last && (
        <span className="step-line" aria-hidden>
          <motion.span className="horizontal" style={{ scaleX: fill }} />
          <motion.span className="vertical" style={{ scaleY: fill }} />
        </span>
      )}
      <b className="step-number">
        <motion.span aria-hidden style={{ opacity: active }} />
        {String(index + 1).padStart(2, "0")}
      </b>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}

export function Journey() {
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: list,
    offset: ["start 85%", "end 60%"],
  });
  const progress = useTransform(scrollYProgress, (p) => (reduced ? 1 : p));
  return (
    <section className="wash rings">
      <div className="wrap block-pad">
        <Heading {...sections.journey} />
        <ol ref={list} className="journey">
          {club.journey.map(([name], i) => (
            <Step key={name} index={i} progress={progress} />
          ))}
        </ol>
      </div>
    </section>
  );
}
