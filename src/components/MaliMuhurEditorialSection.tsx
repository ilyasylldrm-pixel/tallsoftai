import { useState } from 'react';
import { TALLSOFT_ASSETS } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface MaliMuhurEditorialSectionProps {
  onAddToCart: () => void;
  onOpenAbout: () => void;
  onSelectEimza: () => void;
  onSelectEfatura: () => void;
}

const PACKAGE_INCLUSIONS_TABLE = [
  { item: 'Tüzel kişi VKN ve ticaret sicil ön kontrolü', status: 'Dahil', included: true },
  { item: 'Kamu SM başvuru kaydı ve ödeme adımı takibi', status: 'Dahil', included: true },
  { item: 'Cihaz teslimi sonrası uzaktan PIN oluşturma', status: 'Dahil, ücretsiz', included: true },
  { item: 'Akis / Java sürücü ve tarayıcı yapılandırması', status: 'Dahil, ücretsiz', included: true },
  { item: 'GİB portalı, e-Fatura ve e-Defter başlangıç ayarları', status: 'Dahil, ücretsiz', included: true },
  { item: 'Mali müşavirinizle koordineli geçiş planlaması', status: 'Dahil, ücretsiz', included: true },
] as const;

const WHY_TALLSOFT_MALI_MUHUR = [
  {
    title: 'Hatasız Kamu SM başvurusu.',
    text: 'VKN, unvan ve yetkili bilgilerindeki küçük hatalar başvurunun gecikmesine yol açar. Tüm bilgileri başvuru öncesinde eksiksiz kontrol ediyoruz.',
  },
  {
    title: 'Kurulumu uzaktan biz yapıyoruz.',
    text: 'Cihaz kargoyla ulaştığında PIN oluşturma, Akis sürücüsü, Java ayarları ve GİB portalı tanımlamalarını uzaktan bağlantıyla tamamlıyoruz.',
  },
  {
    title: 'Mali müşavir koordinasyonu.',
    text: 'e-Fatura, e-Arşiv ve e-Defter aktivasyon adımlarını dilerseniz doğrudan mali müşavirinizle görüşerek sıfır aksaklıkla sonuçlandırıyoruz.',
  },
  {
    title: 'Tek muhataplı teknik destek.',
    text: 'Bilgisayar değişikliği, sürücü güncellemesi veya PIN bloke sorunlarında çağrı merkezi beklemeden doğrudan uzman ekibimize ulaşabilirsiniz.',
  },
] as const;

const MALI_MUHUR_FEATURES = [
  {
    label: 'Hukuki geçerlilik',
    value: 'E-Fatura, e-Arşiv, e-Defter ve e-İrsaliye belgelerinin bütünlüğünü ve kuruma aidiyetini kanıtlar',
  },
  {
    label: 'Kurumsallık',
    value: 'Gerçek kişiye değil doğrudan şirketin Vergi Kimlik Numarasına (VKN) tanımlanır',
  },
  {
    label: 'Yetkili üretici',
    value: 'Gelir İdaresi Başkanlığı (GİB) adına TÜBİTAK BİLGEM Kamu Sertifikasyon Merkezi (Kamu SM)',
  },
  {
    label: 'Geçerlilik süresi',
    value: '3 yıl geçerlidir; süre dolmadan yenileme başvurusu yapılması önerilir',
  },
  {
    label: 'Donanım formatı',
    value: 'USB akıllı kart okuyucu (token) veya yüksek hacimli kurumlar için HSM altyapısı',
  },
  {
    label: 'İşletim sistemi uyumu',
    value: 'Windows ve macOS bilgisayarlarda Akis / Kamu SM sürücüleriyle kesintisiz çalışma',
  },
] as const;

const MALI_MUHUR_VS_EIMZA_ROWS = [
  {
    feature: 'Kime Verilir?',
    maliMuhur: 'Tüzel kişilere (Limited, Anonim şirketler vb.)',
    eImza: 'Gerçek kişilere (Şahıslara)',
  },
  {
    feature: 'Yetkili Sağlayıcı',
    maliMuhur: 'Sadece TÜBİTAK Kamu SM',
    eImza: 'BTK onaylı Elektronik Sertifika Hizmet Sağlayıcıları (Arkİmza vb.)',
  },
  {
    feature: 'Fiziksel Karşılığı',
    maliMuhur: 'Şirket kaşesi',
    eImza: 'Islak imza',
  },
  {
    feature: 'Yetkili Değişikliği',
    maliMuhur: 'VKN bazlı olduğu için yetkili değişse de geçerliliğini korur',
    eImza: 'Kişiye özeldir, devredilemez',
  },
  {
    feature: 'Şahıs Şirketleri',
    maliMuhur: 'Zorunlu değildir (e-İmza yeterlidir)',
    eImza: 'Mali mühür yerine kullanılabilir',
  },
] as const;

