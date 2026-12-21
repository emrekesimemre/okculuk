"use client";
import { useId, useRef, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useScrollMotion } from "./useScrollMotion";
import { club } from "@/config/club";
import { copy } from "@/config/content";

const length = 192;
const brace = 44;
const pull = 120;
const anchor = 0.26;
const release = 0.36;
const arrival = 0.68;
const radians = 180 / Math.PI;

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function Recurve({
  tension,
  recoil,
}: {
  tension: MotionValue<number>;
  recoil: MotionValue<number>;
}) {
  // The limb tips move 22 units toward the nock as the string draws back 120.
  const stretch = useTransform(tension, (t) => 1 + (t * 22) / brace);
  const bend = useTransform(tension, (t) => 1 - t * 0.09);
  const tips = useTransform(tension, (t) => -brace - 22 * t);
  const draw = useTransform(() => tension.get() + recoil.get() + 0.0001);
  return (
    <g fill="var(--brand-primary)">
      <motion.g style={{ scaleY: bend }}>
        <motion.g style={{ x: tips }}>
          <motion.path
            data-string=""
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
      <g transform="translate(4 24) rotate(4)">
        <path d="M0 0H100" stroke="var(--ink-muted)" strokeWidth="2.3" />
        <rect y="-3" width="14" height="6" rx="1.5" />
        <rect x="91" y="-3" width="14" height="6" rx="1.5" />
        <path d="M95 -3V3" stroke="var(--brand-accent)" strokeWidth="2" />
      </g>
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
    [0.45, 0.52, 0.61, arrival],
    [0, 0.64, 0.46, 0],
  );
  const trailScale = useTransform(p, [0.45, 0.54], [0, 1]);
  return (
    <g fill="var(--ink)">
      <motion.g
        data-trail=""
        style={{ opacity: trail, scaleX: trailScale, originX: 1 }}
        strokeLinecap="round"
        fill="none"
      >
        <path d="M-201 0 h-57" stroke="var(--marker)" strokeWidth="1.8" />
        <path
          d="M-212 -6 h-31 M-204 6 h-22"
          stroke="var(--brand-bright)"
          strokeWidth="1.3"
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

const faceColors = [
  "--surface-card",
  "--ink",
  "--brand-bright",
  "--target-red",
  "--brand-accent",
];

function TargetPad({ r, ripple }: { r: number; ripple: MotionValue<number> }) {
  const rx = r * 0.76;
  const rim = r * 1.055;
  const depth = r * 0.17;
  const wave = useTransform(ripple, [0, 1], [1, 1.28]);
  const fade = useTransform(ripple, [0, 0.08, 1], [0, 0.76, 0]);
  return (
    <g>
      <ellipse
        cx={depth}
        cy={rim + 4}
        rx={rx * 1.24}
        ry={r * 0.058}
        fill="var(--ink)"
        opacity=".065"
      />
      <path
        d={`M0 ${-rim}h${depth}a${rx * 1.055} ${rim} 0 0 1 0 ${rim * 2}H0Z`}
        fill="#354461"
      />
      <ellipse rx={rx * 1.055} ry={rim} fill="var(--ink-muted)" />
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse
          key={i}
          rx={(rx * (10 - i)) / 10}
          ry={(r * (10 - i)) / 10}
          fill={`var(${faceColors[Math.floor(i / 2)]})`}
          stroke={i === 3 ? "var(--surface-card)" : "var(--ink)"}
          strokeWidth={r * 0.005}
        />
      ))}
      <ellipse
        rx={rx * 0.05}
        ry={r * 0.05}
        stroke="var(--ink)"
        strokeWidth={r * 0.005}
        fill="none"
      />
      <ellipse data-center="" rx={r * 0.018} ry={r * 0.023} fill="var(--ink)" />
      <motion.ellipse
        data-ripple=""
        rx={rx * 1.08}
        ry={r * 1.08}
        fill="none"
        stroke="var(--marker)"
        strokeWidth="1.4"
        style={{ scale: wave, opacity: fade }}
      />
    </g>
  );
}

