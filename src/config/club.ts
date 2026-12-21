export const theme = {
  "--brand-primary": "#0E1D73",
  "--brand-deep": "#102060",
  "--brand-bright": "#2A4AB8",
  "--brand-accent": "#F2C100",
  "--closing-end": "#16298C",
  "--medal-gold": "#D9A406",
  "--medal-silver": "#8C97AB",
  "--medal-bronze": "#B87346",
  "--surface-base": "#F8FAFD",
  "--surface-card": "#FFFFFF",
  "--surface-tint": "#EBF1FA",
  "--line": "#DCE4F2",
  "--marker": "#D9A600",
  "--surface-soft": "#EEF3FB",
  "--ink": "#0F1A3A",
  "--ink-muted": "#4E5C7C",
  "--target-red": "#D12026",
};
export type GalleryPhoto = {
  id: string;
  title: string;
  category: string;
  objectPosition?: string;
};

export type AnnouncementConfig = {
  mode: "evergreen" | "autoSeason" | "custom" | "off";
  evergreenText: string;
  customText: string;
  url: string;
};

export function seasonAnnouncement(date: Date) {
  const month = date.getMonth();
  const seasons = ["Kış", "İlkbahar", "Yaz", "Sonbahar"];
  const season = seasons[Math.floor(((month + 1) % 12) / 3)];
  const year = date.getFullYear() + (month === 11 ? 1 : 0);
  return `${year} ${season} Dönemi Yeni Kayıtları Açık`;
}