const WHO_SHOULD_BUY = [
  {
    group: 'Limited Şirketler (Ltd. Şti.)',
    detail: 'e-Fatura, e-Arşiv ve e-Defter başvuruları ile GİB portalı imzalamaları için zorunludur.',
    tag: 'Limited Şirket Mali Mühür',
  },
  {
    group: 'Anonim Şirketler (A.Ş.)',
    detail: 'Kurumsal e-Dönüşüm, e-Defter berat gönderimi ve resmi mali belgelerin mühürlenmesinde.',
    tag: 'Anonim Şirket Mali Mühür',
  },
  {
    group: 'e-Fatura’ya Geçen Firmalar',
    detail: 'GİB tebliği kapsamında e-Fatura ve e-Arşiv Fatura uygulamasına zorunlu veya gönüllü geçenler.',
    tag: 'e-Fatura Geçişi İçin',
  },
  {
    group: 'e-Defter Mükellefleri',
    detail: 'Aylık ve geçici vergi dönemlerinde yevmiye ve kebir beratlarını GİB’e imzalayıp yükleyenler.',
    tag: 'e-Defter Berat İmzalama',
  },
  {
    group: 'e-İrsaliye Kullanan İşletmeler',
    detail: 'Sanayi, toptan ticaret ve lojistik alanında elektronik sevk irsaliyesi düzenleyen tüzel kişiler.',
    tag: 'e-İrsaliye Altyapısı',
  },
  {
    group: 'Kooperatif & İktisadi İşletmeler',
    detail: 'Tüzel kişilik ve kurumlar vergisi mükellefiyeti bulunan kooperatif, dernek ve vakıf işletmeleri.',
    tag: 'Kurumsal Tüzel Kişilikler',
  },
  {
    group: 'Yeni Kurulan Şirketler',
    detail: 'Kuruluş sonrası e-Dönüşüm ve ön muhasebe altyapısını ilk günden dijital kuran girişimler.',
    tag: 'Hızlı Şirket Kurulumu',
  },
  {
    group: 'Süresi Dolan Mali Mühür Sahipleri',
    detail: '3 yıllık geçerlilik süresi bitmeden kesinti yaşamadan yenileme yapmak isteyen firmalar.',
    tag: 'Mali Mühür Yenileme',
  },
] as const;

const APPLICATION_STEPS = [
  {
    step: '01',
    title: 'Siparişinizi oluşturun.',
    desc: 'İlk başvuru veya yenileme seçeneğini belirleyip sepete ekleyerek işlemi başlatın.',
  },
  {
    step: '02',
    title: 'Şirket bilgilerinizi iletin.',
    desc: 'Vergi levhası, yetkili kimlik bilgileri ve iletişim bilgilerinizi uzman ekibimize aktarın.',
  },
  {
    step: '03',
    title: 'Kamu SM başvurusunu başlatalım.',
    desc: 'Başvuru kaydınız ve ödeme adımı hatasız şekilde oluşturulup üretim süreci takip edilir.',
  },
  {
    step: '04',
    title: 'Cihazınızı teslim alın.',
    desc: 'TÜBİTAK Kamu SM tarafından üretilen Mali Mühür USB cihazı kurye ile şirket yetkilisine teslim edilir.',
  },
  {
    step: '05',
    title: 'PIN ve sürücü kurulumunu birlikte yapalım.',
    desc: 'Uzaktan bağlantı ile Akis sürücüsü, PIN oluşturma ve bilgisayar ayarları ücretsiz tamamlanır.',
  },
  {
    step: '06',
    title: 'GİB, e-Fatura ve e-Defter aktivasyonu.',
    desc: 'Mali müşavirinizle koordineli olarak GİB portalı ve e-Belge aktivasyonlarınız kullanıma açılır.',
  },
] as const;

