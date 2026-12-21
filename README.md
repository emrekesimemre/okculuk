# Hedef 70 Okçuluk

Next.js App Router, TypeScript, Tailwind CSS, Framer Motion ve Lucide ile hazırlanmış çok sayfalı kulüp demosu. Örnek iletişim bilgileri çalışır bir kulübe ait değildir. Görseller yapay zekâ ile üretildi. Sporcu sayıları, antrenörler, adres ve madalya sayıları kurgusaldır.

## Sayfalar

- Ana sayfa `/`
- Programlar `/programlar`
- Galeri `/galeri`
- İletişim ve deneme dersi `/iletisim`
- KVKK ve çerezler `/kvkk`

## Yerel çalışma

Node.js 22 ve npm ile proje kökünde çalıştırın.

```sh
npm ci
npm run dev
```

Tarayıcıda [localhost:3000](http://localhost:3000) adresini açın. Form için sunucu, API anahtarı veya veritabanı gerekmez. Inter ve Barlow Condensed yazı tipleri Türkçe karakterleri kapsayan Fontsource paketleriyle yerel sunulur.

## Üst duyuru şeridi

`src/config/club.ts` içindeki `club.announcement.mode` görünümü, `url` ise bağlantı hedefini belirler.

| Mod | Görünüm |
| --- | --- |
| `evergreen` | Varsayılan olarak yıl ve mevsim içermeyen `evergreenText` gösterilir. |
| `autoSeason` | Tarayıcının yerel tarihine göre dönem seçilir. Aralık ayında bir sonraki yılın kış dönemi başlar. |
| `custom` | `customText` gösterilir. Boş bırakılırsa şerit gizlenir. |
| `off` | Şerit tamamen kaldırılır. |

## Yeni kulübe 15 dakikada nasıl uyarlanır?

- [ ] **0–3 dk · Kimlik.** `src/config/club.ts` içindeki kulüp adını, amblem metnini, alt başlığı, üst kayıt şeridini ve giriş metnini değiştirin. Özel amblem için `public/images/logo.svg` ekleyip `club.logo` değerini `/images/logo.svg` yapın. Tarayıcı simgesini `src/app/icon.svg` dosyasında yenileyin.
- [ ] **3–5 dk · Tema.** Aynı dosyadaki `theme` nesnesinden renkleri ayarlayın. Kök yerleşim bunları CSS değişkenleri olarak yazar. `globals.css` içindeki varsayılanlar yedektir. Açık ve koyu zeminde metin ve odak kontrastını kontrol edin.
- [ ] **5–7 dk · İletişim.** `club.url` alanına sonunda eğik çizgi olmayan HTTPS adresinizi, `phone` alanına ülke koduyla WhatsApp numaranızı girin. E-posta, çalışma saatleri, adres, yol tarifi, harita ve sosyal hesapları güncelleyin. Harita URL’sini boş bırakırsanız yalnızca şema görünür. Deneme dersi mesajını gerçek telefonda kontrol edin. WhatsApp açıldığında taslak bağlantı üzerinden sağlayıcıya aktarılır. Gönderim kullanıcıya aittir.
- [ ] **7–10 dk · Program ve içerik.** `src/config/programs.ts` içindeki grup sınırlarını, haftalık saatleri, yayları, ekipmanı ve mesafeleri gözden geçirin. Grup bulucu takvim yılı ile doğum yılı farkını kullanır. Sınıflandırma kulüp önerisidir. Galeri fotoğraflarını ve kategorilerini `src/config/gallery.ts` dosyasından yönetin. Bölüm başlıkları ve açıklamalar için `src/config/content.ts` dosyasını düzenleyin. Başarılar, antrenörler, sayfa açıklamaları ve SSS için `club.ts` dosyasını kullanın.
- [ ] **10–12 dk · Fotoğraflar.** Kullanım izni alınmış dosyaları `public/images/` dizinine koyun. Kimlik olarak uzantısız WebP adını veya uzantılı dosya adını kullanın. Giriş için yatay, odağı ortada bir fotoğraf ve diğer kareler için 3:2 oranı önerilir. Görsel listesi derlemede okunur. Eksik dosyalarda ClubMedia vektörlü marka görünümüne geçer. Değişikliklerin ardından yeniden derleyin.
- [ ] **12–14 dk · Yayın kontrolü.** Örnek KVKK metnini ve çerez açıklamasını gerçek veri işleme süreçlerinize göre hukuk danışmanınızla doğrulayın. WhatsApp, yurt dışı aktarım, çocuk verileri ve görsel izinlerini inceleyin. Örnek bilgileri değiştirdikten sonra `club.demo` değerini `false` yaparak demo notlarını kaldırın. Tarihe ve içeriğe bağlı test beklentilerini güncelleyin.
- [ ] **14–15 dk · Vercel.** Depoyu Vercel’e aktarın. Next.js ön ayarıyla kök klasörden derleyin. Önizlemede mobil menüyü, CTA bağlantılarını ve `/opengraph-image`, `/sitemap.xml`, `/robots.txt` çıktılarını kontrol edin. Alan adını bağlayıp üretime alın.

## Doğrulama

```sh
npx tsc --noEmit
npm run lint
npm run build
npx playwright install webkit
npm run test:e2e
```

Playwright üretim sunucusunu 127.0.0.1 üzerinde 3970 portunda başlatıp kapatır. 1440 × 900 ve 375 × 812 ekranlarda beş sayfanın iç bağlantılarını ve site haritasını kontrol eder. Kaldırılan `/turnuvalar` yolunun özel 404 sayfasını döndürdüğünü doğrular. Ekran görüntüleri her çalıştırmada `test-results/` altına yazılır. Atışın son konumunda ok ucu ve merkez koordinatları SVG ekran dönüşüm matrisiyle karşılaştırılır.

Azaltılmış hareket tercihinde atış son durumda gösterilir. Mobilde menü ve galeri yerel dialog bileşeniyle açılır. Galeride sağ ve sol oklarla gezebilir, Escape ile kapatabilirsiniz.