export const club = {
  name: "Hedef 70 Okçuluk",
  wordmark: "Hedef",
  number: "70",
  sport: "Okçuluk",
  demo: true,
  logo: "",
  url: "https://hedef70.example",
  phone: "+90 507 117 47 84",
  mail: "merhaba@hedef70.example",
  address: "Örnek Spor Kampüsü, Okçuluk Salonu, B Blok",
  directions:
    "Kampüsün kuzey girişinden spor salonu tabelalarını takip edin. B Blok girişinde bisiklet parkı ve otopark bulunur.",
  map: "",
  socials: [
    ["Instagram", "https://www.instagram.com/"],
    ["YouTube", "https://www.youtube.com/"],
  ],
  hours: [
    ["Pazartesi", "Kapalı"],
    ["Salı – Cuma", "10.00 – 21.00"],
    ["Cumartesi – Pazar", "09.00 – 18.00"],
  ],
  announcement: {
    mode: "evergreen",
    evergreenText: "Yeni Dönem Kayıtları Açık · Ücretsiz Deneme Dersi",
    customText: "",
    url: "/iletisim",
  } satisfies AnnouncementConfig,
  trial: "Ücretsiz Deneme Dersi",
  greeting: "Merhaba, ücretsiz deneme dersi için bilgi almak istiyorum.",
  hero: {
    tag: "Okçuluk Spor Kulübü",
    title: ["İlk oktan", "tam isabete."],
    description:
      "Her yaşa ve seviyeye uygun klasik ve makaralı yay eğitimleriyle okçuluğa ilk adımını at.",
    slides: ["okcu", "saha", "hedef"],
  },
  stats: [
    { value: 250, suffix: "+", label: "Aktif Sporcu" },
    { value: 48, suffix: "", label: "Madalya" },
    { value: 12, suffix: "+", label: "Yıllık Deneyim" },
  ],
  flight: {
    title: "Odak. Disiplin. Tam İsabet.",
    values: [
      ["Odak", "Nefesini düzenle, bakışını merkeze sabitle."],
      ["Disiplin", "Her atışta aynı duruşu ve ritmi yakala."],
      ["Kararlılık", "Her oku yeni bir öğrenme fırsatı olarak gör."],
    ],
  },
  medals: [
    ["Altın", 18],
    ["Gümüş", 16],
    ["Bronz", 14],
  ] as const,
  coaches: [
    {
      name: "Duru Yel",
      role: "Klasik Yay Antrenörü",
      specialty: "Temel teknik",
      bio: "Başlangıç gruplarında dengeli duruş, nefes ve temiz bırakış üzerine çalışır.",
      photo: "duru",
    },
    {
      name: "Aras Tan",
      role: "Makaralı Yay Antrenörü",
      specialty: "Yarışma hazırlığı",
      bio: "Sporcuların ekipman ayarlarını ve yarışma hazırlıklarını bireysel olarak planlar.",
      photo: "aras",
    },
  ],
  journey: [
    ["Deneme Dersi", "Ekipmanı tanı ve ilk okunu antrenör eşliğinde at."],
    ["Grup Yerleşimi", "Yaşına ve deneyimine uygun gruba katıl."],
    ["Düzenli Antrenman", "Haftalık çalışmalarla atış tekniğini geliştir."],
    [
      "Lisans & Turnuva",
      "Antrenörünle lisansını planla ve yarışmalara hazırlan.",
    ],
  ],
  faq: [
    [
      "Okçuluğa kaç yaşında başlanabilir?",
      "Kulübümüzde 7 yaşından itibaren deneme dersine katılabilirsiniz. Çocukların hazır oluşunu ilk derste antrenörümüz değerlendirir.",
    ],
    [
      "Kendi yayımızı almamız gerekiyor mu?",
      "Hayır. Deneme dersinde ve başlangıç grubunda yay, ok, parmaklık ve kolluk kulübümüz tarafından sağlanır.",
    ],
    [
      "Ders ücretleri nasıl belirleniyor?",
      "İlk deneme dersi ücretsizdir. Aylık ücret grup ve antrenman sıklığına göre değişir. Güncel ücretleri WhatsApp üzerinden paylaşabiliriz.",
    ],
    [
      "Antrenmanlar salonda mı, açık havada mı?",
      "Kış döneminde ağırlıklı olarak salonda çalışıyoruz. Hava koşulları uygun olduğunda açık hava sahasına geçiyoruz.",
    ],
    [
      "Çocuğum ne zaman yarışmalara katılabilir?",
      "Antrenörümüz teknik yeterlilik ve düzenli katılımı değerlendirir. Sporcu ve velinin isteğiyle lisans sürecini başlatıp uygun turnuvayı birlikte seçeriz.",
    ],
  ],
};
export function whatsapp(message = club.greeting) {
  return (
    "https://wa.me/" +
    club.phone.replace(/\D/g, "") +
    "?text=" +
    encodeURIComponent(message)
  );
}
export const pages = {
  "/": [
    "Ana Sayfa",
    "Çocuklar ve yetişkinler için klasik ve makaralı yay programlarını keşfet, ücretsiz deneme dersini planla.",
  ],
  "/programlar": [
    "Programlar",
    "Yaş grubunu bul, yay türlerini karşılaştır ve haftalık antrenman saatlerini incele.",
  ],
  "/galeri": [
    "Galeri",
    "Salondan açık hava sahasına, ilk antrenmandan madalya anına kulüpte yaşam.",
  ],
  "/iletisim": [
    "İletişim",
    "Ücretsiz deneme dersini planla veya ekibimize ulaş.",
  ],
  "/kvkk": [
    "KVKK ve Çerezler",
    "Kişisel verilerin işlenmesi ve çerez kullanımına ilişkin aydınlatma metni.",
  ],
};
export type Route = keyof typeof pages;
export const nav: Route[] = ["/programlar", "/galeri", "/iletisim"];
export const privacy = [
  [
    "Veri sorumlusu",
    club.name +
      " olarak deneme dersi ve iletişim talepleriniz kapsamındaki kişisel verileriniz hakkında sizi bilgilendiriyoruz.",
  ],
  [
    "İşlenen veriler ve amaç",
    "İlettiğiniz ad, iletişim bilgileri, doğum yılı, yay tercihi ve ders zamanı bilgilerini talebinizi yanıtlamak ve uygun antrenman grubunu planlamak için kullanırız. Lütfen sağlık bilgisi veya kimlik numarası paylaşmayın.",
  ],
  [
    "Toplama yöntemi ve aktarım",
    "Form, mesaj taslağını cihazınızda oluşturur. WhatsApp bağlantısını açarsanız taslak bağlantı üzerinden hizmet sağlayıcısına iletilir. Kulüp mesajınızı siz gönderdiğinizde alır. Bu hizmetin kullanımı yurt dışına veri aktarımı içerebilir. Alternatif olarak bize telefonla ulaşabilirsiniz.",
  ],
  [
    "Hukuki sebep ve saklama",
    "Ders talebinizle doğrudan ilgili işlemler için KVKK madde 5/2-c kapsamında sözleşmenin kurulması veya ifası sebebi esas alınır. Talep sonuçlandığında ve varsa yasal saklama süresi dolduğunda veriler silinir.",
  ],
  [
    "Haklarınız",
    "KVKK madde 11 kapsamında bilgi edinme, düzeltme, silme ve itiraz taleplerinizi " +
      club.mail +
      " üzerinden iletebilirsiniz.",
  ],
  [
    "Çerezler",
    "Bu demo reklam veya analiz çerezi yerleştirmez. Sosyal ağ, harita ve mesajlaşma bağlantıları kendi çerez politikalarına sahip harici sayfalara yönlendirir.",
  ],
];
