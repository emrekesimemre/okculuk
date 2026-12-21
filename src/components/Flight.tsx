"use client";
import { useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ChevronDown } from "lucide-react";
import { club } from "@/config/club";
import { copy } from "@/config/content";
import { Target } from "./ui";

const length = 192;
const brace = 44;
const pull = 120;
const release = 0.25;
const arrival = 0.75;

function Recurve({ tension }: { tension: MotionValue<number> }) {
  // The limb tips move 22 units toward the nock as the string draws back 120.
  const stretch = useTransform(tension, (t) => 1 + (t * 22) / brace);
  const bend = useTransform(tension, (t) => 1 - t * 0.09);
  const tips = useTransform(tension, (t) => -brace - 22 * t);
  const draw = useTransform(tension, (t) => Math.max(0.0001, t));
  return (
    <g fill="var(--brand-primary)">
      <motion.g style={{ scaleY: bend }}>
        <motion.g style={{ x: tips }}>
          <motion.path
            d="M0 -160 L-98 0 L0 160"
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            style={{ scaleX: draw, originX: 1 }}
          />
        </motion.g>
        <motion.g style={{ scaleX: stretch, originX: 1 }}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(1 ${side})`}>
              <path d="M-6 49 C-14 91 -55 122 -45 160 L-42 160 C-51 122 -9 95 0 49Z" />
              <path
                d="M-44 160 Q-46 152 -45 145"
                stroke="var(--brand-bright)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M-44 153 L-44.5 149"
                stroke="var(--brand-accent)"
                strokeWidth="4"
              />
            </g>
          ))}
        </motion.g>
      </motion.g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(1 ${side})`}>
          <path
            fillRule="evenodd"
            d="M-5 0 Q-7 14 0 24 C5 32 -11 48 -9 60 L0 60 Q1 49 9 36 Q14 29 6 17 L5 0 Z M4 25 Q11 30 1 42 L-1 41 Q5 33 4 25Z"
          />
          <path
            d="M-8 54 L1 56"
            stroke="var(--brand-accent)"
            strokeWidth="2.5"
          />
          <circle cx="-4" cy="50" r="1.6" fill="var(--surface-card)" />
        </g>
      ))}
      <path d="M-5 5 L5 5 Q5 13 8 18 L-2 21 Z" fill="var(--brand-accent)" />
      <path
        d="M0 -14 H17 V-32 H11"
        stroke="var(--brand-primary)"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="8"
        cy="-32"
        r="4"
        stroke="var(--brand-primary)"
        strokeWidth="2"
        fill="none"
      />
      <circle cx="8" cy="-32" r="1.5" fill="var(--marker)" />
    </g>
  );
}

function Arrow({ p }: { p: MotionValue<number> }) {
  const trail = useTransform(
    p,
    [release, 0.42, 0.66, arrival],
    [0, 0.85, 0.7, 0],
  );
  const pathLength = useTransform(p, [release, 0.52], [0, 1]);
  return (
    <g fill="var(--ink)">
      <motion.g
        data-trail=""
        style={{ opacity: trail }}
        strokeLinecap="round"
        fill="none"
      >
        <motion.path
          d="M-201 0 h-70"
          stroke="var(--marker)"
          strokeWidth="1.8"
          style={{ pathLength }}
        />
        <motion.path
          d="M-212 -5 h-33 M-204 5 h-23"
          stroke="var(--brand-bright)"
          strokeWidth="1.3"
          style={{ pathLength }}
        />
      </motion.g>
      <path
        d="M-192 0 H-12"
        stroke="var(--surface-card)"
        strokeWidth="4.2"
        opacity=".76"
      />
      <path
        d="M-192 0 H-12"
        stroke="var(--ink)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M-15 -3.7 L0 0 -15 3.7 -13 0Z" />
      <path d="M-15 -3.7 L0 0 H-13 Z" fill="var(--ink-muted)" />
      <path
        d="M-19 -1.4 V1.4 M-144 -1.4 V1.4 M-148 -1.4 V1.4"
        stroke="var(--brand-accent)"
        strokeWidth="2"
      />
      <path
        d="M-183 -1 L-188 -8 Q-164 -8 -154 -1Z"
        fill="var(--brand-bright)"
      />
      <path d="M-183 1 L-188 8 Q-164 8 -154 1Z" fill="var(--brand-accent)" />
      <circle data-tip="" r=".5" opacity="0" />
    </g>
  );
}

