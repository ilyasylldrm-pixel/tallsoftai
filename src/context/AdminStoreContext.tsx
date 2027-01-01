import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BANK_TRANSFER_INFO, TALLSOFT_ASSETS } from '../data/tallsoftData';
import { useCart, type SubmittedOrderRecord } from './CartContext';

export type AdminProductCategory =
  | 'e-İmza'
  | 'e-Fatura & e-Belge'
  | 'Mali Mühür'
  | 'KEP'
  | 'ERP & Yazılım'
  | 'Donanım & Aksesuar';

export type AdminProductStatus = 'aktif' | 'taslak' | 'tukendi';

export interface AdminProduct {
  id: string;
  sku: string;
  title: string;
  category: AdminProductCategory;
  price: number;
  stock: number | null; // null = Sınırsız / Dijital
  status: AdminProductStatus;
  deliveryNote: string;
  summary: string;
  imageSrc: string;
  isCore?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AdminOrderStatus =
  | 'yeni'
  | 'odeme-bekliyor'
  | 'hazirlaniyor'
  | 'kargoda'
  | 'teslim-edildi'
  | 'iptal';

export type AdminPaymentStatus = 'odendi' | 'bekliyor' | 'ofiste' | 'iade';

export interface AdminOrderLineItem {
  productId: string;
  productTitle: string;
  category: AdminProductCategory;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  parameterSummary: string;
}

export interface AdminOrder {
  id: string;
  refCode: string;
  createdAtIso: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  deliveryAddress: string;
  billingTypeLabel: string;
  paymentMethodLabel: string;
  paymentStatus: AdminPaymentStatus;
  status: AdminOrderStatus;
  cargoCompany: string;
  trackingCode: string;
  adminNote: string;
  items: AdminOrderLineItem[];
  grandTotal: number;
  source: 'site' | 'panel';
}

export type AdminUserRole = 'yonetici' | 'destek' | 'kurumsal-musteri' | 'bireysel-musteri';
export type AdminUserStatus = 'aktif' | 'pasif' | 'askida';

export interface AdminUser {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  taxOrTcNo: string;
  city: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  notes: string;
  createdAtIso: string;
  lastActivityIso: string;
}

export type CommunicationChannel = 'email' | 'whatsapp' | 'sms';

export interface CustomerMessageLog {
  id: string;
  channel: CommunicationChannel;
  recipientName: string;
  recipientContact: string;
  orderRef?: string;
  subject?: string;
  body: string;
  sentAtIso: string;
  status: 'gonderildi';
}

export interface DailyReportRow {
  dateKey: string; // YYYY-MM-DD
  dateLabel: string; // 16 Ara
  fullDateLabel: string; // 16.12.2026
  orderCount: number;
  completedCount: number;
  pendingCount: number;
  cancelledCount: number;
  grossRevenue: number;
  collectedRevenue: number;
  avgBasket: number;
  topProduct: string;
}

export interface MessageComposerPrefill {
  channel: CommunicationChannel;
  recipientName: string;
  recipientEmail?: string;
  recipientPhone?: string;
  orderRef?: string;
  subject?: string;
  body?: string;
}

export const ORDER_STATUS_META: Record<
  AdminOrderStatus,
  { label: string; textClass: string; bgClass: string; borderClass: string }
> = {
  yeni: {
    label: 'Yeni Sipariş',
    textClass: 'text-[#4c45b3]',
    bgClass: 'bg-[#f0efff]',
    borderClass: 'border-[#d3d0ff]',
  },
  'odeme-bekliyor': {
    label: 'Ödeme Bekliyor',
    textClass: 'text-[#b45309]',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
  hazirlaniyor: {
    label: 'Hazırlanıyor',
    textClass: 'text-sky-700',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
  },
  kargoda: {
    label: 'Kargoya Verildi',
    textClass: 'text-indigo-700',
    bgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
  },
  'teslim-edildi': {
    label: 'Teslim Edildi',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
  },
  iptal: {
    label: 'İptal Edildi',
    textClass: 'text-red-700',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
  },
};

export const PAYMENT_STATUS_META: Record<
  AdminPaymentStatus,
  { label: string; textClass: string }
> = {
  odendi: { label: 'Ödendi', textClass: 'text-emerald-700' },
  bekliyor: { label: 'Havale Bekliyor', textClass: 'text-[#b45309]' },
  ofiste: { label: 'Ofiste Ödenecek', textClass: 'text-sky-700' },
  iade: { label: 'İade Edildi', textClass: 'text-red-700' },
};

export const USER_ROLE_LABELS: Record<AdminUserRole, string> = {
  yonetici: 'Yönetici',
  destek: 'Teknik Destek',
  'kurumsal-musteri': 'Kurumsal Müşteri',
  'bireysel-musteri': 'Bireysel Müşteri',
};

export const USER_STATUS_META: Record<AdminUserStatus, { label: string; textClass: string }> = {
  aktif: { label: 'Aktif', textClass: 'text-emerald-700' },
  pasif: { label: 'Pasif', textClass: 'text-slate-500' },
  askida: { label: 'Askıda', textClass: 'text-red-700' },
};

export const PRODUCT_STATUS_META: Record<
  AdminProductStatus,
  { label: string; textClass: string }
> = {
  aktif: { label: 'Satışta', textClass: 'text-emerald-700' },
  taslak: { label: 'Taslak', textClass: 'text-amber-700' },
  tukendi: { label: 'Stok Tükendi', textClass: 'text-red-700' },
};

export const MESSAGE_TEMPLATES: {
  id: string;
  label: string;
  channel: 'all' | CommunicationChannel;
  subject: string;
  body: string;
}[] = [
  {
    id: 'siparis-onay-iban',
    label: 'Sipariş Onayı & Havale / IBAN Bilgisi',
    channel: 'all',
    subject: 'TALLSOFT Sipariş Onayı ve Banka Havale Bilgileri',
    body: `Sayın {{musteri}}, {{siparisNo}} numaralı siparişiniz alınmıştır. Banka Havalesi / EFT ödemeniz için:\nAlıcı: ${BANK_TRANSFER_INFO.accountHolder}\nIBAN: ${BANK_TRANSFER_INFO.ibanFormatted}\nDekontunuzu paylaştıktan sonra kurulum ve aktivasyon işleminizi aynı gün başlatıyoruz.`,
  },
  {
    id: 'kargo-bildirimi',
    label: 'Kargo Takip Bildirimi',
    channel: 'all',
    subject: 'TALLSOFT Siparişiniz Kargoya Verildi',
    body: 'Sayın {{musteri}}, {{siparisNo}} numaralı paketiniz numaralı güvenlik bandıyla mühürlenerek kargoya teslim edilmiştir. Cihazınız elinize ulaştığında 0538 929 12 37 hattımızdan ücretsiz uzaktan kurulum desteği alabilirsiniz.',
  },
  {
    id: 'kurulum-destek',
    label: 'e-İmza / Mali Mühür Uzaktan Kurulum',
    channel: 'all',
    subject: 'TALLSOFT Ücretsiz Uzaktan Kurulum ve Aktivasyon Bilgilendirmesi',
    body: 'Sayın {{musteri}}, sertifika sürücü kurulumu, PIN belirleme ve UYAP / GİB / e-Devlet aktivasyon işlemleriniz için teknik destek ekibimiz hazırdır. Uygun olduğunuzda 0538 929 12 37 numarasından bize ulaşabilirsiniz.',
  },
  {
    id: 'yenileme-hatirlatma',
    label: 'Sertifika / Kontör Yenileme Hatırlatması',
    channel: 'all',
    subject: 'TALLSOFT Sertifika ve Kontör Yenileme Bilgilendirmesi',
    body: 'Sayın {{musteri}}, e-İmza sertifikanızın veya e-Fatura kontör paketinizin kesintisiz devamı için yenileme sürecinizi aynı gün tamamlayabiliriz. Detaylı bilgi için yanıtlayabilir veya 0538 929 12 37 üzerinden ulaşabilirsiniz.',
  },
];

const PRODUCTS_STORAGE_KEY = 'tallsoft_admin_products_v1';
const ORDERS_STORAGE_KEY = 'tallsoft_admin_orders_v1';
const USERS_STORAGE_KEY = 'tallsoft_admin_users_v1';
const MESSAGES_STORAGE_KEY = 'tallsoft_admin_messages_v1';

function daysAgoIso(daysAgo: number, hour = 11, minute = 20): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function formatDateTimeTR(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function inferCategoryFromProductId(productId: string): AdminProductCategory {
  if (productId === 'e-imza' || productId === 'kargo-e-imza') return 'e-İmza';
  if (productId === 'e-fatura') return 'e-Fatura & e-Belge';
  if (productId === 'mali-muhur') return 'Mali Mühür';
  if (productId === 'kep') return 'KEP';
  return 'ERP & Yazılım';
}

function buildDefaultProducts(prices: Record<string, number>): AdminProduct[] {
  const now = daysAgoIso(30, 9, 0);
  return [
    {
      id: 'e-imza',
      sku: 'TS-EIMZA-3Y',
      title: 'e-İmza (3 Yıllık Nitelikli Elektronik İmza)',
      category: 'e-İmza',
      price: prices['e-imza'] ?? 2500,
      stock: 84,
      status: 'aktif',
      deliveryNote: 'Konya ofiste 15 dakikada elden teslim · 81 ile aynı gün kargo',
      summary: 'BTK onaylı Arkİmza 3 yıllık nitelikli sertifika, USB okuyucu ve ücretsiz kurulum.',
      imageSrc: '/assets/aistudio/1_c4eca886.png',
      isCore: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'e-fatura',
      sku: 'TS-EFAT-100',
      title: 'e-Fatura, e-Arşiv & e-İrsaliye Kontör Paketi',
      category: 'e-Fatura & e-Belge',
      price: prices['e-fatura:100'] ?? prices['e-fatura'] ?? 900,
      stock: null,
      status: 'aktif',
      deliveryNote: '2 yıl geçerli kontör havuzu · Aynı gün GİB aktivasyonu',
      summary: '100 ile 50.000 kontör arası seçeneklerle GİB uyumlu e-Belge ve 10 yıl dijital arşiv.',
      imageSrc: TALLSOFT_ASSETS.efaturaBelge,
      isCore: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'mali-muhur',
      sku: 'TS-MALIM-3Y',
      title: 'Mali Mühür Başvuru & Kurulum Desteği (3 Yıl)',
      category: 'Mali Mühür',
      price: prices['mali-muhur'] ?? 2950,
      stock: 36,
      status: 'aktif',
      deliveryNote: 'Kamu SM başvuru takibi, PIN oluşturma ve e-Defter aktivasyonu dahil',
      summary: 'Limited ve A.Ş. firmaları için 3 yıl geçerli tüzel kişi dijital kaşe süreci.',
      imageSrc: TALLSOFT_ASSETS.maliMuhurToken,
      isCore: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'kep',
      sku: 'TS-KEP-KUR',
      title: 'KEP (Kayıtlı Elektronik Posta) Hesabı',
      category: 'KEP',
      price: prices.kep ?? 1450,
      stock: null,
      status: 'aktif',
      deliveryNote: 'Aynı gün hesap aktivasyonu · Detaylı bilgi için arayınız',
      summary: '7201 sayılı Tebligat Kanunu uyumlu resmi yazışma ve yasal delil altyapısı.',
      imageSrc: TALLSOFT_ASSETS.kepLogo,
      isCore: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function buildInitialUsers(): AdminUser[] {
  return [
    {
      id: 'usr-admin-1',
      fullName: 'Abdurrahman Şimşek',
      companyName: 'TALLSOFT Bilişim',
      email: 'destek@tallsoft.com.tr',
      phone: '0538 929 12 37',
      taxOrTcNo: '8110338717',
      city: 'Konya',
      role: 'yonetici',
      status: 'aktif',
      notes: 'Kurucu yönetici ve ana yetkili hesap.',
      createdAtIso: daysAgoIso(180, 9, 0),
      lastActivityIso: daysAgoIso(0, 9, 45),
    },
    {
      id: 'usr-support-1',
      fullName: 'Emre Karaca',
      companyName: 'TALLSOFT Teknik Destek',
      email: 'kurulum@tallsoft.com.tr',
      phone: '0538 929 12 38',
      taxOrTcNo: '',
      city: 'Konya',
      role: 'destek',
      status: 'aktif',
      notes: 'Uzaktan e-İmza, UYAP, Akis ve GİB kurulum sorumlusu.',
      createdAtIso: daysAgoIso(120, 10, 0),
      lastActivityIso: daysAgoIso(0, 10, 15),
    },
    {
      id: 'usr-101',
      fullName: 'Ahmet Kaya',
      companyName: 'Kaya Makina Sanayi Ltd. Şti.',
      email: 'ahmet.kaya@kayamakina.com.tr',
      phone: '0532 418 65 20',
      taxOrTcNo: '5280441923',
      city: 'Konya',
      role: 'kurumsal-musteri',
      status: 'aktif',
      notes: 'e-Fatura 5.000 kontör ve Mali Mühür aktif müşterisi.',
      createdAtIso: daysAgoIso(27, 14, 10),
      lastActivityIso: daysAgoIso(0, 11, 20),
    },
    {
      id: 'usr-102',
      fullName: 'Av. Zeynep Demirtaş',
      companyName: 'Demirtaş Hukuk Bürosu',
      email: 'zeynep@demirtashukuk.av.tr',
      phone: '0544 712 33 09',
      taxOrTcNo: '34819204512',
      city: 'Ankara',
      role: 'bireysel-musteri',
      status: 'aktif',
      notes: 'UYAP e-İmza 3 yıllık paket kullanıcısı.',
      createdAtIso: daysAgoIso(22, 11, 30),
      lastActivityIso: daysAgoIso(1, 16, 40),
    },
    {
      id: 'usr-103',
      fullName: 'SMMM Mustafa Özdemir',
      companyName: 'Özdemir Mali Müşavirlik',
      email: 'mustafa@ozdemirsmmm.com',
      phone: '0533 609 48 11',
      taxOrTcNo: '6420198345',
      city: 'Konya',
      role: 'kurumsal-musteri',
      status: 'aktif',
      notes: 'Mükellefleri için düzenli toplu e-İmza ve e-Fatura yönlendirmesi yapıyor.',
      createdAtIso: daysAgoIso(45, 9, 15),
      lastActivityIso: daysAgoIso(0, 14, 5),
    },
    {
      id: 'usr-104',
      fullName: 'Elif Arslan',
      companyName: 'Arslan Tarım ve Gıda A.Ş.',
      email: 'finans@arslangida.com.tr',
      phone: '0505 834 90 12',
      taxOrTcNo: '0840559102',
      city: 'Karaman',
      role: 'kurumsal-musteri',
      status: 'aktif',
      notes: 'e-Müstahsil + e-İrsaliye 10.000 kontör geçişi tamamlandı.',
      createdAtIso: daysAgoIso(18, 15, 25),
      lastActivityIso: daysAgoIso(2, 13, 10),
    },
    {
      id: 'usr-105',
      fullName: 'Dr. Hakan Yıldız',
      companyName: 'Özel Selçuklu Klinik',
      email: 'hakan.yildiz@selcukluklinik.com',
      phone: '0535 291 74 63',
      taxOrTcNo: '29184756104',
      city: 'Konya',
      role: 'bireysel-musteri',
      status: 'aktif',
      notes: 'e-Reçete ve MEDULA için e-İmza kurulumu yapıldı.',
      createdAtIso: daysAgoIso(12, 10, 50),
      lastActivityIso: daysAgoIso(3, 11, 0),
    },
    {
      id: 'usr-106',
      fullName: 'Serkan Çelik',
      companyName: 'Çelik Lojistik Taşımacılık Ltd. Şti.',
      email: 'muhasebe@celiklojistik.com.tr',
      phone: '0542 511 82 40',
      taxOrTcNo: '2490317864',
      city: 'Kayseri',
      role: 'kurumsal-musteri',
      status: 'aktif',
      notes: 'Banka havalesi ile 2.500 kontör siparişi verdi.',
      createdAtIso: daysAgoIso(9, 16, 0),
      lastActivityIso: daysAgoIso(1, 10, 30),
    },
    {
      id: 'usr-107',
      fullName: 'Mimar Büşra Aydın',
      companyName: 'Aydın Mimarlık Stüdyosu',
      email: 'busra@aydinmimarlik.com',
      phone: '0554 319 20 88',
      taxOrTcNo: '48120934618',
      city: 'Antalya',
      role: 'bireysel-musteri',
      status: 'pasif',
      notes: 'Belediye e-ruhsat için bilgi aldı.',
      createdAtIso: daysAgoIso(15, 13, 40),
      lastActivityIso: daysAgoIso(8, 17, 20),
    },
  ];
}

function buildInitialOrders(): AdminOrder[] {
  return [
    {
      id: 'ord-1001',
      refCode: 'TS-2026-8412',
      createdAtIso: daysAgoIso(0, 10, 15),
      customerName: 'Kaya Makina Sanayi Ltd. Şti. (Ahmet Kaya)',
      customerEmail: 'ahmet.kaya@kayamakina.com.tr',
      customerPhone: '0532 418 65 20',
      city: 'Konya',
      deliveryAddress: 'Büsan OSB 10665 Sk. No:14 Karatay / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'bekliyor',
      status: 'odeme-bekliyor',
      cargoCompany: 'Konya Ofis Teslim',
      trackingCode: '',
      adminNote: 'Havale dekontu bekleniyor, e-Fatura paneli hazırlandı.',
      items: [
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 15600,
          lineTotal: 15600,
          parameterSummary: '5.000 Kontör (2 Yıl) · e-Fatura, e-Arşiv, e-İrsaliye · ERP Entegrasyonu',
        },
      ],
      grandTotal: 15600,
      source: 'site',
    },
    {
      id: 'ord-1002',
      refCode: 'TS-2026-8411',
      createdAtIso: daysAgoIso(0, 13, 40),
      customerName: 'SMMM Mustafa Özdemir',
      customerEmail: 'mustafa@ozdemirsmmm.com',
      customerPhone: '0533 609 48 11',
      city: 'Konya',
      deliveryAddress: 'Nişantaş Mh. Hazım Uluşahin İş Merkezi B Blok Selçuklu / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Ofiste Ödeme (Konya)',
      paymentStatus: 'odendi',
      status: 'hazirlaniyor',
      cargoCompany: 'Konya Ofis Elden Teslim',
      trackingCode: '',
      adminNote: '2 adet 3 yıllık Arkİmza token hazırlanıyor, saat 16:00 ofisten alınacak.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 2,
          unitPrice: 2500,
          lineTotal: 5000,
          parameterSummary: '2 Adet · 3 Yıllık · Konya Ofisten Elden Teslim',
        },
      ],
      grandTotal: 5000,
      source: 'site',
    },
    {
      id: 'ord-1003',
      refCode: 'TS-2026-8409',
      createdAtIso: daysAgoIso(1, 11, 20),
      customerName: 'Av. Zeynep Demirtaş',
      customerEmail: 'zeynep@demirtashukuk.av.tr',
      customerPhone: '0544 712 33 09',
      city: 'Ankara',
      deliveryAddress: 'Çankaya Mh. Atatürk Bulvarı No:124 Çankaya / Ankara',
      billingTypeLabel: 'Bireysel',
      paymentMethodLabel: 'Kredi Kartı (Online Link)',
      paymentStatus: 'odendi',
      status: 'kargoda',
      cargoCompany: 'Yurtiçi Kargo',
      trackingCode: 'YK904821773TR',
      adminNote: 'UYAP kurulum randevusu teslim sonrası planlandı.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 1,
          unitPrice: 2500,
          lineTotal: 2500,
          parameterSummary: '1 Adet · 3 Yıllık · 81 İle Aynı Gün Kargo',
        },
      ],
      grandTotal: 2500,
      source: 'site',
    },
    {
      id: 'ord-1004',
      refCode: 'TS-2026-8405',
      createdAtIso: daysAgoIso(1, 15, 5),
      customerName: 'Çelik Lojistik Taşımacılık Ltd. Şti.',
      customerEmail: 'muhasebe@celiklojistik.com.tr',
      customerPhone: '0542 511 82 40',
      city: 'Kayseri',
      deliveryAddress: 'OSB 18. Cadde No:42 Melikgazi / Kayseri',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Dijital Aktivasyon',
      trackingCode: '',
      adminNote: '2.500 kontör tanımlandı, e-İrsaliye testi yapıldı.',
      items: [
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 9600,
          lineTotal: 9600,
          parameterSummary: '2.500 Kontör (2 Yıl) · e-Fatura, e-Arşiv, e-İrsaliye',
        },
      ],
      grandTotal: 9600,
      source: 'site',
    },
    {
      id: 'ord-1005',
      refCode: 'TS-2026-8398',
      createdAtIso: daysAgoIso(2, 14, 15),
      customerName: 'Arslan Tarım ve Gıda A.Ş.',
      customerEmail: 'finans@arslangida.com.tr',
      customerPhone: '0505 834 90 12',
      city: 'Karaman',
      deliveryAddress: 'Organize Sanayi Bölgesi 5. Cadde No:9 Merkez / Karaman',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'MNG Kargo',
      trackingCode: 'MNG558192044',
      adminNote: 'Mali Mühür + e-Müstahsil aktivasyonu tamamlandı.',
      items: [
        {
          productId: 'mali-muhur',
          productTitle: 'Mali Mühür Başvuru & Kurulum Desteği',
          category: 'Mali Mühür',
          quantity: 1,
          unitPrice: 2950,
          lineTotal: 2950,
          parameterSummary: '1 Adet · İlk Mali Mühür Başvurusu · Uzaktan PIN & Kurulum',
        },
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 10800,
          lineTotal: 10800,
          parameterSummary: '3.000 Kontör (2 Yıl) · e-Fatura, e-Müstahsil',
        },
      ],
      grandTotal: 13750,
      source: 'panel',
    },
    {
      id: 'ord-1006',
      refCode: 'TS-2026-8391',
      createdAtIso: daysAgoIso(3, 10, 30),
      customerName: 'Dr. Hakan Yıldız',
      customerEmail: 'hakan.yildiz@selcukluklinik.com',
      customerPhone: '0535 291 74 63',
      city: 'Konya',
      deliveryAddress: 'Feritpaşa Mh. Nalçacı Cd. No:88 Selçuklu / Konya',
      billingTypeLabel: 'Bireysel',
      paymentMethodLabel: 'Kredi Kartı (Online Link)',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Konya Ofis Elden Teslim',
      trackingCode: '',
      adminNote: 'MEDULA ve e-Reçete uzaktan kurulum tamamlandı.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 1,
          unitPrice: 2500,
          lineTotal: 2500,
          parameterSummary: '1 Adet · 3 Yıllık · Konya Ofisten Elden Teslim',
        },
      ],
      grandTotal: 2500,
      source: 'site',
    },
    {
      id: 'ord-1007',
      refCode: 'TS-2026-8384',
      createdAtIso: daysAgoIso(4, 16, 10),
      customerName: 'Mevlana Otomotiv Yedek Parça Ltd. Şti.',
      customerEmail: 'bilgi@mevlanaoto.com.tr',
      customerPhone: '0532 889 14 70',
      city: 'Konya',
      deliveryAddress: 'Horozluhan Mh. Yeni Motorlu Sanayi Selçuklu / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Kredi Kartı (Online Link)',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Dijital Aktivasyon',
      trackingCode: '',
      adminNote: '1.000 kontör + KEP aktivasyonu yapıldı.',
      items: [
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 4800,
          lineTotal: 4800,
          parameterSummary: '1.000 Kontör (2 Yıl) · e-Fatura, e-Arşiv',
        },
        {
          productId: 'kep',
          productTitle: 'KEP (Kayıtlı Elektronik Posta)',
          category: 'KEP',
          quantity: 1,
          unitPrice: 1450,
          lineTotal: 1450,
          parameterSummary: 'Kurumsal KEP · 1 Yıl · 20 İleti Paketi',
        },
      ],
      grandTotal: 6250,
      source: 'panel',
    },
    {
      id: 'ord-1008',
      refCode: 'TS-2026-8376',
      createdAtIso: daysAgoIso(5, 11, 50),
      customerName: 'Anadolu Yapı Denetim Ltd. Şti.',
      customerEmail: 'info@anadoluyapidenetim.com',
      customerPhone: '0536 741 99 22',
      city: 'Eskişehir',
      deliveryAddress: 'Hoşnudiye Mh. İsmet İnönü Cd. Tepebaşı / Eskişehir',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Aras Kargo',
      trackingCode: 'AR771029384',
      adminNote: '3 mühendis için toplu 3 yıllık e-İmza paketi.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 3,
          unitPrice: 2500,
          lineTotal: 7500,
          parameterSummary: '3 Adet · 3 Yıllık · 81 İle Aynı Gün Kargo',
        },
      ],
      grandTotal: 7500,
      source: 'site',
    },
    {
      id: 'ord-1009',
      refCode: 'TS-2026-8369',
      createdAtIso: daysAgoIso(6, 13, 25),
      customerName: 'Mimar Büşra Aydın',
      customerEmail: 'busra@aydinmimarlik.com',
      customerPhone: '0554 319 20 88',
      city: 'Antalya',
      deliveryAddress: 'Şirinyalı Mh. Lara Cd. Muratpaşa / Antalya',
      billingTypeLabel: 'Bireysel',
      paymentMethodLabel: 'Kredi Kartı (Online Link)',
      paymentStatus: 'iade',
      status: 'iptal',
      cargoCompany: '',
      trackingCode: '',
      adminNote: 'Müşteri mevcut sertifikasının süresini fark ederek iptal talep etti.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 1,
          unitPrice: 2500,
          lineTotal: 2500,
          parameterSummary: '1 Adet · 3 Yıllık · Kargo',
        },
      ],
      grandTotal: 2500,
      source: 'site',
    },
    {
      id: 'ord-1010',
      refCode: 'TS-2026-8355',
      createdAtIso: daysAgoIso(8, 10, 15),
      customerName: 'Selçuk Metal Döküm A.Ş.',
      customerEmail: 'muhasebe@selcukmetal.com.tr',
      customerPhone: '0532 214 55 89',
      city: 'Konya',
      deliveryAddress: 'Konya OSB 2. Kısım Selçuklu / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Konya Ofis Teslim',
      trackingCode: '',
      adminNote: 'Mali Mühür + 2.000 kontör paketi.',
      items: [
        {
          productId: 'mali-muhur',
          productTitle: 'Mali Mühür Başvuru & Kurulum Desteği',
          category: 'Mali Mühür',
          quantity: 1,
          unitPrice: 2950,
          lineTotal: 2950,
          parameterSummary: '1 Adet · Süre Yenileme · Uzaktan Kurulum',
        },
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 8400,
          lineTotal: 8400,
          parameterSummary: '2.000 Kontör (2 Yıl)',
        },
      ],
      grandTotal: 11350,
      source: 'panel',
    },
    {
      id: 'ord-1011',
      refCode: 'TS-2026-8342',
      createdAtIso: daysAgoIso(11, 14, 45),
      customerName: 'Bozkır Tarım Kooperatifi',
      customerEmail: 'info@bozkirtarimkoop.org.tr',
      customerPhone: '0541 620 33 18',
      city: 'Konya',
      deliveryAddress: 'Demirasaf Mh. Bozkır / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Dijital Aktivasyon',
      trackingCode: '',
      adminNote: 'e-Müstahsil geçişi ve eğitim tamamlandı.',
      items: [
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 6900,
          lineTotal: 6900,
          parameterSummary: '1.500 Kontör (2 Yıl) · e-Müstahsil',
        },
      ],
      grandTotal: 6900,
      source: 'site',
    },
    {
      id: 'ord-1012',
      refCode: 'TS-2026-8321',
      createdAtIso: daysAgoIso(15, 11, 10),
      customerName: 'Av. Kemal Şahin',
      customerEmail: 'kemal@sahinhukuk.av.tr',
      customerPhone: '0533 980 41 12',
      city: 'İstanbul',
      deliveryAddress: 'Cevizli Mh. Kartal / İstanbul',
      billingTypeLabel: 'Bireysel',
      paymentMethodLabel: 'Kredi Kartı (Online Link)',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Yurtiçi Kargo',
      trackingCode: 'YK882011495TR',
      adminNote: '2 adet e-İmza + KEP hesabı.',
      items: [
        {
          productId: 'e-imza',
          productTitle: 'e-İmza (Elektronik İmza)',
          category: 'e-İmza',
          quantity: 2,
          unitPrice: 2500,
          lineTotal: 5000,
          parameterSummary: '2 Adet · 3 Yıllık · Kargo',
        },
        {
          productId: 'kep',
          productTitle: 'KEP (Kayıtlı Elektronik Posta)',
          category: 'KEP',
          quantity: 1,
          unitPrice: 1450,
          lineTotal: 1450,
          parameterSummary: 'Bireysel KEP · 1 Yıl',
        },
      ],
      grandTotal: 6450,
      source: 'site',
    },
    {
      id: 'ord-1013',
      refCode: 'TS-2026-8298',
      createdAtIso: daysAgoIso(21, 15, 30),
      customerName: 'Ereğli Süt ve Gıda Ürünleri Ltd. Şti.',
      customerEmail: 'muhasebe@ereglisut.com.tr',
      customerPhone: '0532 507 19 84',
      city: 'Konya',
      deliveryAddress: 'OSB 1. Cadde Ereğli / Konya',
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: 'Banka Havalesi / EFT',
      paymentStatus: 'odendi',
      status: 'teslim-edildi',
      cargoCompany: 'Konya Ofis Teslim',
      trackingCode: '',
      adminNote: '5.000 kontör + Mali Mühür.',
      items: [
        {
          productId: 'e-fatura',
          productTitle: 'e-Fatura, e-Arşiv & e-İrsaliye',
          category: 'e-Fatura & e-Belge',
          quantity: 1,
          unitPrice: 15600,
          lineTotal: 15600,
          parameterSummary: '5.000 Kontör (2 Yıl)',
        },
        {
          productId: 'mali-muhur',
          productTitle: 'Mali Mühür Başvuru & Kurulum Desteği',
          category: 'Mali Mühür',
          quantity: 1,
          unitPrice: 2950,
          lineTotal: 2950,
          parameterSummary: '1 Adet · İlk Başvuru',
        },
      ],
      grandTotal: 18550,
      source: 'panel',
    },
  ];
}

