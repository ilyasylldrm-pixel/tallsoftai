import { Injectable, signal } from '@angular/core';
import type {
  CompanyInfo,
  EfaturaKontorTier,
  ProductMenuLink,
  ServiceItem,
} from '../models/catalog.model';
import type { PolicyDocument, PolicySlug } from '../models/policy.model';

@Injectable({ providedIn: 'root' })
export class Catalog {
  readonly company = signal<CompanyInfo>({
    brandName: 'TALLSOFT',
    domain: 'www.tallsoft.com.tr',
    foundedYear: '2017',
    phoneDisplay: '0538 929 12 37',
    phoneHref: 'tel:+905389291237',
    email: 'destek@tallsoft.com.tr',
    addressLine1: 'Nişantaş Mh. Dr. M. Hulusi Baybal Cd.',
    addressLine2: 'Hazım Uluşahin İş Merkezi A Blok No: 3E',
    districtCity: 'Selçuklu / Konya',
    workingHours: 'Pazartesi – Cumartesi · 09:00 – 18:30',
    etbisUrl: 'https://etbis.ticaret.gov.tr/tr/SiteSorgulamaSonuc?siteId=a7c36070-fb7f-4c61-a3da-314c886405a2',
    bankAccountHolder: 'ABDURRAHMAN ŞİMŞEK',
    bankIbanRaw: 'TR210020500009089791700001',
    bankIbanFormatted: 'TR21 0020 5000 0908 9791 7000 01',
  }).asReadonly();

  readonly productLinks = signal<ProductMenuLink[]>([
    { id: 'e-imza', label: 'E İMZA', subtitle: 'BTK Onaylı · 1, 2, 3 Yıl' },
    { id: 'e-fatura', label: 'E FATURA', subtitle: 'e-Arşiv, e-İrsaliye & Portal' },
    { id: 'mali-muhur', label: 'MALİ MÜHÜR', subtitle: 'Tüzel Kişi Kurulum Desteği' },
    { id: 'kep', label: 'KEP', subtitle: 'Kayıtlı Elektronik Posta' },
  ]).asReadonly();

  readonly efaturaKontorTiers = signal<EfaturaKontorTier[]>([
    { id: '100', label: '100 Kontör', price: 900 },
    { id: '250', label: '250 Kontör', price: 1800 },
    { id: '500', label: '500 Kontör', price: 3000 },
    { id: '1000', label: '1.000 Kontör', price: 4800 },
    { id: '2500', label: '2.500 Kontör', price: 9600 },
    { id: '5000', label: '5.000 Kontör', price: 15600 },
    { id: '10000', label: '10.000 Kontör', price: 27600 },
    { id: '25000', label: '25.000 Kontör', price: 57600 },
    { id: '50000', label: '50.000 Kontör', price: 90000 },
  ]).asReadonly();

