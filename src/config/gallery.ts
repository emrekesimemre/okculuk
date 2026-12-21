import type { GalleryPhoto } from "./club";

export const gallery: GalleryPhoto[] = [
  { id: "ders", title: "İlk derste yay tutuşu", category: "Salon" },
  { id: "hedef", title: "Merkezde buluşan oklar", category: "Açık Hava" },
  {
    id: "saha",
    title: "Yarışma hattı",
    category: "Turnuva",
    objectPosition: "9% center",
  },
  { id: "salon", title: "18 metre salon parkuru", category: "Salon" },
  {
    id: "madalya",
    title: "Kupa töreni",
    category: "Turnuva",
    objectPosition: "50% 0%",
  },
  { id: "oklar", title: "Günün son serisi", category: "Açık Hava" },
  { id: "okcu", title: "Klasik yayla tam çekiş", category: "Açık Hava" },
];
