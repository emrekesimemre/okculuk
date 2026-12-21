"use client";
import { createContext, useContext, useState } from "react";
import Image from "next/image";
import { club } from "@/config/club";

export const MediaIndex = createContext<string[]>([]);
export function ClubMedia({
  id,
  alt,
  priority = false,
  objectPosition,
}: {
  id: string;
  alt: string;
  priority?: boolean;
  objectPosition?: string;
}) {
  const files = useContext(MediaIndex);
  const file = [
    id,
    ...["webp", "avif", "jpg", "jpeg", "png"].map((ext) => id + "." + ext),
  ].find((name) => files.includes(name));
  const [failed, setFailed] = useState("");
  return file && file !== failed ? (
    <Image
      src={"/images/" + file}
      unoptimized
      fill
      className="object-cover"
      style={{ objectPosition }}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      alt={alt}
      onError={() => setFailed(file)}
    />
  ) : (
    <div className="fallback rings" role="img" aria-label={alt || club.name}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        stroke="currentColor"
        fill="none"
      >
        {[14, 26, 38].map((r) => (
          <circle key={r} cx="45" cy="55" r={r} strokeWidth="2" />
        ))}
        <circle
          cx="45"
          cy="55"
          r="5"
          stroke="none"
          fill="var(--brand-accent)"
        />
        <path
          d="M45 55 91 9M73 27V16L86 3V14H97L84 27Z"
          stroke="var(--brand-bright)"
          strokeWidth="3"
        />
      </svg>
      <span>
        {club.wordmark} <b>{club.number}</b>
      </span>
    </div>
  );
}
