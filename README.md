# COFEM Tex World — Kumaş İhracat Web Sitesi

**[cofemexport.com](https://cofemexport.com)** adresinde yayında olan, bir tekstil dış ticaret firması için geliştirilmiş uçtan uca web platformu. Kumaş kataloğu, görsel tabanlı kumaş arama, yapay zeka destekli ürün görselleştirme, teklif/sipariş yönetimi ve tam özellikli bir yönetim paneli içerir.

## Ekran Görüntüleri

**Ana Sayfa**
![Ana Sayfa](docs/screenshots/01-anasayfa.jpg)

**Kumaş Kataloğu**
![Kumaş Kataloğu](docs/screenshots/02-katalog.jpg)

**Ürün Detay Sayfası**
![Ürün Detay](docs/screenshots/03-urun-detay.jpg)

**Yapay Zeka ile Görsel Üretimi** — Camellia kumaşının "Ceket" kullanım alanında yapay zeka ile görselleştirilmiş hali
![Yapay Zeka ile Görsel Üret](docs/screenshots/04-yapay-zeka-ceket.png)

**Hakkımızda**
![Hakkımızda](docs/screenshots/05-hakkimizda.jpg)

**İletişim**
![İletişim](docs/screenshots/06-iletisim.jpg)

### Yönetim Paneli

**Genel Bakış** — toplam ürün, görüntülenme, gelen mesaj ve düşük stok özetleri
![Yönetim Paneli - Genel Bakış](docs/screenshots/07-yonetim-genel-bakis.png)

**Ürün Yönetimi**
![Yönetim Paneli - Ürünler](docs/screenshots/08-yonetim-urunler.png)

**Stok Paneli** — maliyet/toptan/perakende fiyat, metre ve top bazında stok takibi
![Yönetim Paneli - Stok Paneli](docs/screenshots/09-yonetim-stok-paneli.png)

## Özellikler

- **Kumaş Kataloğu** — filtrelenebilir, kategorilere ayrılmış (Jakar, Brokar, Scuba Atlas vb.) ürün listesi; her kumaş için ağırlık, genişlik, renk ve kod gibi teknik özellikler
- **Görsel ile Arama** — yüklenen bir fotoğraftan CLIP tabanlı görsel gömme (embedding) çıkarıp kosinüs benzerliğiyle kataloğun içinde en yakın kumaşları bulan görsel arama motoru
- **Yapay Zeka ile Ürün Görselleştirme** — Google Gemini 2.5 Flash Image modeliyle, seçilen kumaşı döşemelik, perde, pantolon, ceket, gömlek, çanta, abiye gibi kullanım alanlarında gösteren görseller üretme; cihaz başına deneme hakkı sınırlaması
- **Teklif ve Numune Listesi** — ürün bazlı veya toplu (sepet) teklif isteme akışı, KVKK onay kutuları
- **Çok Kanallı Bildirim** — yeni teklif/mesaj geldiğinde Resend API ile e-posta, Meta WhatsApp Cloud API ile WhatsApp bildirimi
- **Yönetim Paneli** — şifre korumalı admin paneli: genel istatistikler (toplam ürün, görüntülenme, mesaj, düşük stok uyarısı), ürün yönetimi (görsel/video yükleme), stok takibi (maliyet/toptan/perakende fiyat, metre/top bazında stok, para birimi desteği), gelen teklif mesajlarının yönetimi
- **Güvenlik** — HMAC imzalı, zaman sınırlı admin oturum token'ları; zamanlama saldırılarına karşı sabit zamanlı karşılaştırma (`crypto.timingSafeEqual`)
- **Çok Dilli Arayüz ve KVKK Uyumluluğu** — dil seçici, çerez onay bildirimi, KVKK & Gizlilik Politikası
- **Responsive Tasarım** — mobil ve masaüstünde tutarlı deneyim

## Teknoloji Yığını

**Frontend:** React, TypeScript, Vite, Tailwind CSS v4, Fraunces & Outfit (Google Fonts)
**Backend:** Node.js, Express
**Veritabanı:** MySQL (`mysql2/promise`)
**Yapay Zeka / Görsel Arama:** Google Gemini 2.5 Flash Image ("Nano Banana"), CLIP tabanlı görsel gömme (embedding)
**Entegrasyonlar:** Resend (e-posta), Meta WhatsApp Cloud API (WhatsApp bildirimi)
**Deployment:** Railway

## Kurulum

```bash
# Bağımlılıkları yükle
pnpm install

# Geliştirme sunucusunu başlat (frontend)
pnpm run dev

# Backend'i başlat
node server.js
```

Projenin çalışması için `.env` dosyasında MySQL bağlantı bilgileri, Resend API anahtarı, Meta WhatsApp Cloud API bilgileri, Google Gemini API anahtarı ve admin paneli şifresi tanımlanmalıdır.

## Canlı Site

🔗 [cofemexport.com](https://cofemexport.com)

---

Web Sitesi Tasarım & Geliştirme: **Fatmanur Alihoca**
