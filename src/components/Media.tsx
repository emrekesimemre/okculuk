"use client";
import { createContext, useContext, useState } from "react";
import Image from "next/image";
import { club } from "@/config/club";

export const MediaIndex = createContext<string[]>([]);
export function ClubMedia({
  id,
  alt,
  priority = false,
}: {
  id: string;
  alt: string;
  priority?: boolean;
}) {
  const file = useContext(MediaIndex).find(
    (name) => name === id || name === id + ".webp",
  );
  const [failed, setFailed] = useState("");
  return file && file !== failed ? (
    <Image
      src={"/images/" + file}
      unoptimized
      fill
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      alt={alt}
      onError={() => setFailed(file)}
    />
  ) : (
    <div className="fallback rings" role="img" aria-label={alt || club.name}>
      <span>
        {club.wordmark} <b>{club.number}</b>
      </span>
    </div>
  );
}
