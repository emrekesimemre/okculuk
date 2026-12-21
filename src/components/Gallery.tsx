"use client";
import { sections } from "@/config/content";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { gallery } from "@/config/gallery";
import { Heading } from "./ui";
import { Tabs } from "./Programs";
import { ClubMedia } from "./Media";

export function Gallery({ preview = false }: { preview?: boolean }) {
  const [i, set] = useState(0);
  const [index, select] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const categories = ["Tümü", "Salon", "Açık Hava", "Turnuva"];
  const photos = preview
    ? gallery.slice(0, 4)
    : gallery.filter((g) => !i || g.category === categories[i]);
  const change = (dir: number) =>
    select((index + dir + photos.length) % photos.length);
  const photo = photos[index];
  return (
    <section className="wrap block-pad">
      {preview ? (
        <Heading {...sections.gallery} link="/galeri" />
      ) : (
        <Tabs
          id="gallery"
          label="Fotoğraf türü"
          active={i}
          onChange={(v) => {
            select(0);
            set(v);
          }}
          options={categories}
        />
      )}
      <div className={"gallery " + (preview ? "preview" : "")}>
        {photos.map((g, n) => (
          <button
            key={g.id}
            aria-label={g.title}
            onClick={() => {
              select(n);
              modal.current?.showModal();
            }}
          >
            <ClubMedia id={g.id} alt={g.title} />
            <span>
              <Expand size={18} />
            </span>
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={modal}
        aria-label="Fotoğraf görüntüleyici"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") change(-1);
          if (e.key === "ArrowRight") change(1);
        }}
      >
        <div>
          <button
            className="circle"
            aria-label="Kapat"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          <div className="light-photo">
            <ClubMedia id={photo.id} alt={photo.title} />
          </div>
          <div className="flex items-center justify-between gap-2 mt-4">
            <button
              className="circle"
              aria-label="Önceki"
              onClick={() => change(-1)}
            >
              <ArrowLeft />
            </button>
            <p aria-live="polite">
              {photo.title} · {index + 1}/{photos.length}
            </p>
            <button
              className="circle"
              aria-label="Sonraki"
              onClick={() => change(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