function Shot({
  mobile,
  p,
  impact,
  ripple,
}: {
  mobile: boolean;
  p: MotionValue<number>;
  impact: MotionValue<number>;
  ripple: MotionValue<number>;
}) {
  const [width, height, bowX, center, r, scale] = mobile
    ? [380, 176, 84, 310, 56, 0.46]
    : [1120, 386, 211, 929, 130, 1];
  const start = bowX + scale * (length - brace);
  const drawn = start - scale * pull;
  // Keep the string touching the nock until the arrow clears the brace.
  const free =
    release + ((arrival - release) * (start - drawn)) / (center - drawn);
  const tension = useTransform(p, [0, release, free], [0, 1, 0]);
  const x = useTransform(
    p,
    [0, release, arrival],
    [start - center, drawn - center, 0],
  );
  const score = useTransform(p, [0.7, 0.745], [1, 0]);
  const wave = useTransform(ripple, [0, 1], [1, 1.46]);
  const fade = useTransform(ripple, [0, 0.1, 1], [0, 0.8, 0]);
  return (
    <svg
      className={mobile ? "shot narrow" : "shot wide"}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Ok soldaki yaydan sağdaki hedefin tam merkezine uçuyor"
    >
      <g transform={`translate(0 ${height / 2})`}>
        <g transform={`translate(${bowX} 0) scale(${scale})`}>
          <Recurve tension={tension} />
        </g>
        <g transform={`translate(${center} 0)`}>
          <g fill="none" stroke="var(--brand-primary)" opacity=".15">
            <circle r={r * 1.09} strokeWidth=".75" />
            <circle
              r={r * 1.17}
              strokeDasharray="1 6"
              strokeWidth={r * 0.024}
            />
          </g>
          <motion.g style={{ x: impact }}>
            <motion.circle
              data-ripple=""
              r={r}
              fill="none"
              stroke="var(--marker)"
              strokeWidth="1.3"
              style={{ scale: wave, opacity: fade }}
            />
            <Target r={r} showScore={false} />
            <motion.text
              data-score=""
              textAnchor="middle"
              y={r * 0.04}
              fontSize={r * 0.12}
              fill="var(--ink)"
              fontWeight="800"
              style={{ opacity: score }}
            >
              10
            </motion.text>
            <circle data-center="" r=".5" opacity="0" />
            <motion.g style={{ x }}>
              <g transform={`scale(${scale})`}>
                <Arrow p={p} />
              </g>
            </motion.g>
          </motion.g>
        </g>
      </g>
    </svg>
  );
}

export function ArrowFlightSection() {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const spring = useSpring(scrollYProgress, {
    stiffness: 145,
    damping: 25,
    restDelta: 0.0001,
  });
  const reduce = useReducedMotion();
  const p = useTransform(spring, (v) => (reduce ? 1 : v));
  const impact = useMotionValue(0);
  const ripple = useMotionValue(1);
  // Finish the impact even if the user stops scrolling at the instant of contact.
  useMotionValueEvent(p, "change", (v) => {
    if (!reduce && v >= arrival && (p.getPrevious() ?? 0) < arrival) {
      animate(impact, 0, {
        type: "spring",
        velocity: 145,
        stiffness: 780,
        damping: 22,
      });
      ripple.jump(0);
      animate(ripple, 1, { duration: 0.78, ease: "easeOut" });
    } else if (v < arrival) {
      if (ripple.isAnimating()) ripple.jump(1);
      if (impact.isAnimating()) impact.jump(0);
    }
  });
  const opacity = useTransform(p, [0.73, 0.87], [0, 1]);
  const hint = useTransform(p, [0.57, 0.72], [1, 0]);
  const y = useTransform(p, [0.73, 0.9], [16, 0]);
  return (
    <section className="flight wash" id="atis" ref={section}>
      <div className="sticky top-0 rings">
        <div className="wrap">
          <Shot mobile={false} p={p} impact={impact} ripple={ripple} />
          <Shot mobile p={p} impact={impact} ripple={ripple} />
          <div className="relative">
            <motion.div className="guide" style={{ opacity: hint }}>
              {copy.flightHint}
              <ChevronDown size={19} aria-hidden />
            </motion.div>
            <motion.div className="values" style={{ opacity, y }}>
              <h2>{club.flight.title}</h2>
              <div className="grid sm:grid-cols-3">
                {club.flight.values.map(([name, text]) => (
                  <div key={name}>
                    <strong>{name}</strong>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