const THINGS_TO_KNOW = [
  {
    title: 'Şirketin VKN’sine tanımlıdır.',
    desc: 'Yetkili kişi değişse dahi şirket vergi numarası değişmediği sürece Mali Mühür kullanılmaya devam eder.',
  },
  {
    title: 'Şahıs firmaları için gerekli değildir.',
    desc: 'Şahıs şirketleri Mali Mühür yerine bireysel e-İmza ile tüm e-Fatura ve e-Defter işlemlerini yapabilir.',
  },
  {
    title: 'Süre bitiminden önce yenileyin.',
    desc: '3 yıllık geçerlilik süresi dolduğunda fatura ve e-Defter beratı imzalanamaz; en az 1 ay önce yenileme önerilir.',
  },
  {
    title: 'PIN kodunuzu güvenle saklayın.',
    desc: 'Art arda hatalı PIN girişi cihazı kilitler; PUK / kilit açma sürecinde teknik ekibimiz destek verir.',
  },
  {
    title: 'Kurye teslimatı yetkiliye yapılır.',
    desc: 'Kamu SM güvenlik prosedürü gereği cihaz yalnızca başvuruda bildirilen şirket yetkilisine kimlik karşılığı teslim edilir.',
  },
  {
    title: 'Kurulum ve sürücü desteği ücretsizdir.',
    desc: 'Yeni bilgisayara geçiş, Java güncellemesi veya portal bağlantısı gerektiğinde teknik ekibimiz yanınızdadır.',
  },
] as const;

const MALI_MUHUR_FAQS = [
  {
    q: 'Mali Mühür nedir, e-İmza’dan farkı nedir?',
    a: 'Mali Mühür, tüzel kişilerin (Limited ve Anonim Şirketler vb.) resmi dijital kaşesidir ve doğrudan şirketin Vergi Kimlik Numarasına (VKN) tanımlanır. e-İmza ise gerçek kişiler (şahıslar) adına düzenlenir ve ıslak imza yerine geçer.',
  },
  {
    q: 'Şahıs şirketim var, Mali Mühür almam gerekir mi?',
    a: 'Hayır. Şahıs işletmeleri ve serbest meslek erbapları e-Fatura, e-Arşiv, e-SMM ve e-Defter geçişlerinde Mali Mühür yerine bireysel e-İmza kullanabilirler.',
  },
  {
    q: 'Mali Mühür ne kadar sürede teslim edilir?',
    a: 'Başvuru ve ödeme onayının ardından TÜBİTAK Kamu SM üretim ve kurye sürecine geçer. Başvurunuz aynı gün eksiksiz tamamlanır; cihaz teslim edildiğinde uzaktan kurulumunuz aynı gün yapılır.',
  },
  {
    q: 'Mali Mühür kaç yıl geçerlidir?',
    a: 'Kamu SM tarafından üretilen Mali Mühür sertifikaları 3 yıl boyunca geçerlidir. Süre dolmadan yenileme başvurusu yaparak işlemlerinize kesintisiz devam edebilirsiniz.',
  },
  {
    q: 'Başvuru için hangi evraklar gereklidir?',
    a: 'Güncel vergi levhası, şirket yetkilisinin kimlik bilgileri, imza sirküleri, aktif e-posta adresi ve cep telefonu numarası başvuru sürecinin başlatılması için yeterlidir.',
  },
  {
    q: 'Cihaz geldikten sonra PIN oluşturma ve kurulumda destek veriyor musunuz?',
    a: 'Evet. Cihazınız elinize ulaştığında bizi aramanız yeterli; teknik ekibimiz uzaktan bağlanarak PIN belirleme, Akis sürücü yükleme ve GİB / e-Fatura / e-Defter aktivasyon ayarlarını ücretsiz tamamlar.',
  },
  {
    q: 'Şirket yetkilisi değişirse yeni Mali Mühür almak gerekir mi?',
    a: 'Hayır. Mali Mühür kişinin T.C. kimlik numarasına değil şirketin Vergi Kimlik Numarasına tanımlandığı için yetkili değişikliğinde geçerliliğini korur. Ancak unvan veya nevi değişikliğinde yenileme gerekir.',
  },
  {
    q: 'Konya dışındaki şirketler için de hizmet veriyor musunuz?',
    a: 'Evet. Türkiye’nin 81 ilindeki tüm Limited ve Anonim Şirketler için başvuru takibi, uzaktan PIN/sürücü kurulumu ve GİB aktivasyon desteği sağlıyoruz.',
  },
] as const;

