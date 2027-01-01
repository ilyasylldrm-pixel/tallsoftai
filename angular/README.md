# TALLSOFT Angular 21 Dönüşüm Projesi

Bu klasör, mevcut TALLSOFT web uygulamasının güncel **Angular 21** (Standalone Components, Zoneless, Signals, `@if`/`@for`/`@switch` Control Flow, Reactive Forms ve Lazy Routing) mimarisine dönüştürülmüş yapısını içerir. Mevcut canlı React + Node.js (`server.ts`) uygulaması bozulmadan çalışmaya devam eder; backend API uç noktaları (`/api/payments/paycell`, `/api/sms/vatansms`, `/api/shipping/kolaygelsin`, `/api/admin/*`, `/api/v1/*`) doğrudan yeniden kullanılabilir.

## Klasör Yapısı

- `src/app/models/` — Ürün, sepet, sipariş, politika ve API yanıt tipleri (`catalog.model.ts`, `cart.model.ts`, `policy.model.ts`, `api.model.ts`)
- `src/app/services/` — Signal tabanlı durum yönetimi ve HTTP servisleri (`catalog.ts`, `cart.ts`, `seo.ts`, `auth-session.ts`, `tallsoft-api.ts`)
- `src/app/components/` — Yeniden kullanılabilir Standalone bileşenler (`navbar`, `footer`, `service-card`)
- `src/app/pages/` — Lazy-loaded sayfalar (`home`, `services`, `product-detail`, `cart`, `blog`, `about`, `faq`, `process`, `technical-support`, `contact`, `policy`, `operasyon`)
- `src/app/app.routes.ts` — Tüm rotalar ve lazy-loading tanımları

## Çalıştırma

```bash
cd angular
npm install
npm run dev
```

Üretim derlemesi için:

```bash
npm run build
```
