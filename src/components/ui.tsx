import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { club, pages, type Route } from "@/config/club";
import type { ComponentProps, ReactNode } from "react";

export function Brand({
  onNavigate,
}: Pick<ComponentProps<typeof Link>, "onNavigate">) {
  return (
    <Link
      className="brand"
      aria-label={club.name + " ana sayfa"}
      href="/"
      onNavigate={onNavigate}
    >
      {club.logo ? (
        <Image src={club.logo} alt="" width={50} height={50} />
      ) : (
        <svg
          width="54"
          height="54"
          viewBox="0 0 60 60"
          fill="none"
          aria-hidden="true"
        >
          <g
            stroke="currentColor"
            strokeWidth="4"
            transform="rotate(-42 27 33)"
          >
            <circle
              cx="27"
              cy="33"
              r="23"
              strokeDasharray="124 24"
              strokeDashoffset="-10"
            />
            <circle
              cx="27"
              cy="33"
              r="14.5"
              strokeDasharray="72 24"
              strokeDashoffset="-9"
            />
          </g>
          <g fill="var(--brand-accent)">
            <circle cx="27" cy="33" r="6" />
            <path d="M26 31 44 13V8L53 0V7H60L52 16H47L29 35Z" />
          </g>
        </svg>
      )}
      <span>
        {club.wordmark} <b>{club.number}</b>
        <small>{club.sport}</small>
      </span>
    </Link>
  );
}

export function CTA({
  href = "/iletisim#ders-formu",
  children = club.trial,
  kind = "",
}: {
  href?: string;
  children?: ReactNode;
  kind?: string;
}) {
  return (
    <Link className={"btn " + kind} href={href}>
      {children}
      <ArrowRight size={20} aria-hidden />
    </Link>
  );
}
export function Heading({
  tag,
  title,
  link,
}: {
  tag: string;
  title: string;
  link?: Route;
}) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{tag}</div>
        <h2>{title}</h2>
      </div>
      {link && (
        <CTA kind="link" href={link}>
          {pages[link][0]} <span className="sr-only">sayfasına git</span>
        </CTA>
      )}
    </div>
  );
}
export function Banner({ route }: { route: Route }) {
  return (
    <section className="banner wash rings">
      <div className="wrap">
        <div className="eyebrow">{club.name}</div>
        <h1>{pages[route][0]}</h1>
        <p>{pages[route][1]}</p>
      </div>
    </section>
  );
}

export function Target({
  triple = false,
  r = 100,
  showScore = true,
}: {
  triple?: boolean;
  r?: number;
  showScore?: boolean;
}) {
  const colors = [
    "--surface-card",
    "--ink",
    "--brand-bright",
    "--target-red",
    "--brand-accent",
  ];
  return (
    <g>
      {Array.from({ length: triple ? 5 : 10 }, (_, i) => {
        const ring = i + (triple ? 5 : 0);
        return (
          <circle
            key={ring}
            r={(r * (10 - ring)) / (triple ? 5 : 10)}
            fill={"var(" + colors[Math.floor(ring / 2)] + ")"}
            stroke={ring === 3 ? "var(--surface-base)" : "var(--ink)"}
            strokeWidth={r * 0.005}
          />
        );
      })}
      {showScore && (
        <text
          textAnchor="middle"
          y={r * 0.035}
          fontWeight="800"
          fontSize={r * 0.1}
          fill="var(--ink)"
        >
          10
        </text>
      )}
    </g>
  );
}