export function MaliMuhurEditorialSection({
  onAddToCart,
  onOpenAbout,
  onSelectEimza,
  onSelectEfatura,
}: MaliMuhurEditorialSectionProps) {
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0, 1, 2]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  return (
    <section
      id="mali-muhur-aciklama"
      className="py-12 sm:py-16 lg:py-20 bg-[#f8f7ff] border-t border-[#e2e0ff]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* 1. Mali Mühür Nedir?, Paket İçeriği & Gerekli Evraklar */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">
                Detaylı Ürün Açıklaması · Tüzel Kişi Dijital Kaşesi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433] leading-tight">
                Mali Mühür Nedir ve Şirketler İçin Neden Zorunludur?
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                Mali mühür, tüzel kişilerin (Limited ve Anonim Şirketler) ve kurumların elektronik
                ortamdaki belgelerini imzalamak, veri bütünlüğünü sağlamak ve kaynağını doğrulamak
                için kullandıkları resmi elektronik kaşedir.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                Fiziksel dünyada şirket kaşesi ve yetkili imzasının taşıdığı hukuki geçerliliği
                dijital ortama taşır. Gelir İdaresi Başkanlığı (GİB) adına{' '}
                <strong>TÜBİTAK BİLGEM Kamu Sertifikasyon Merkezi (Kamu SM)</strong> tarafından
                üretilir ve USB akıllı kart okuyucu (token) formatında teslim edilir.
              </p>
            </div>

            <div className="lg:col-span-5">
              <figure className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff] flex items-center justify-center p-5">
                  <ResilientImage
                    src={TALLSOFT_ASSETS.maliMuhurToken}
                    alt="Kamu SM TÜBİTAK BİLGEM Mali Mühür USB cihazı"
                    fallbackTitle="Mali Mühür USB Token"
                    className="w-full h-full object-contain"
                  />
                </div>
                <figcaption className="px-4 py-3 border-t border-[#e2e0ff] bg-white">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                    TÜBİTAK Kamu SM Mali Mühür Token
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
                    e-Fatura, e-Arşiv, e-Defter ve e-İrsaliye süreçlerinde 3 yıl yasal geçerlilik
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Paket İçeriği Tablosu */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div className="max-w-3xl">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Hizmet Kapsamı
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                Başvuru formundan cihazın bilgisayarınıza tanıtılmasına ve GİB portalına
                bağlanmasına kadar tüm adımlarda teknik ekibimiz yanınızdadır.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#d3d0ff]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f0efff] text-[#161433] text-xs sm:text-sm">
                    <th className="py-3.5 px-4 sm:px-5 font-bold">Pakete dahil olanlar</th>
                    <th className="py-3.5 px-4 sm:px-5 font-bold text-right sm:text-left">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm bg-white">
                  {PACKAGE_INCLUSIONS_TABLE.map((row) => (
                    <tr key={row.item}>
                      <td className="py-3 px-4 sm:px-5 font-medium text-[#161433]">{row.item}</td>
                      <td className="py-3 px-4 sm:px-5 text-right sm:text-left">
                        <span
                          className={`inline-block font-semibold ${
                            row.included ? 'text-[#4c45b3]' : 'text-slate-600'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-[#f0efff]/70 border border-[#d3d0ff] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-[#161433]">
                Mali Mühür başvurunuzu bugün başlatarak e-Fatura ve e-Defter geçişinizi hızlandırın.
              </p>
              <button
                type="button"
                onClick={onAddToCart}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Sepete Ekle
              </button>
            </div>
          </div>
        </article>

        {/* 2. Neden Tallsoft Mali Mühür? & Özellikler + Mali Mühür vs e-İmza */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Neden Tallsoft Mali Mühür?
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Başvuru takibinden uzaktan PIN ve GİB kurulumuna kadar şirketinizin e-Dönüşüm
                sürecinde tek muhatap.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WHY_TALLSOFT_MALI_MUHUR.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1.5"
                >
                  <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 pt-2 border-t border-[#e2e0ff]">
              Tall Soft, 2017’den beri Konya merkezli olarak e-İmza, Mali Mühür, e-Fatura ve KEP
              çözümleri sunar. Resmi işletme bilgilerimizi{' '}
              <button
                type="button"
                onClick={onOpenAbout}
                className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
              >
                Hakkımızda sayfamızdan
              </button>{' '}
              doğrulayabilirsiniz.
            </p>
          </div>

          <div className="pt-8 border-t border-[#e2e0ff] grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Temel Özellikler
              </h3>
              <dl className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
                {MALI_MUHUR_FEATURES.map((feat) => (
                  <div
                    key={feat.label}
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 text-xs sm:text-sm"
                  >
                    <dt className="sm:col-span-4 font-bold text-[#161433]">{feat.label}:</dt>
                    <dd className="sm:col-span-8 text-slate-600">{feat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              <figure className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#f8f7ff] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/mali_muhur_setup_1797342587074.jpg"
                    alt="Dizüstü bilgisayarda Mali Mühür USB cihazı ve GİB kurulum çalışma alanı"
                    fallbackTitle="Mali Mühür Kurulumu"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 border-t border-[#e2e0ff] bg-white">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                    Ücretsiz Uzaktan PIN & GİB Kurulumu
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
                    Akis sürücüsü, Java ayarları ve e-Defter / e-Fatura bağlantısı dahil
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Mali Mühür ve e-İmza Farkları Tablosu */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-4">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
              Mali Mühür ve e-İmza Arasındaki Farklar
            </h3>

            <div className="overflow-x-auto rounded-xl border border-[#d3d0ff]">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-xs sm:text-sm font-semibold text-[#161433]">
                    <th className="py-3.5 px-4">Özellik</th>
                    <th className="py-3.5 px-4">Mali Mühür</th>
                    <th className="py-3.5 px-4">Elektronik İmza (e-İmza)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm text-slate-700">
                  {MALI_MUHUR_VS_EIMZA_ROWS.map((row) => (
                    <tr
                      key={row.feature}
                      className="bg-white hover:bg-[#f8f7ff]/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#161433] whitespace-nowrap align-top">
                        {row.feature}
                      </td>
                      <td className="py-3.5 px-4 leading-relaxed align-top">{row.maliMuhur}</td>
                      <td className="py-3.5 px-4 leading-relaxed align-top">{row.eImza}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </article>

        {/* 3. Kimler Almalı? */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
              Kimler Mali Mühür Almalı?
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Tüzel kişilik statüsündeki işletmelerin GİB e-Dönüşüm süreçlerinde en sık karşılaşılan
              kullanım alanları:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {WHO_SHOULD_BUY.map((item) => (
              <div
                key={item.group}
                className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 flex flex-col justify-between gap-2"
              >
                <div>
                  <h4 className="font-display text-sm font-bold text-[#161433]">{item.group}</h4>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {item.detail}
                  </p>
                </div>
                <p className="text-[11px] font-semibold text-[#564fcc]">{item.tag}</p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-700 bg-[#f0efff]/65 border border-[#d3d0ff] rounded-xl p-4">
            Şahıs işletmesi veya serbest meslek erbabıysanız Mali Mühür yerine{' '}
            <button
              type="button"
              onClick={onSelectEimza}
              className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
            >
              3 Yıllık Bireysel e-İmza
            </button>{' '}
            ile geçiş yapabilirsiniz. Mali Mührünüz hazır olduğunda{' '}
            <button
              type="button"
              onClick={onSelectEfatura}
              className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
            >
              e-Fatura & e-Arşiv kontör paketlerimizi
            </button>{' '}
            aynı gün aktive ediyoruz.
          </p>
        </article>

        {/* 4. Başvuru Adımları, Bilinmesi Gerekenler & Sıkça Sorulan Sorular */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">Uçtan Uca Süreç Yönetimi</p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Başvuru ve Kurulum Adımları
              </h3>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {APPLICATION_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-3.5 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4"
                >
                  <span className="font-mono text-xs font-bold text-white bg-[#564fcc] rounded-lg px-2 py-1 shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    <strong className="text-[#161433]">{item.title}</strong> {item.desc}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Bilinmesi Gerekenler */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-4">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Bilinmesi Gerekenler
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Mali Mühür başvurusu öncesinde netleşmesinde fayda olan temel noktalar:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {THINGS_TO_KNOW.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 text-xs sm:text-sm leading-relaxed text-slate-600"
                >
                  <p className="font-bold text-[#161433]">{item.title}</p>
                  <p className="mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sıkça Sorulan Sorular */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">Merak Edilenler</p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Sıkça Sorulan Sorular
              </h3>
            </div>

            <div className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
              {MALI_MUHUR_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndices.includes(idx);
                return (
                  <div key={faq.q} className="py-3.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleFaq(idx)}
                      className="w-full flex items-center justify-between gap-4 text-left py-1"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#161433]">
                        {faq.q}
                      </span>
                      <span className="font-mono text-lg font-semibold text-[#564fcc] shrink-0">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2 pr-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
