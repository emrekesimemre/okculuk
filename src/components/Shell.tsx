"use client";
import { copy } from "@/config/content";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import { club, nav, pages, whatsapp } from "@/config/club";
import { distances } from "@/config/programs";
import { Brand, CTA } from "./ui";
import { MediaIndex } from "./Media";
import { AnnouncementBar } from "./AnnouncementBar";
function RangeProgress() {
  const { scrollYProgress: p } = useScroll();
  const x = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div aria-hidden className="range">
      {distances.map((d) => (
        <span key={d.m}>{d.m}m</span>
      ))}
      <motion.div style={{ x }}>
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path
            d="M1 1L11 6 1 11 3 6Z"
            fill="var(--marker)"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </motion.div>
    </div>
  );
}
function SiteHeader() {
  const path = usePathname();
  const [open, set] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const scrollAnimation = useRef<{ stop(): void } | null>(null);
  useEffect(() => {
    const cancel = () => scrollAnimation.current?.stop();
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [path]);

  function handleLogo(event: { preventDefault(): void }) {
    if (path !== "/") return;
    event.preventDefault();
    if (window.location.hash) {
      window.history.replaceState(null, "", "/" + window.location.search);
    }
    scrollAnimation.current?.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, 0);
      return;
    }
    scrollAnimation.current = animate(window.scrollY, 0, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (y) => window.scrollTo(0, y),
    });
  }

  const links = nav.map((route) => (
    <Link
      key={route}
      aria-current={path === route ? "page" : undefined}
      href={route}
      onClick={() => menu.current?.close()}
    >
      {pages[route][0]}
    </Link>
  ));
  return (
    <>
      <AnnouncementBar config={club.announcement} />
      <header>
        <div className="wrap flex items-center justify-between">
          <Brand onNavigate={handleLogo} />
          <nav aria-label="Ana menü">{links}</nav>
          <CTA>{copy.trial}</CTA>
          <button
            className="burger"
            aria-label="Menüyü aç"
            aria-expanded={open}
            onClick={() => {
              menu.current?.showModal();
              set(true);
            }}
          >
            <Menu />
          </button>
        </div>
        <dialog
          className="drawer"
          aria-label="Mobil menü"
          ref={menu}
          onClose={() => set(false)}
          onClick={(e) => {
            if (e.target === menu.current) menu.current.close();
          }}
        >
          {open && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              transition={{ duration: 0.22 }}
            >
              <button
                className="circle self-end"
                aria-label="Menüyü kapat"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
              {links}
              <Link
                className="btn"
                href="/iletisim#ders-formu"
                onClick={() => menu.current?.close()}
              >
                {copy.trial}
              </Link>
            </motion.div>
          )}
        </dialog>
        {path === "/" && <RangeProgress />}
      </header>
    </>
  );
}
function SiteFooter() {
  return (
    <footer className="dark">
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-8 items-center">
          <Brand />
          <nav aria-label="Alt menü">
            {nav.map((route) => (
              <Link href={route} key={route}>
                {pages[route][0]}
              </Link>
            ))}
          </nav>
          <Link href="/kvkk">{pages["/kvkk"][0]}</Link>
        </div>
        <div className="footnote">
          © {new Date().getFullYear()} {club.name}
          {club.demo && copy.demo}
        </div>
      </div>
    </footer>
  );
}
function MobileCtaBar() {
  const [hidden, set] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setPastHero(value > 320));
  const path = usePathname();
  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      set(visible.size > 0);
    });
    document
      .querySelectorAll("#deneme, footer")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [path]);
  return (
    <AnimatePresence>
      {!hidden && (path !== "/" || pastHero) && path !== "/iletisim" && (
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          exit={{ y: 80 }}
          className="mobile-bar"
        >
          <Link href="/iletisim#ders-formu">{club.trial}</Link>
          <a href={whatsapp()}>
            <MessageCircle size={17} /> WhatsApp
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function Shell({
  files,
  children,
}: {
  files: string[];
  children: ReactNode;
}) {
  const path = usePathname();
  return (
    <MotionConfig reducedMotion="user">
      <MediaIndex.Provider value={files}>
        <a className="skip" href="#icerik">
          İçeriğe geç
        </a>
        <SiteHeader />
        <main id="icerik">
          <div key={path} className={path === "/" ? undefined : "enter"}>
            {children}
          </div>
        </main>
        <SiteFooter />
        <MobileCtaBar key={path} />
      </MediaIndex.Provider>
    </MotionConfig>
  );
}
