"use client";

import Link from "next/link";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { useSyncExternalStore } from "react";
import { seasonAnnouncement, type AnnouncementConfig } from "@/config/club";

function subscribeToDate(refresh: () => void) {
  let timer: number;
  function schedule() {
    window.clearTimeout(timer);
    const now = new Date();
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    timer = window.setTimeout(schedule, midnight.getTime() - now.getTime());
    refresh();
  }
  schedule();
  document.addEventListener("visibilitychange", schedule);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", schedule);
  };
}

function Message({ text, url }: { text: string; url: string }) {
  return (
    <Link className="announcement" href={url}>
      <Megaphone size={16} aria-hidden />
      <span>{text}</span>
      <ArrowUpRight size={15} aria-hidden />
    </Link>
  );
}

function SeasonalMessage({ url }: { url: string }) {
  const text = useSyncExternalStore(
    subscribeToDate,
    () => seasonAnnouncement(new Date()),
    () => null,
  );
  // Reserve the same row on the server and during the first client render.
  if (text === null) return <div className="announcement" aria-hidden="true" />;
  return <Message text={text} url={url} />;
}

export function AnnouncementBar({ config }: { config: AnnouncementConfig }) {
  const { mode, url, evergreenText, customText } = config;
  if (mode === "off") return null;
  if (mode === "autoSeason") return <SeasonalMessage url={url} />;
  const text = mode === "custom" ? customText.trim() : evergreenText;
  return text ? <Message text={text} url={url} /> : null;
}