function buildInitialMessages(): CustomerMessageLog[] {
  return [
    {
      id: 'msg-1',
      channel: 'whatsapp',
      recipientName: 'Ahmet Kaya',
      recipientContact: '0532 418 65 20',
      orderRef: 'TS-2026-8412',
      body: `Sayın Ahmet Kaya, TS-2026-8412 numaralı 5.000 Kontör e-Fatura siparişiniz için havale bilgileri: Alıcı ${BANK_TRANSFER_INFO.accountHolder} · IBAN: ${BANK_TRANSFER_INFO.ibanFormatted}. Dekont sonrası aktivasyonu aynı gün tamamlayacağız.`,
      sentAtIso: daysAgoIso(0, 10, 28),
      status: 'gonderildi',
    },
    {
      id: 'msg-2',
      channel: 'email',
      recipientName: 'Av. Zeynep Demirtaş',
      recipientContact: 'zeynep@demirtashukuk.av.tr',
      orderRef: 'TS-2026-8409',
      subject: 'TALLSOFT Siparişiniz Kargoya Verildi (TS-2026-8409)',
      body: 'Sayın Av. Zeynep Demirtaş, 3 Yıllık Arkİmza paketiniz Yurtiçi Kargo (Takip: YK904821773TR) ile adresinize sevk edilmiştir. Teslim aldığınızda 0538 929 12 37 üzerinden ücretsiz UYAP kurulumu gerçekleştirebiliriz.',
      sentAtIso: daysAgoIso(1, 14, 15),
      status: 'gonderildi',
    },
    {
      id: 'msg-3',
      channel: 'sms',
      recipientName: 'SMMM Mustafa Özdemir',
      recipientContact: '0533 609 48 11',
      orderRef: 'TS-2026-8411',
      body: 'TALLSOFT: TS-2026-8411 numaralı 2 adet 3 yıllık e-İmza paketiniz Hazım Uluşahin İş Merkezi ofisimizde elden teslime hazırdır.',
      sentAtIso: daysAgoIso(0, 14, 10),
      status: 'gonderildi',
    },
  ];
}

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function mapSubmittedOrderToAdminOrder(record: SubmittedOrderRecord): AdminOrder {
  const isHavale = record.paymentMethodLabel.toLowerCase().includes('havale');
  const isOfis = record.paymentMethodLabel.toLowerCase().includes('ofis');
  const resolvedPaymentStatus: AdminPaymentStatus =
    record.paymentStatus ?? (isHavale ? 'bekliyor' : isOfis ? 'ofiste' : 'bekliyor');
  const noteParts = ['Web sitesi sepetinden oluşturuldu.'];
  if (record.paycellReference) {
    noteParts.push(`Paycell Ref: ${record.paycellReference}`);
  }
  if (record.maskedCard) {
    noteParts.push(`Kart: ${record.maskedCard}`);
  }
  return {
    id: `site-${record.refCode}`,
    refCode: record.refCode,
    createdAtIso: new Date().toISOString(),
    customerName: record.customerName,
    customerEmail: '',
    customerPhone: record.phone,
    city: record.city || 'Konya',
    deliveryAddress: record.deliveryAddress || '',
    billingTypeLabel: record.billingTypeLabel || 'Kurumsal',
    paymentMethodLabel: record.paymentMethodLabel,
    paymentStatus: resolvedPaymentStatus,
    status: resolvedPaymentStatus === 'odendi' ? 'hazirlaniyor' : 'odeme-bekliyor',
    cargoCompany: '',
    trackingCode: '',
    adminNote: noteParts.join(' · '),
    items: record.items.map((item) => ({
      productId: item.productId,
      productTitle: item.productTitle,
      category: inferCategoryFromProductId(item.productId),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      parameterSummary: item.parameterSummary,
    })),
    grandTotal: record.grandTotal,
    source: 'site',
  };
}

