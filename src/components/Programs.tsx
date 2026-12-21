"use client";
import { sections, copy } from "@/config/content";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Crosshair,
  MessageCircle,
  Users,
  BowArrow,
} from "lucide-react";
import { club, whatsapp } from "@/config/club";
import {
  age,
  beginnerGoal,
  minAge,
  maxAge,
  bows,
  checklist,
  choices,
  distances,
  groups,
} from "@/config/programs";
import { Heading, Target } from "./ui";
import { ClubMedia } from "./Media";

export function Tabs({
  options,
  active,
  onChange,
  id,
  label,
}: {
  options: string[];
  active: number;
  onChange: (n: number) => void;
  id: string;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="tabs">
      {options.map((item, i) => (
        <button
          key={item}
          aria-pressed={active === i}
          onClick={() => onChange(i)}
        >
          {i === active && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
            />
          )}
          <span>{item}</span>
        </button>
      ))}
    </div>
  );
}
export function CategoryFinder({ full = false }: { full?: boolean }) {
  const [year, setYear] = useState("");
  const [bow, setBow] = useState(choices[0]);
  const now = new Date().getFullYear();
  const g =
    year.length === 4
      ? groups.find(
          (group) =>
            now - Number(year) >= group.min && now - Number(year) <= group.max,
        )
      : undefined;
  const goal =
    bow === choices[0]
      ? beginnerGoal
      : bow === choices[2] && g?.compoundGoal
        ? g.compoundGoal
        : g?.goal;
  return (
    <>
      <section className="wrap block-pad split">
        <div>
          <Heading {...sections.groups} />
          <div className="groups">
            {groups.map((group) => (
              <div key={group.name} className={g === group ? "chosen" : ""}>
                <strong>{group.name}</strong>
                <b>{age(group)} yaş</b>
                <p>{group.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="panel soft">
          <h3>{copy.find}</h3>
          <p>{copy.findDescription}</p>
          <div className="fields">
            <label>
              Doğum yılı
              <input
                inputMode="numeric"
                maxLength={4}
                placeholder="Örn. 2016"
                value={year}
                onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
              />
            </label>
            <label>
              Yay tercihi
              <select value={bow} onChange={(e) => setBow(e.target.value)}>
                {choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <div aria-live="polite">
            {g ? (
              <motion.div
                key={g.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="result"
              >
                <h3>{g.name}</h3>
                <p>
                  <Crosshair /> Önerilen hedef · {goal}
                </p>
                <p>
                  <CalendarDays />
                  {g.indoor} / {g.outdoor}
                </p>
                <a
                  className="btn primary"
                  href={whatsapp(
                    club.greeting +
                      " Doğum yılı: " +
                      year +
                      ". Grup: " +
                      g.name +
                      ". Yay tercihi: " +
                      bow +
                      ". Önerilen hedef: " +
                      goal +
                      ".",
                  )}
                >
                  <MessageCircle /> {copy.finderAction}
                </a>
              </motion.div>
            ) : (
              <p>
                {year.length === 4
                  ? minAge +
                    "–" +
                    maxAge +
                    " yaş aralığı için öneri sunabiliyoruz."
                  : copy.finderHint}
              </p>
            )}
          </div>
        </div>
      </section>
      <section className="wrap pb-section">
        <Heading {...sections.bows} link={full ? undefined : "/programlar"} />
        <div className="grid md:grid-cols-2 gap-6">
          {bows.map((b) => (
            <article className="photo-card" key={b.name}>
              <div className="bow-photo">
                <ClubMedia id={b.img} alt="" />
              </div>
              <div>
                <h3>{b.name}</h3>
                <p>{b.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
export function TargetDistanceLab() {
  const [i, set] = useState(0);
  const [mode, change] = useState(0);
  const d = distances[i];
  return (
    <section className="soft">
      <div className="wrap block-pad">
        <Heading {...sections.lab} />
        <Tabs
          options={distances.map((v) => v.label)}
          active={i}
          onChange={set}
          id="distance"
          label="Mesafe"
        />
        <div className="lab split">
          <div className="target rings">
            <AnimatePresence mode="wait" initial={false}>
              <motion.svg
                viewBox="-170 -170 340 340"
                role="img"
                aria-label={d.label + " hedefi"}
                key={mode + "-" + i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.17 }}
              >
                {mode ? (
                  [-108, 0, 108].map((y) => (
                    <g key={y} transform={`translate(0 ${y})`}>
                      <Target triple r={50} />
                    </g>
                  ))
                ) : (
                  <Target r={148 - i * 10} />
                )}
              </motion.svg>
            </AnimatePresence>
          </div>
          <div>
            <Tabs
              options={["10 Halkalı", "3'lü Hedef"]}
              active={mode}
              onChange={change}
              id="paper"
              label="Hedef kağıdı"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={i + "-" + mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                aria-live="polite"
              >
                <h3>{d.m} metre</h3>
                <p>{mode ? d.tripleText : d.text}</p>
                <div className="result">
                  <p>
                    <Users />
                    {d.group}
                  </p>
                  <p>
                    <BowArrow />
                    {d.bow}
                  </p>
                  <p>
                    <Crosshair />
                    {mode
                      ? "Üç ayrı merkez · 6–10 puan"
                      : "Tek merkez · " + d.size + " hedef çapı"}
                  </p>
                </div>
                <small>
                  Şematik gösterim. {mode && i > 0 ? copy.comparison : ""}
                </small>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Schedule() {
  const [out, set] = useState(0);
  return (
    <section className="soft">
      <div className="wrap block-pad split">
        <div>
          <Heading {...sections.schedule} />
          <Tabs
            options={["Salon", "Açık Hava"]}
            active={out}
            onChange={set}
            id="schedule"
            label="Antrenman alanı"
          />
          {groups.map((g) => (
            <div key={g.name} className="row">
              <strong>{g.name}</strong>
              {out ? g.outdoor : g.indoor}
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>{copy.equipment}</h3>
          <p>{copy.equipmentNote}</p>
          {checklist.map((c) => (
            <label className="check" key={c}>
              <input type="checkbox" />
              {c}
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