function Shot({
  mobile,
  p,
  impact,
  ripple,
  ring,
}: {
  mobile: boolean;
  p: MotionValue<number>;
  impact: MotionValue<number>;
  ripple: MotionValue<number>;
  ring: MotionValue<number>;
}) {
  const clip = useId();
  const [width, height, bowX, center, r, scale] = mobile
    ? [342, 196, 92, 267, 65, 0.51]
    : [1120, 386, 211, 929, 137, 1];
  const depth = 18 * scale;
  const incline = mobile ? 0.085 : 0.072;
  const aim = -Math.atan(incline);
  const start = (length - brace) * scale * Math.cos(aim);
  const distance = center - bowX;
  const range = distance - start;
  // Keep the short power stroke separate from free flight at both scales.
  const free = 0.44;
  const pose = useTransform(() => {
    const progress = p.get();
    const impactPhase = ripple.get();
    const push = clamp((progress - release) / (free - release));
    const flight = clamp((progress - free) / (arrival - free));
    const draw = clamp(progress / anchor);
    const tension = draw * (1 - push ** 2);
    const tilt = aim * draw;
    const bowAngle = tilt * (1 - clamp(flight / 0.28));
    if (flight === 0) {
      const reach = (length - brace - pull * tension) * scale;
      return {
        tension,
        bowAngle,
        angle: tilt,
        x: reach * Math.cos(tilt),
        y: reach * Math.sin(tilt),
      };
    }
    // Match the launch tangent, then cross the face at its exact centre.
    const penetration = flight === 1 ? depth * clamp(impactPhase / 0.2) : 0;
    const x = start + range * flight + penetration;
    const slope = incline * ((2 * distance * flight) / range - 1);
    const y =
      x > distance
        ? (x - distance) * slope
        : incline * (distance * flight * flight - x);
    return { tension, bowAngle, x, y, angle: Math.atan(slope) };
  });
  const tension = useTransform(pose, (v) => v.tension);
  const bowAngle = useTransform(pose, (v) => v.bowAngle * radians);
  const x = useTransform(pose, (v) => v.x - distance);
  const y = useTransform(pose, (v) => v.y);
  const angle = useTransform(() => pose.get().angle * radians + ring.get());
  const score = useTransform(() => {
    const fade = clamp(ripple.get() / 0.35);
    return p.get() >= arrival ? fade : 0;
  });
  const recoil = useMotionValue(0);
  useMotionValueEvent(p, "change", (v) => {
    if (v >= free && (p.getPrevious() ?? 0) < free) {
      animate(recoil, 0, {
        type: "spring",
        velocity: -8,
        stiffness: 1700,
        damping: 26,
      });
    } else if (v < free && recoil.isAnimating()) recoil.jump(0);
  });
  const labelSize = mobile ? 12 : 18;
  return (
    <svg
      className={mobile ? "shot narrow" : "shot wide"}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Ok soldaki yaydan sağdaki hedefin tam merkezine uçuyor"
    >
      <defs>
        <clipPath id={clip}>
          <rect x={-width} y={-height / 2} width={width} height={height} />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${height / 2})`}>
        <g transform={`translate(${bowX} 0) scale(${scale})`}>
          <motion.g
            style={{
              rotate: bowAngle,
              originX: 0,
              originY: 0,
              transformBox: "view-box",
            }}
          >
            <Recurve tension={tension} recoil={recoil} />
          </motion.g>
        </g>
        <g transform={`translate(${center} 0)`}>
          <motion.g style={{ x: impact }}>
            <TargetPad r={r} ripple={ripple} />
            <g clipPath={`url(#${clip})`}>
              <motion.g style={{ x, y }}>
                <motion.g
                  data-shaft=""
                  style={{
                    rotate: angle,
                    originX: 0,
                    originY: 0,
                    transformBox: "view-box",
                  }}
                >
                  <g transform={`scale(${scale})`}>
                    <Arrow p={p} />
                  </g>
                </motion.g>
              </motion.g>
            </g>
          </motion.g>
          <motion.g data-score="" style={{ opacity: score }}>
            <g
              transform={`translate(${r * 0.72} ${-r * 1.055}) scale(${labelSize})`}
            >
              <rect
                x="-2"
                y="-.9"
                width="4"
                height="1.8"
                rx=".9"
                fill="var(--surface-card)"
                stroke="var(--line)"
                strokeWidth=".07"
              />
              <text
                textAnchor="middle"
                y=".35"
                fontSize="1"
                fill="var(--brand-primary)"
                fontWeight="750"
              >
                10 · X
              </text>
            </g>
          </motion.g>
        </g>
      </g>
    </svg>
  );
}

function FlightText({
  progress,
  order,
  children,
}: {
  progress: MotionValue<number>;
  order: number;
  children: ReactNode;
}) {
  const Element = order === 0 ? motion.h2 : motion.div;
  // Stagger the four reveals across the first half of the interval.
  const duration = (0.8 - arrival) / 2;
  const start = arrival + (order * duration) / club.flight.values.length;
  const opacity = useTransform(progress, [start, start + duration], [0, 1]);
  const y = useTransform(opacity, [0, 1], [8, 0]);
  return <Element style={{ opacity, y }}>{children}</Element>;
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
  const p = useScrollMotion(spring);
  const impact = useMotionValue(0);
  const ripple = useMotionValue(1);
  const ring = useMotionValue(0);
  // Finish the impact even if the user stops scrolling at the instant of contact.
  useMotionValueEvent(p, "change", (v) => {
    if (v >= arrival && (p.getPrevious() ?? 0) < arrival) {
      animate(ring, 0, {
        type: "spring",
        velocity: 115,
        stiffness: 1850,
        damping: 18,
      });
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
      if (ring.isAnimating()) ring.jump(0);
      if (impact.isAnimating()) impact.jump(0);
    }
  });
  const hint = useTransform(p, [0.035, 0.12], [1, 0]);
  return (
    <section className="flight wash" id="atis" ref={section}>
      <div className="sticky top-0 rings">
        <div className="wrap">
          <Shot
            mobile={false}
            p={p}
            impact={impact}
            ripple={ripple}
            ring={ring}
          />
          <Shot mobile p={p} impact={impact} ripple={ripple} ring={ring} />
          <div className="relative">
            <motion.div className="guide" style={{ opacity: hint }}>
              {copy.flightHint}
              <ChevronDown size={19} aria-hidden />
            </motion.div>
            <div className="values">
              <FlightText progress={p} order={0}>
                {club.flight.title}
              </FlightText>
              <div className="grid sm:grid-cols-3">
                {club.flight.values.map(([name, text], i) => (
                  <FlightText key={name} progress={p} order={i + 1}>
                    <strong>{name}</strong>
                    <p>{text}</p>
                  </FlightText>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
