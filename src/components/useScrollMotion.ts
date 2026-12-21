"use client";

import { useSyncExternalStore } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const preference = window.matchMedia(query);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

// The server and the first hydration render share a static, completed frame.
// Switching the source avoids playing an impact when reduced motion is enabled.
export function useScrollMotion(progress: MotionValue<number>) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true,
  );
  const complete = useMotionValue(1);
  return reduced ? complete : progress;
}
