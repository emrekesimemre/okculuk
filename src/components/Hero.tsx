"use client";
import { copy } from "@/config/content";
import { useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Users,
  Medal,
  CalendarDays,
  ArrowLeft,
  ArrowRight,
  Mouse,
  ChevronDown,
} from "lucide-react";
import { club } from "@/config/club";
import { gallery } from "@/config/gallery";
import { CTA } from "./ui";
import { ClubMedia } from "./Media";

export function Counter({ value }: { value: number }) {
  const [n, set] = useState(value);
  const reduce = useReducedMotion();
  return (
    <motion.span
      viewport={{ once: true }}
      whileInView={{ opacity: 1 }}
      onViewportEnter={() => {
        if (!reduce)
          animate(0, value, {
            duration: 0.95,
            ease: "easeOut",
            onUpdate: (v) => set(Math.round(v)),
          });
      }}
    >
      {n}
    </motion.span>
  );
}
export function Hero() {
  const { tag, title, description, slides } = club.hero;
  const [i, set] = useState(0);
  return (
    <section className="hero wash rings">
      <div className="wrap relative">
        <div className="hero-main">
          <div className="hero-frame">
            <AnimatePresence initial={false}>
              <motion.div
                key={slides[i]}
                className="hero-img"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <ClubMedia
                  priority
                  id={slides[i]}
                  alt={gallery.find((g) => g.id === slides[i])?.title || ""}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="hero-copy">
            <div className="eyebrow">{tag}</div>
            <h1>
              {title[0]}
              <br />
              <em>{title[1]}</em>
            </h1>
            <p>{description}</p>
            <div className="actions">
              <CTA />
              <CTA kind="outline" href="/programlar">
                {copy.programs}
              </CTA>
            </div>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="stats">
            {club.stats.map(({ value, suffix, label }, j) => {
              const Icon = [Users, Medal, CalendarDays][j] ?? Medal;
              return (
                <div key={label}>
                  <Icon strokeWidth={1.6} />
                  <div>
                    <strong>
                      <Counter value={value} />
                      {suffix}
                    </strong>
                    <small>{label}</small>
                  </div>
                </div>
              );
            })}
          </div>
          {slides.length > 1 && (
            <div className="slides">
              <span aria-live="polite">
                0{i + 1} <i /> <small>0{slides.length}</small>
              </span>
              <button
                aria-label="Önceki fotoğraf"
                className="circle"
                onClick={() => set((i + slides.length - 1) % slides.length)}
              >
                <ArrowLeft size={19} />
              </button>
              <button
                aria-label="Sonraki fotoğraf"
                className="circle"
                onClick={() => set((i + 1) % slides.length)}
              >
                <ArrowRight size={19} />
              </button>
            </div>
          )}
        </div>
      </div>
      <a href="#atis" className="scroll-hint">
        <Mouse size={19} /> Kaydır <ChevronDown size={15} />
      </a>
    </section>
  );
}