interface AdminStoreContextValue {
  products: AdminProduct[];
  customActiveProducts: AdminProduct[];
  orders: AdminOrder[];
  users: AdminUser[];
  messages: CustomerMessageLog[];
  addProduct: (input: Omit<AdminProduct, 'id' | 'createdAt' | 'updatedAt' | 'isCore'>) => AdminProduct;
  updateProduct: (id: string, patch: Partial<AdminProduct>) => void;
  deleteProduct: (id: string) => void;
  addOrder: (input: Omit<AdminOrder, 'id' | 'refCode' | 'createdAtIso' | 'source'>) => AdminOrder;
  updateOrder: (id: string, patch: Partial<AdminOrder>) => void;
  deleteOrder: (id: string) => void;
  addUser: (input: Omit<AdminUser, 'id' | 'createdAtIso' | 'lastActivityIso'>) => AdminUser;
  updateUser: (id: string, patch: Partial<AdminUser>) => void;
  deleteUser: (id: string) => void;
  sendCustomerMessage: (
    input: Omit<CustomerMessageLog, 'id' | 'sentAtIso' | 'status'>,
  ) => CustomerMessageLog;
  getDailyReports: (daysCount: number) => DailyReportRow[];
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const { prices, setProductPrice, submittedOrders } = useCart();

