"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { sections } from "@/config/content";
import { gallery } from "@/config/gallery";
import { Heading } from "./ui";
import { Tabs } from "./Programs";
import { ClubMedia } from "./Media";

const categories = ["Tümü", "Salon", "Açık Hava", "Turnuva"];
function focusOnOpen(button: HTMLButtonElement | null) {
  button?.focus({ preventScroll: true });
}

export function Gallery({ preview = false }: { preview?: boolean }) {
  const [category, setCategory] = useState(0);
  const [index, select] = useState<number | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const photos = preview
    ? gallery.slice(0, 4)
    : gallery.filter((g) => !category || g.category === categories[category]);
  const photo = index === null ? null : photos[index];
  const change = (dir: number) =>
    select((current) =>
      current === null ? null : (current + dir + photos.length) % photos.length,
    );
  const close = () => select(null);

  return (
    <section className="wrap block-pad">
      {preview ? (
        <Heading {...sections.gallery} link="/galeri" />
      ) : (
        <Tabs
          id="gallery"
          label="Fotoğraf türü"
          active={category}
          onChange={setCategory}
          options={categories}
        />
      )}
      <div className={`gallery${preview ? " preview" : ""}`}>
        {photos.map((g, n) => (
          <button
            key={g.id}
            aria-label={g.title}
            aria-haspopup="dialog"
            onClick={() => {
              select(n);
              modal.current?.showModal();
            }}
          >
            <ClubMedia
              priority={!preview && n === 0}
              id={g.id}
              alt={g.title}
              objectPosition={g.objectPosition}
            />
            <span className="photo-caption" aria-hidden>
              {g.title}
            </span>
            <span className="expand" aria-hidden>
              <Expand size={17} />
            </span>
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={modal}
        aria-label="Fotoğraf görüntüleyici"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") change(-1);
          if (e.key === "ArrowRight") change(1);
        }}
      >
        <AnimatePresence onExitComplete={() => modal.current?.close()}>
          {photo && index !== null && (
            <motion.div
              key="overlay"
              className="light-overlay"
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            >
              <motion.div
                className="light-panel"
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                exit={{ y: 8 }}
                transition={{ duration: reduced ? 0 : 0.2 }}
              >
                <button
                  ref={focusOnOpen}
                  className="circle"
                  aria-label="Kapat"
                  onClick={close}
                >
                  <X />
                </button>
                <div className="light-photo">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={photo.id}
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: reduced ? 0 : 0.24,
                        ease: "easeOut",
                      }}
                    >
                      <ClubMedia
                        id={photo.id}
                        alt={photo.title}
                        objectPosition={photo.objectPosition}
                        priority
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="light-controls">
                  <button
                    className="circle"
                    aria-label="Önceki"
                    onClick={() => change(-1)}
                  >
                    <ArrowLeft />
                  </button>
                  <p aria-live="polite">
                    {photo.title}
                    <small>
                      {index + 1} / {photos.length}
                    </small>
                  </p>
                  <button
                    className="circle"
                    aria-label="Sonraki"
                    onClick={() => change(1)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </section>
  );
}
