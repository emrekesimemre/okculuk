export const groups = [
  {
    name: "Minikler",
    min: 7,
    max: 9,
    goal: "5–10 m",
    indoor: "Salı · 17.00",
    outdoor: "Cumartesi · 10.00",
    text: "Oyunlarla denge, temel duruş ve güvenli atış.",
  },
  {
    name: "Küçükler",
    min: 10,
    max: 12,
    goal: "10–18 m",
    indoor: "Çarşamba · 17.00",
    outdoor: "Pazar · 10.00",
    text: "Yay kontrolü, nişan alma ve tutarlı bırakış.",
  },
  {
    name: "Yıldızlar",
    min: 13,
    max: 15,
    goal: "18–30 m",
    indoor: "Perşembe · 18.00",
    outdoor: "Cumartesi · 13.00",
    text: "Atış ritmi, puan takibi ve yarışma hazırlığı.",
  },
  {
    name: "Gençler / Büyükler",
    min: 16,
    max: 100,
    goal: "18–70 m",
    compoundGoal: "18–50 m",
    indoor: "Cuma · 19.00",
    outdoor: "Pazar · 14.00",
    text: "Hobi ve performans gruplarında kişisel hedefler.",
  },
];
export const minAge = Math.min(...groups.map((g) => g.min));
export const maxAge = Math.max(...groups.map((g) => g.max));
export const beginnerGoal = "5–10 m";
export const age = (g: (typeof groups)[number]) =>
  g.max === maxAge ? g.min + "+" : g.min + "–" + g.max;
export const bows = [
  {
    name: "Klasik Yay",
    text: "Yayı parmaklarınla çekip bırakırken nefesini, dengeni ve ritmini geliştir. Olimpik disiplinde mesafeyi adım adım 70 metreye taşı.",
    img: "okcu",
  },
  {
    name: "Makaralı Yay",
    text: "Makara sistemi tam çekişte tuttuğun yükü azaltır. Mercekli nişangâh ve mekanik bırakışla 50 metrede hassas gruplama çalış.",
    img: "saha",
  },
];
export const choices = ["Yeni Başlayacağım", ...bows.map((b) => b.name)];
export const checklist = [
  "Hareketi kısıtlamayan, dar kollu üst",
  "Kapalı spor ayakkabısı",
  "Uzun saçlar için toka",
  "Su matarası",
];
export const distances = [
  {
    m: 18,
    label: "18m (Salon)",
    group: "Başlangıç ve ileri seviye",
    bow: "Klasik ve makaralı yay",
    text: "Salonda rüzgâr etkisi olmadan duruş ve bırakış çalışılır. Tek merkezli 10 halkalı yüzde 1–10 puanlama uygulanır.",
    tripleText:
      "Salonda rüzgâr etkisi olmadan çalışılır. Yarışma düzeninde her oka ayrı bir merkez düşer; 6–10 puanlama uygulanır.",
    size: "40 cm",
  },
  {
    m: 30,
    label: "30m",
    group: "Küçükler ve yıldızlar",
    bow: "Klasik ve makaralı yay",
    text: "Açık havaya geçişte mesafe artar. Sporcu nişangâh ayarını öğrenir ve oklarını tek merkezin çevresinde toplamaya çalışır.",
    tripleText:
      "30 metrede üçlü düzeni tek merkezli hedefle karşılaştır. Her ok farklı bir merkeze yönelir ve her merkezde yalnızca 6–10 puanlık halkalar görünür.",
    size: "80 cm",
  },
  {
    m: 50,
    label: "50m (Makaralı)",
    group: "Gençler ve büyükler",
    bow: "Makaralı yay",
    text: "Daha uzun uçuşta rüzgârın etkisi belirginleşir. Makaralı yay sporcuları aynı merkezde sıkı gruplar oluşturmaya çalışır.",
    tripleText:
      "50 metrede makaralı yayla çalışılan hedefi üçlü salon düzeniyle karşılaştır. Burada her ok için ayrı bir merkez ve beş puan halkası var.",
    size: "80 cm",
  },
  {
    m: 70,
    label: "70m (Klasik)",
    group: "Gençler ve büyükler",
    bow: "Klasik yay",
    text: "Klasik yayın olimpik mesafesinde amaç, değişen hava koşullarında aynı tekniği koruyarak tek merkeze ulaşmak.",
    tripleText:
      "70 metrelik klasik yay hedefinden farklı olarak bu salon düzeninde üç ayrı merkez bulunur. Her merkeze bir ok atılır.",
    size: "122 cm",
  },
];
export const times = ["Hafta içi", "Hafta sonu", "Fark etmez"];