  const [products, setProducts] = useState<AdminProduct[]>(() => {
    const stored = loadJson<AdminProduct[] | null>(PRODUCTS_STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return buildDefaultProducts(prices);
  });

  const [orders, setOrders] = useState<AdminOrder[]>(() => {
    const stored = loadJson<AdminOrder[] | null>(ORDERS_STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return buildInitialOrders();
  });

  const [users, setUsers] = useState<AdminUser[]>(() => {
    const stored = loadJson<AdminUser[] | null>(USERS_STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return buildInitialUsers();
  });

  const [messages, setMessages] = useState<CustomerMessageLog[]>(() => {
    const stored = loadJson<CustomerMessageLog[] | null>(MESSAGES_STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return buildInitialMessages();
  });

  // Sync new storefront CartPage orders into AdminStore orders & customer directory automatically
  useEffect(() => {
    if (!submittedOrders || submittedOrders.length === 0) return;

    setOrders((prev) => {
      const existingRefs = new Set(prev.map((o) => o.refCode));
      const newcomers = submittedOrders
        .filter((rec) => !existingRefs.has(rec.refCode))
        .map(mapSubmittedOrderToAdminOrder);
      if (newcomers.length === 0) return prev;
      return [...newcomers, ...prev];
    });

    setUsers((prev) => {
      const existingPhones = new Set(prev.map((u) => u.phone.replace(/\D/g, '')));
      const additions: AdminUser[] = [];
      for (const rec of submittedOrders) {
        const cleanPhone = rec.phone.replace(/\D/g, '');
        if (!cleanPhone || existingPhones.has(cleanPhone)) continue;
        existingPhones.add(cleanPhone);
        const nowIso = new Date().toISOString();
        additions.push({
          id: `usr-site-${rec.refCode}`,
          fullName: rec.customerName,
          companyName: rec.billingTypeLabel === 'Kurumsal' ? rec.customerName : '',
          email: '',
          phone: rec.phone,
          taxOrTcNo: '',
          city: rec.city || 'Konya',
          role: rec.billingTypeLabel === 'Kurumsal' ? 'kurumsal-musteri' : 'bireysel-musteri',
          status: 'aktif',
          notes: `Web sitesinden ${rec.refCode} numaralı siparişle otomatik eklendi.`,
          createdAtIso: nowIso,
          lastActivityIso: nowIso,
        });
      }
      if (additions.length === 0) return prev;
      return [...additions, ...prev];
    });
  }, [submittedOrders]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  const addProduct = useCallback(
    (input: Omit<AdminProduct, 'id' | 'createdAt' | 'updatedAt' | 'isCore'>): AdminProduct => {
      const nowIso = new Date().toISOString();
      const slugBase = input.title
        .toLocaleLowerCase('tr-TR')
        .replace(/[^a-z0-9ğüşıöç]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 28);
      const created: AdminProduct = {
        ...input,
        id: `urun-${slugBase || 'yeni'}-${Date.now().toString(36).slice(-4)}`,
        isCore: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setProducts((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<AdminProduct>) => {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
        ),
      );
      if (typeof patch.price === 'number' && Number.isFinite(patch.price)) {
        if (id === 'e-imza' || id === 'mali-muhur' || id === 'kep') {
          setProductPrice(id, patch.price);
        } else if (id === 'e-fatura') {
          setProductPrice('e-fatura', patch.price);
          setProductPrice('e-fatura:100', patch.price);
        }
      }
    },
    [setProductPrice],
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id || item.isCore));
  }, []);

  const addOrder = useCallback(
    (input: Omit<AdminOrder, 'id' | 'refCode' | 'createdAtIso' | 'source'>): AdminOrder => {
      const nowIso = new Date().toISOString();
      const refNum = Math.floor(8500 + Math.random() * 1499);
      const created: AdminOrder = {
        ...input,
        id: `ord-${Date.now().toString(36)}`,
        refCode: `TS-2026-${refNum}`,
        createdAtIso: nowIso,
        source: 'panel',
      };
      setOrders((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const updateOrder = useCallback((id: string, patch: Partial<AdminOrder>) => {
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, ...patch } : order)));
  }, []);

  const deleteOrder = useCallback((id: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== id));
  }, []);

  const addUser = useCallback(
    (input: Omit<AdminUser, 'id' | 'createdAtIso' | 'lastActivityIso'>): AdminUser => {
      const nowIso = new Date().toISOString();
      const created: AdminUser = {
        ...input,
        id: `usr-${Date.now().toString(36)}`,
        createdAtIso: nowIso,
        lastActivityIso: nowIso,
      };
      setUsers((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const updateUser = useCallback((id: string, patch: Partial<AdminUser>) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, ...patch, lastActivityIso: new Date().toISOString() } : u,
      ),
    );
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const sendCustomerMessage = useCallback(
    (input: Omit<CustomerMessageLog, 'id' | 'sentAtIso' | 'status'>): CustomerMessageLog => {
      const created: CustomerMessageLog = {
        ...input,
        id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        sentAtIso: new Date().toISOString(),
        status: 'gonderildi',
      };
      setMessages((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const getDailyReports = useCallback(
    (daysCount: number): DailyReportRow[] => {
      const safeDays = Math.max(1, Math.min(daysCount, 60));
      const rowsByKey = new Map<
        string,
        {
          date: Date;
          orderCount: number;
          completedCount: number;
          pendingCount: number;
          cancelledCount: number;
          grossRevenue: number;
          collectedRevenue: number;
          productRevenueMap: Map<string, number>;
        }
      >();

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = safeDays - 1; i >= 0; i -= 1) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = formatShortDateKey(d);
        rowsByKey.set(key, {
          date: d,
          orderCount: 0,
          completedCount: 0,
          pendingCount: 0,
          cancelledCount: 0,
          grossRevenue: 0,
          collectedRevenue: 0,
          productRevenueMap: new Map(),
        });
      }

      for (const order of orders) {
        const d = new Date(order.createdAtIso);
        if (Number.isNaN(d.getTime())) continue;
        const key = formatShortDateKey(d);
        const bucket = rowsByKey.get(key);
        if (!bucket) continue;

        bucket.orderCount += 1;
        if (order.status === 'iptal') {
          bucket.cancelledCount += 1;
        } else {
          bucket.grossRevenue += order.grandTotal;
          if (order.paymentStatus === 'odendi') {
            bucket.collectedRevenue += order.grandTotal;
          }
          if (order.status === 'teslim-edildi') {
            bucket.completedCount += 1;
          } else {
            bucket.pendingCount += 1;
          }
          for (const item of order.items) {
            const currentVal = bucket.productRevenueMap.get(item.productTitle) ?? 0;
            bucket.productRevenueMap.set(item.productTitle, currentVal + item.lineTotal);
          }
        }
      }

      const monthShortTR = [
        'Oca',
        'Şub',
        'Mar',
        'Nis',
        'May',
        'Haz',
        'Tem',
        'Ağu',
        'Eyl',
        'Eki',
        'Kas',
        'Ara',
      ];

      return Array.from(rowsByKey.entries()).map(([dateKey, b]) => {
        let topProduct = '—';
        let topVal = 0;
        b.productRevenueMap.forEach((val, title) => {
          if (val > topVal) {
            topVal = val;
            topProduct = title;
          }
        });

        const validOrders = b.orderCount - b.cancelledCount;
        const dd = String(b.date.getDate()).padStart(2, '0');
        const mm = String(b.date.getMonth() + 1).padStart(2, '0');
        const yyyy = b.date.getFullYear();

        return {
          dateKey,
          dateLabel: `${b.date.getDate()} ${monthShortTR[b.date.getMonth()]}`,
          fullDateLabel: `${dd}.${mm}.${yyyy}`,
          orderCount: b.orderCount,
          completedCount: b.completedCount,
          pendingCount: b.pendingCount,
          cancelledCount: b.cancelledCount,
          grossRevenue: b.grossRevenue,
          collectedRevenue: b.collectedRevenue,
          avgBasket: validOrders > 0 ? Math.round(b.grossRevenue / validOrders) : 0,
          topProduct,
        };
      });
    },
    [orders],
  );

  const customActiveProducts = useMemo(
    () => products.filter((p) => !p.isCore && p.status === 'aktif'),
    [products],
  );

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      products,
      customActiveProducts,
      orders,
      users,
      messages,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      updateOrder,
      deleteOrder,
      addUser,
      updateUser,
      deleteUser,
      sendCustomerMessage,
      getDailyReports,
    }),
    [
      addOrder,
      addProduct,
      addUser,
      customActiveProducts,
      deleteOrder,
      deleteProduct,
      deleteUser,
      getDailyReports,
      messages,
      orders,
      products,
      sendCustomerMessage,
      updateOrder,
      updateProduct,
      updateUser,
      users,
    ],
  );

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used within an AdminStoreProvider');
  }
  return ctx;
}