  readonly services = signal<ServiceItem[]>([
    {
      id: 'e-imza',
      number: '01.',
      kicker: 'BTK Onaylı ESHS · Arkİmza Yetkili Satıcısı',
      title: 'Nitelikli Elektronik İmza (e-İmza)',
      summary:
        '5070 sayılı Elektronik İmza Kanunu kapsamında ıslak imza ile eşdeğer hukuki geçerliliğe sahip e-İmza sertifikalarını USB okuyucu ve ücretsiz kurulumla teslim ediyoruz.',
      detailDescription:
        'UYAP, MERSİS, EKAP, e-Devlet ve GİB sistemleriyle tam uyumlu nitelikli elektronik sertifika sağlıyoruz. Konya ofisimizden elden teslim veya 81 ile aynı gün kargo.',
      highlights: [
        '3 yıllık BTK onaylı Arkİmza sertifikası',
        'Yüksek güvenlikli USB akıllı kart okuyucu dahil',
        'Windows ve macOS için ücretsiz uzaktan kurulum',
        'UYAP, MERSİS, EKAP ve e-Devlet uyumu',
      ],
      requirements: [
        'T.C. Kimlik Kartı',
        'e-Devlet şifresi',
        'Aktif GSM ve e-posta adresi',
      ],
      deliveryNote: 'Konya Selçuklu ofisten 15 dk elden teslim veya 81 ile aynı gün kargo.',
      slaLabel: '15 Dk Aktivasyon · 5070 Sayılı Kanun',
      image: '/assets/aistudio/ArkImza_5-2_af94994b.png',
      imageAlt: 'ARKSIGNER USB e-İmza cihazı',
      basePrice: 2500,
    },
    {
      id: 'e-fatura',
      number: '02.',
      kicker: 'GİB Uyumlu · Ön Muhasebe ve Kontör',
      title: 'e-Fatura, e-Arşiv ve e-İrsaliye Çözümleri',
      summary:
        'Gelir İdaresi Başkanlığı mevzuatına tam uyumlu bulut ön muhasebe, e-Fatura, e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil altyapısı.',
      detailDescription:
        '100 kontörden 50.000 kontöre kadar 2 yıl geçerli esnek paketlerle tüm e-belge süreçlerinizi tek panelden yönetin ve 10 yıl güvenle arşivleyin.',
      highlights: [
        '2 yıl kontör kullanım süresi',
        'e-Fatura / e-Arşiv / e-İrsaliye ortak kontör kullanımı',
        'Web ve mobil erişimli kolay fatura kesimi',
        '10 yıl GİB uyumlu dijital arşiv',
      ],
      requirements: [
        'Şahıs firmaları için aktif e-İmza',
        'Tüzel kişiler için Mali Mühür',
        'Vergi levhası bilgileri',
      ],
      deliveryNote: 'Aynı gün dijital aktivasyon ve şablon kurulum desteği.',
      slaLabel: '2 Yıl Kontör · 10 Yıl Arşiv',
      image: '/assets/aistudio/e-FATURA_e-AR__V_FATURA_e-_RSAL_YE_e-SMM_e-M_STAHS_L__6__8d15b262.png',
      imageAlt: 'e-Fatura e-Arşiv e-İrsaliye platformu',
      basePrice: 900,
    },
    {
      id: 'mali-muhur',
      number: '03.',
      kicker: 'TÜBİTAK Kamu SM · Tüzel Kişi Sertifikası',
      title: 'Mali Mühür Başvuru ve Kurulum Desteği',
      summary:
        'Şirketler ve tüzel kişiler için Mali Mühür başvuru takibi, PIN oluşturma ve sürücü kurulumunda uçtan uca mühendis desteği.',
      detailDescription:
        'e-Fatura ve e-Defter süreçlerinde yasal zorunluluk olan Mali Mühür cihazınızın başvurusundan aktivasyonuna kadar tüm aşamalarda yanınızdayız.',
      highlights: [
        'Kamu SM başvuru süreci takibi',
        'PIN ve sertifika sürücü kurulumu',
        'Windows / macOS uyumluluk testi',
        'e-Fatura entegrasyon hazırlığı',
      ],
      requirements: [
        'Şirket vergi kimlik numarası',
        'Yetkili kişi kimlik ve iletişim bilgileri',
      ],
      deliveryNote: 'Teslimat sonrası uzaktan canlı bağlantı ile ücretsiz kurulum.',
      slaLabel: 'Uzaktan Kurulum · 3 Yıl Geçerlilik',
      image: '/assets/mali-muhur-labeled.png',
      imageAlt: 'Mali Mühür USB cihazı',
      basePrice: 2950,
    },
    {
      id: 'kep',
      number: '04.',
      kicker: 'BTK Yetkili Altyapı · Resmi İletişim',
      title: 'Kayıtlı Elektronik Posta (KEP)',
      summary:
        'Kamu kurumları ve ticari iş ortaklarıyla yasal delil niteliğinde resmi yazışma ve tebligat süreçleriniz için KEP hesabı.',
      detailDescription:
        'Gönderim ve teslimat zamanı yasal olarak kayıt altına alınan KEP adresi başvurusu, kurumsal yetkilendirme ve panel kullanımı eğitimi.',
      highlights: [
        'Yasal delil niteliğinde resmi gönderim',
        'Kurumsal ve bireysel KEP paketleri',
        '1, 2 ve 3 yıllık abonelik seçenekleri',
        'Hızlı aktivasyon ve eğitim desteği',
      ],
      requirements: [
        'Aktif e-İmza (başvuru imzası için)',
        'MERSİS / imza sirküleri (kurumsal)',
      ],
      deliveryNote: 'Aynı gün başvuru ve kurulum yönlendirmesi.',
      slaLabel: 'BTK Yetkili · Resmi Tebligat',
      image: '/assets/aistudio/e-FATURA_e-AR__V_FATURA_e-_RSAL_YE_e-SMM_e-M_STAHS_L__7__a826a5be.png',
      imageAlt: 'KEP Kayıtlı Elektronik Posta',
      basePrice: 1450,
    },
  ]).asReadonly();

  readonly policies = signal<PolicyDocument[]>([
    {
      slug: 'kvkk',
      navLabel: 'KVKK',
      title: 'KVKK Aydınlatma Metni',
      subtitle: '6698 Sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilendirme',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Veri Sorumlusu',
          paragraphs: [
            'TALLSOFT (www.tallsoft.com.tr), 6698 sayılı Kanun kapsamında veri sorumlusu sıfatıyla kişisel verilerinizi hukuka uygun biçimde işler ve korur.',
          ],
        },
        {
          heading: '2. İşleme Amaçları',
          paragraphs: [
            'Kimlik, iletişim ve fatura bilgileri; e-İmza, Mali Mühür, KEP ve e-Fatura aktivasyonu, yasal faturalandırma, kargo teslimatı ve teknik destek süreçlerinin yürütülmesi amacıyla işlenir.',
          ],
        },
      ],
    },
    {
      slug: 'gizlilik-sozlesmesi',
      navLabel: 'Gizlilik Sözleşmesi',
      title: 'Gizlilik Sözleşmesi',
      subtitle: 'Kullanıcı bilgileri ve işlem güvenliği taahhüdümüz',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Bilgi Güvenliği',
          paragraphs: [
            'Tüm online işlemler TLS şifrelemesi altında yürütülür; ödeme kartı bilgileri TALLSOFT sunucularında saklanmaz.',
          ],
        },
      ],
    },
    {
      slug: 'geri-iade-politikasi',
      navLabel: 'Geri İade Politikası',
      title: 'Geri İade Politikası',
      subtitle: 'İptal, cayma hakkı ve iade koşulları',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. İade Koşulları',
          paragraphs: [
            'Aktivasyonu yapılmamış ürün ve donanımlar 14 gün içinde iade edilebilir; kişiye özel üretilip aktive edilmiş nitelikli sertifikalarda mevzuat gereği istisna uygulanır.',
          ],
        },
      ],
    },
    {
      slug: 'kargo-ve-teslimat',
      navLabel: 'Kargo ve Teslimat',
      title: 'Kargo ve Teslimat',
      subtitle: 'Türkiye geneli 81 il ve 973 ilçeye sigortalı gönderim',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Gönderim Süresi',
          paragraphs: [
            'Hafta içi onaylanan siparişler aynı gün kargoya verilir; Konya Selçuklu ofisimizden 15 dakikada elden teslim seçeneği sunulur.',
          ],
        },
      ],
    },
    {
      slug: 'entegre-yonetim-sistemi',
      navLabel: 'Entegre Yönetim Sistemi',
      title: 'Entegre Yönetim Sistemi Politikası',
      subtitle: 'Kalite, bilgi güvenliği ve sürekli iyileştirme yaklaşımımız',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Evrensel Yönetim Standartları',
          paragraphs: [
            'ISO 9001 (Kalite), ISO/IEC 27001 (Bilgi Güvenliği) ve ISO 10002 (Müşteri Memnuniyeti) prensipleri doğrultusunda şeffaf, ölçülebilir ve denetlenebilir süreçler işletilir.',
          ],
        },
      ],
    },
    {
      slug: 'veri-imha-politikasi',
      navLabel: 'Veri İmha Politikası',
      title: 'Kişisel Veri Saklama ve İmha Politikası',
      subtitle: 'Silme, yok etme ve anonim hale getirme standartları',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Saklama Süreleri ve İmha',
          paragraphs: [
            'Yasal saklama süresi sona eren ve işleme amacı kalmayan veriler periyodik imha takvimine uygun biçimde güvenli yöntemlerle silinir veya anonimleştirilir.',
          ],
        },
      ],
    },
    {
      slug: 'cerez-politikasi',
      navLabel: 'Çerez Politikası',
      title: 'Çerez (Cookie) Politikası',
      subtitle: 'Zorunlu, tercih ve performans çerezlerinin şeffaf yönetimi',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Çerez Türleri',
          paragraphs: [
            'Sitede sepet ve oturum güvenliği için zorunlu çerezler kullanılır; kullanıcılar tarayıcı ayarlarından çerez tercihlerini diledikleri zaman güncelleyebilir.',
          ],
        },
      ],
    },
    {
      slug: 'toplumsal-firsat-esitligi',
      navLabel: 'Toplumsal Fırsat Eşitliği',
      title: 'Toplumsal Fırsat Eşitliği Politikası',
      subtitle: 'Kapsayıcılık, ayrımcılık karşıtlığı ve etik çalışma kültürü',
      updatedAt: '30 Aralık 2026',
      sections: [
        {
          heading: '1. Eşitlik Taahhüdümüz',
          paragraphs: [
            'TALLSOFT; işe alım, kariyer gelişimi, eğitim ve müşteri hizmetlerinde cinsiyet, yaş, engellilik, inanç veya köken temelli her türlü ayrımcılığa karşı evrensel fırsat eşitliğini savunur.',
          ],
        },
      ],
    },
  ]).asReadonly();

  getServiceById(id: string): ServiceItem | undefined {
    return this.services().find((s) => s.id === id);
  }

  getPolicyBySlug(slug: string): PolicyDocument | undefined {
    return this.policies().find((p) => p.slug === (slug as PolicySlug));
  }
}
