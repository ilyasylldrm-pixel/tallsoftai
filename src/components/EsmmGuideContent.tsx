import { Check } from 'lucide-react';

const WHY_TALLSOFT_ESMM = [
  {
    title: 'GİB Onaylı Özel Entegratör',
    description:
      'Gelir İdaresi Başkanlığı tarafından onaylı e-SMM entegratörü olarak işlemleriniz her zaman yasal çerçevede ve güvenle yürütülür.',
  },
  {
    title: 'Anında Makbuz Gönderimi',
    description:
      'Makbuzlarınızı dakikalar içinde oluşturun ve müşterinize elektronik veya basılı olarak hızlıca iletin.',
  },
  {
    title: 'Kullanımı Kolay Arayüz',
    description:
      'Tüm e-SMM işlemlerini tek portal üzerinden, bilgisayar veya mobil cihazlardan zahmetsizce yönetin.',
  },
  {
    title: 'Kesintisiz ve Güvenli Hizmet',
    description:
      'Güçlü teknik altyapımız sayesinde sistem sürekli erişilebilir ve işlemleriniz güvenle saklanır.',
  },
  {
    title: '7/24 Profesyonel Destek',
    description:
      'Her türlü soru ve teknik ihtiyaç için uzman ekibimiz günün her saati yanınızdadır.',
  },
  {
    title: 'Maliyet Avantajı',
    description:
      'Kurulum, eğitim veya entegrasyon gibi ek maliyetlere gerek kalmadan TALLSOFT e-SMM’den faydalanabilirsiniz.',
  },
  {
    title: 'Sürekli Güncel Mevzuat',
    description:
      'Mevzuat değişiklikleriyle eş zamanlı olarak güncellenen sistem, işlemlerinizin her zaman GİB’e uygun olmasını sağlar.',
  },
  {
    title: 'Kapsamlı Dijital Yönetim',
    description:
      'TALLSOFT e-SMM, serbest meslek sahiplerinin zamandan, maliyetten ve hatalardan tasarruf ederek tüm makbuz işlemlerini tek bir platformdan yönetebileceği kapsamlı bir dijital yönetim platformudur.',
  },
] as const;

const ESMM_CORE_ADVANTAGES = [
  {
    title: 'Hizmeti ve Kazancı Belgeler',
    description:
      "Serbest meslek erbaplarının (avukat, mali müşavir, doktor, mimar vb.) yaptıkları iş karşılığında tahsilat yaptıklarını kanıtlar. Vergi Usul Kanunu'na göre fatura hükmündedir.",
  },
  {
    title: 'Operasyonel Maliyetleri Minimize Eder',
    description:
      'Geleneksel kağıt makbuz basımı, fiziksel arşivleme, dosyalama ve depolama yükünü ortadan kaldırır; makbuzların müşteriye e-posta ile gönderilmesini sağlayarak kargo ve kurye masraflarını en alt düzeye indirir.',
  },
  {
    title: 'Hataları ve Kayıpları Önler',
    description:
      'Dijital ortamda saklandığı için makbuzun kaybolma, yırtılma veya yıpranma riski yoktur. Ayrıca hatalı kesilen makbuzların iptali ve düzeltilmesi çok daha kolaydır.',
  },
  {
    title: 'Vergi Takibini Kolaylaştırır',
    description:
      'İçerisinde stopaj (gelir vergisi tevkifatı) ve KDV gibi vergi kırılımlarını barındırır. GİB sistemine otomatik raporlandığı için muhasebe süreçlerini şeffaf ve hızlı hale getirir.',
  },
] as const;

const ESMM_USAGE_STEPS = [
  {
    step: '01',
    title: 'Sisteme Giriş',
    description:
      "Kullandığınız entegratörün veya GİB'in paneline kullanıcı bilgilerinizle giriş yapın.",
  },
  {
    step: '02',
    title: 'Müşteri Bilgilerinin Girilmesi',
    description:
      'Hizmet verdiğiniz kişinin ya da şirketin unvanını, adresini ve vergi dairesi/numarasını (veya TCKN) ilgili alanlara yazın.',
  },
  {
    step: '03',
    title: 'Hizmet Detayı ve Tutarın Eklenmesi',
    description:
      'Verdiğiniz hizmetin türünü ve brüt ücretini yazın. Sistem, stopaj ve KDV kesintilerini yasal oranlara göre otomatik olarak hesaplar.',
  },
  {
    step: '04',
    title: 'Dijital İmzalama ve Gönderim',
    description:
      'Bilgileri kontrol ettikten sonra e-İmza veya Mali Mühür kullanarak makbuzu dijital olarak onaylayın. Hazırlanan e-serbest meslek makbuzu anında GİB sistemlerine raporlanır ve müşterinizin e-posta adresine otomatik olarak iletilir.',
  },
] as const;

const ESMM_BUSINESS_BENEFITS = [
  {
    title: 'Operasyonel Maliyetleri Minimize Eder',
    description: 'Matbaa baskı, dosyalama, arşivleme ve kargo masraflarını bitirir.',
  },
  {
    title: 'Anında İletişim Sağlar',
    description:
      'Düzenlenen e-serbest meslek makbuzu, alıcının e-posta adresine veya telefonuna saniyeler içinde dijital olarak ulaştırılır.',
  },
  {
    title: 'Hata ve Kayıp Riskini Önler',
    description:
      'Stopaj ve KDV gibi yasal oranları otomatik hesaplayarak matematiksel hataların önüne geçer, fiziksel evrakların kaybolma veya yıpranma riskini bitirir.',
  },
  {
    title: 'Güvenli ve Kolay Arşivleme',
    description:
      'GİB standartlarına uygun olarak dijital ortamda saklanır, ihtiyaç duyduğunuzda geçmiş belgelerinize anında ulaşmanızı sağlar.',
  },
] as const;

const PAPER_VS_ESMM_TABLE = [
  {
    feature: 'Format',
    paper: 'Matbaadan basılan koçan üzerine elle yazılır.',
    digital: 'Bilgisayar veya telefondan dijital olarak doldurulur.',
  },
  {
    feature: 'Hesaplama',
    paper: 'KDV ve stopaj tutarları elle hesaplanır (hata riski yüksektir).',
    digital: 'Sistem tarafından otomatik hesaplanır (hata riski yoktur).',
  },
  {
    feature: 'Gönderim',
    paper: 'Müşteriye elden verilir ya da kargo/kurye ile gönderilir.',
    digital: 'Müşteriye e-posta veya SMS ile anında iletilir.',
  },
  {
    feature: 'Arşivleme',
    paper: 'Klasörlerde, fiziki depolarda 5 yıl saklanmak zorundadır.',
    digital: 'Dijital bulut sistemlerinde güvenle arşivlenir.',
  },
  {
    feature: 'İmza Tipi',
    paper: 'Islak imza kullanılır.',
    digital: 'e-İmza veya Mali Mühür kullanılır.',
  },
] as const;

const ESMM_MANDATORY_PROFESSIONS = [
  'Avukatlar, Noterler ve Arabulucular',
  "Serbest Muhasebeci Mali Müşavirler (SMMM) ve YMM'ler",
  'Doktorlar, Diş Hekimleri, Veteriner Hekimler ve Klinikler',
  'Mimar, Mühendis ve Teknik Danışmanlar',
  'Sanatçılar, Yazarlar, Yönetmenler, Bağımsız Rehberler ve Yazılımcılar',
] as const;

const ESMM_PENALTY_REASONS = [
  'e-SMM düzenleme zorunluluğuna uyulmaması,',
  "Düzenlenmesi gereken e-SMM'nin elektronik ortamda düzenlenmemesi,",
  "e-SMM'nin süresinde düzenlenmemesi,",
  'Düzenlenen belgede mevzuata aykırı veya eksik bilgi bulunması,',
  'Belgenin gerçek işlemi yansıtmaması ya da belge düzenine ilişkin diğer yükümlülüklere aykırı hareket edilmesi.',
] as const;

export function EsmmGuideContent() {
  return (
    <div className="space-y-8">
      {/* 1. Neden TALLSOFT e-SMM? */}
      <article className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            e-Serbest Meslek Makbuzunun Avantajları
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            Neden TALLSOFT e-SMM?
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WHY_TALLSOFT_ESMM.map((card) => (
            <div
              key={card.title}
              className="rounded-xl bg-white border border-[#e2e0ff] hover:border-[#c4c1ff] p-4 sm:p-5 transition-colors space-y-2"
            >
              <h4 className="font-display text-sm font-bold text-[#161433]">{card.title}</h4>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* 2. e-SMM Nedir? / e-SMM Ne Demek? & Ne İşe Yarar? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-5">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            e-SMM Nedir?
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-SMM Ne Demek?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-SMM, yani Elektronik Serbest Meslek Makbuzu, serbest meslek erbaplarının mesleki
            faaliyetleri kapsamında gerçekleştirdikleri tahsilatları elektronik ortamda
            belgelendirmelerini sağlayan e-Belge uygulamasıdır. Kısaca e-SMM, serbest meslek
            makbuzunun elektronik ortamda düzenlenen halidir. Serbest meslek erbapları, sundukları
            hizmetler karşılığında gerçekleştirdikleri tahsilatları e-SMM düzenleyerek
            belgelendirebilir.
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            e-SMM, “Elektronik Serbest Meslek Makbuzu” ifadesinin kısaltmasıdır. Elektronik ortamda
            düzenlenen bu belge, serbest meslek faaliyetlerinden kaynaklanan tahsilatların mevzuata
            uygun şekilde belgelendirilmesini sağlar. e-SMM (Elektronik Serbest Meslek Makbuzu),
            serbest meslek çalışanlarının sundukları hizmetler karşılığında aldıkları ücretleri
            resmi olarak kayıt altına almaya ve dijital ortamda belgelemeye yarar. Kağıt
            ortamındaki geleneksel serbest meslek makbuzunun tamamen elektronik ortama taşınmış
            versiyonudur ve hukuki olarak onunla aynı geçerliliğe sahiptir.
          </p>
        </div>

        <div className="pt-4 border-t border-[#e2e0ff] space-y-4">
          <div className="space-y-1">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
              e-SMM Ne İşe Yarar ve Avantajları Nelerdir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              Gelir İdaresi Başkanlığı (GİB) standartlarına uygun olarak kesilen e-SMM&apos;nin
              temel işlevleri ve sağladığı avantajlar şunlardır:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {ESMM_CORE_ADVANTAGES.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white border border-[#e2e0ff] p-4 flex items-start gap-2.5"
              >
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="text-xs sm:text-sm leading-relaxed text-slate-700">
                  <strong className="text-[#161433]">{item.title}:</strong> {item.description}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 space-y-1">
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              TALLSOFT e-SMM ile elektronik serbest meslek makbuzu süreçlerinizi dijital ortamda
              daha kolay yönetebilir, e-SMM düzenleme ve takip işlemlerinizi pratik hale
              getirebilirsiniz.
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#4c45b3]">
              e-SMM süreçlerinizi kolaylaştırmak için hemen uzmanla görüşün.
            </p>
          </div>
        </div>
      </article>

      {/* 3. e-SMM Nasıl Çalışır? (6 Adımlık Çalışma Süreci) */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            Çalışma Mantığı
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-SMM Nasıl Çalışır? — e-SMM&apos;nin Adım Adım Çalışma Süreci
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-SMM’nin çalışma mantığı, geleneksel kağıt makbuz kesme sürecinin tamamen dijitalleşmiş
            ve Gelir İdaresi Başkanlığı (GİB) sistemleriyle entegre edilmiş halidir. Tüm süreç
            internet üzerinden, saniyeler içinde ve tamamen yasal mevzuata uygun olarak ilerler. Bir
            serbest meslek erbabı olarak e-SMM kestiğinizde sistem adım adım şu şekilde çalışır:
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">01</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Sisteme Giriş Yapılır
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Hizmet veren kişi, e-SMM hazırlamak için tercih ettiği yönteme göre (ücretsiz GİB
              Portalı veya özel bir entegratör yazılımı) kullanıcı bilgileriyle sisteme giriş yapar.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">02</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Makbuz Bilgileri Doldurulur
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Dijital ekrandaki form doldurulur. Bu formda şu bilgiler yer alır:
            </p>
            <ul className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">Müşteri (Alıcı) Bilgileri:</strong>{' '}
                  Unvan/Ad-Soyad, Vergi Dairesi, VKN veya TCKN, adres.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">Hizmet Detayı:</strong> Verilen hizmetin adı
                  (Örn: Ağustos 2026 Danışmanlık Hizmet Bedeli).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">Parasal Tutarlar:</strong> Brüt ücret girilir;
                  sistem Stopaj (%20) ve KDV (%20) gibi yasal kesinti ve vergileri otomatik olarak
                  hesaplar ve net tahsil edilecek tutarı çıkarır.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">03</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Elektronik İmza ile İmzalanır
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Makbuz taslağı kontrol edildikten sonra, belgenin hukuki geçerlilik kazanması için
              bilgisayara takılı olan e-İmza (şahıslar için) veya Mali Mühür (şirketler için)
              kullanılarak dijital olarak imzalanır.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">04</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              GİB Sistemine İletilir ve Numaralandırılır
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              İmzalanan makbuz, arka planda otomatik olarak GİB sistemlerine raporlanır. Sistem,
              belgeye geriye dönük değiştirilemez bir karekod, barkod ve benzersiz bir e-SMM
              numarası tanımlar.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">05</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Müşteriye Anında Ulaştırılır
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Onaylanan e-SMM, sistem üzerinden müşterinin e-posta adresine veya SMS olarak
              telefonuna otomatik gönderilir. (Müşterinin e-Fatura/e-SMM mükellefi olması şart
              değildir, her durumda dijital olarak iletilebilir).
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">06</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Dijital Arşivleme Başlar
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Kesilen makbuz, sistem (özel entegratör) tarafından yasal saklama süresi boyunca
              dijital ortamda güvenle arşivlenir. Geriye dönük bir makbuza ihtiyaç duyulduğunda
              saniyeler içinde bulunabilir.
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 pt-2 border-t border-[#e2e0ff]">
          TALLSOFT e-Serbest Meslek Makbuzu, mesleki faaliyetlerinize ait makbuzları elektronik
          ortamda düzenlemenizi, güvenli bir şekilde saklamanızı ve GİB’e kolayca raporlamanızı
          sağlar. Hızlı işlem, mevzuata tam uyum ve kullanıcı dostu arayüzüyle TALLSOFT e-SMM,
          serbest meslek sahiplerine pratik, ekonomik ve güvenilir bir çözüm sunar.
        </p>
      </article>

      {/* 4. Adım Adım Kullanım & İşletmelere Faydaları */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-6">
        <div className="space-y-3">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            Adım Adım e-Serbest Meslek Makbuzu Kullanımı
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-SMM (Elektronik Serbest Meslek Makbuzu) kullanımı, geleneksel yöntemlere kıyasla
            oldukça pratiktir ve tamamen dijital bir arayüz üzerinden yürütülür. Sisteme dahil
            olduktan sonra, bilgisayarınız, tabletiniz veya akıllı telefonunuz aracılığıyla
            dilediğiniz an belgenizi oluşturabilirsiniz. Süreç temel olarak şu adımlarla ilerler:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {ESMM_USAGE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-[#e2e0ff] p-4 space-y-1.5"
              >
                <p className="font-mono text-xs font-semibold text-[#564fcc]">{item.step}</p>
                <h4 className="font-display text-sm font-bold text-[#161433]">{item.title}</h4>
                <p className="text-xs leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Eğer süreçlerin daha da hızlanmasını istiyorsanız, TALLSOFT e-SMM paneli sayesinde
            stopaj ve KDV hesaplamalarını tamamen sisteme bırakabilir, tek tıkla hatasız makbuzlar
            oluşturabilirsiniz. Kullanıcı dostu arayüzü ve güçlü altyapısıyla TALLSOFT e-SMM,
            dijital dönüşüm sürecinizi sorunsuz yönetmenizi ve geriye dönük makbuzlarınıza saniyeler
            içinde ulaşmanızı sağlar.
          </p>
        </div>

        <div className="pt-5 border-t border-[#e2e0ff] space-y-3.5">
          <div className="space-y-1">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              e-SMM Kullanmanın İşletmelere Sağladığı Faydalar
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-SMM avantajları, serbest meslek çalışanlarına maliyet tasarrufu, hız ve hatasız
              işlem yapma kolaylığı sağlar. İşinizi kolaylaştıran başlıca e-SMM avantajları
              şunlardır:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {ESMM_BUSINESS_BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-xl bg-white border border-[#e2e0ff] p-4 flex items-start gap-2.5"
              >
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="text-xs sm:text-sm leading-relaxed text-slate-700">
                  <strong className="text-[#161433]">{benefit.title}:</strong> {benefit.description}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#4c45b3]">
            TALLSOFT e-SMM, tüm bu süreçleri tek bir ekranda toplayarak makbuz kesme hızınızı
            maksimuma çıkarır ve güçlü altyapısıyla yasal süreçlerinizi güvenle yönetmenizi sağlar.
          </p>
        </div>
      </article>

      {/* 5. Kağıt Makbuz vs e-SMM Karşılaştırma Tablosu */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-4">
        <div className="space-y-1.5">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            Kağıt Serbest Meslek Makbuzu ile e-SMM Arasındaki Farklar
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-SMM ile kağıt serbest meslek makbuzu arasında hukuki ve mali açıdan hiçbir fark
            yoktur; her iki belge de yasal olarak aynı geçerliliğe sahiptir. Aralarındaki tek fark,
            belgenin hazırlanma, gönderilme ve saklanma biçimidir. Tüm farkları aşağıdaki tablodan
            inceleyebilirsiniz:
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e2e0ff]">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-xs font-semibold text-[#161433]">
                <th className="py-3 px-4">Özellik</th>
                <th className="py-3 px-4">Kağıt Serbest Meslek Makbuzu</th>
                <th className="py-3 px-4">e-SMM (Elektronik Makbuz)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm text-slate-700">
              {PAPER_VS_ESMM_TABLE.map((row) => (
                <tr key={row.feature} className="bg-white hover:bg-[#f8f7ff]/70 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-[#161433] whitespace-nowrap align-top">
                    {row.feature}
                  </td>
                  <td className="py-3.5 px-4 leading-relaxed align-top">{row.paper}</td>
                  <td className="py-3.5 px-4 leading-relaxed align-top font-medium text-[#161433]">
                    {row.digital}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* 6. e-SMM Zorunluluğu, Geçiş Süreleri ve Cezalar */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-6">
        <div className="space-y-2.5 pb-4 border-b border-[#e2e0ff]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            Yasal Zorunluluk, Süre ve Cezalar
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-SMM Zorunlu mu? e-SMM Kimler İçin Zorunlu?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            Serbest meslek erbabı olarak faaliyet gösteren ya da yeni bir işletme kurmayı planlayan
            herkesin aklında dijital dönüşüm süreçleriyle ilgili pek çok soru işareti bulunuyor. Bu
            rehberde, Gelir İdaresi Başkanlığı (GİB) mevzuatları doğrultusunda en çok merak edilen
            zorunluluk, süre ve ceza konularını net adımlarla açıklıyoruz.
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            Evet, vergiden muaf olmayan tüm serbest meslek erbaplarının e-SMM kullanması yasal bir
            zorunluluktur. Dolayısıyla &quot;e-SMM kesmek zorunlu mu?&quot; ya da &quot;serbest
            meslek makbuzu elektronik olmak zorunda mı?&quot; sorularının kesin cevabı
            &quot;Evet&quot;tir. Kazanç durumunuza veya cironuza bakılmaksızın kağıt makbuz
            kullanımı tamamen sonlandırılmıştır.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Serbest Meslek Makbuzu kimler kullanmak zorunda?
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {ESMM_MANDATORY_PROFESSIONS.map((prof) => (
                <li key={prof} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{prof}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-SMM Geçiş Zorunluluğu Ne Zaman Başladı?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Türkiye&apos;de e-SMM zorunluluğu ne zaman başladı? sorusunun yasal temeli 509 Sıra
              No.lu VUK Genel Tebliği’ne dayanmaktadır. Mevcut faaliyetine devam eden tüm serbest
              meslek erbapları için bu zorunluluk <strong className="text-[#161433]">1 Haziran 2020</strong>{' '}
              tarihi itibarıyla kalıcı olarak başlamıştır. O tarihten bu yana eski tip kağıt koçan
              kullanımı yasal olarak geçersizdir.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-SMM&apos;ye Ne Zaman Geçilir? · Yeni İşe Başlayanlar
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Yeni bir serbest meslek faaliyetine başlayanların e-Serbest Meslek Makbuzu (e-SMM)
              uygulamasına ne zaman geçmesi gerektiği sıkça merak edilmektedir. Vergiden muaf
              olmayan serbest meslek erbaplarının e-SMM uygulamasına dahil olması zorunludur.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              1 Şubat 2020 tarihinden itibaren faaliyete başlayan serbest meslek erbapları, işe
              başladıkları ayı izleyen üçüncü ayın sonuna kadar e-SMM uygulamasına dahil olmak
              zorundadır. Bu tarihten itibaren serbest meslek makbuzlarının e-SMM olarak
              düzenlenmesi gerekir. Bu nedenle yeni işe başlayan avukat, mali müşavir, mühendis,
              danışman, doktor ve diğer serbest meslek erbaplarının, e-SMM geçiş tarihini faaliyet
              başlangıç tarihine göre planlaması önemlidir.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-SMM Geçiş Süresi Nasıl Hesaplanır?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-SMM’ye geçiş süresi, işe başlama tarihinden itibaren doğrudan üç ay olarak
              hesaplanmaz. İşe başlanılan ay takip edilir ve bu ayı izleyen üçüncü ayın sonu geçiş
              için son tarihtir.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#161433] bg-white border border-[#d3d0ff] rounded-lg px-3.5 py-2.5">
              <strong>Örnek:</strong> 15 Nisan tarihinde serbest meslek faaliyetine başlayan bir
              avukatın e-SMM uygulamasına Temmuz ayının sonuna kadar dahil olması gerekir.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Bu süre içerisinde e-SMM başvuru ve geçiş işlemlerinin tamamlanması ve belirtilen
              tarihten itibaren serbest meslek makbuzlarının elektronik ortamda düzenlenmesi
              gerekir.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Yeni İşe Başlayanlar İçin e-SMM Neden Önemlidir?
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-SMM’ye zamanında geçiş yapmak, serbest meslek makbuzlarının mevzuata uygun şekilde
            düzenlenmesini ve elektronik ortamda oluşturulmasını sağlar. Bu nedenle yeni bir ofis
            açan veya serbest meslek faaliyetinde bulunmaya başlayanların, vergi açılışının ardından
            e-SMM geçiş süresini kontrol etmesi önemlidir.
          </p>
        </div>

        <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-5 space-y-3">
          <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-SMM Cezaları Nelerdir? e-SMM Düzenlememenin Cezası Var mı?
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-Serbest Meslek Makbuzu (e-SMM) kapsamında belirlenen yükümlülüklere uyulmaması
            durumunda Vergi Usul Kanunu (VUK) kapsamında özel usulsüzlük ve diğer vergi cezaları
            uygulanabilir. Ceza tutarı ve uygulanacak yaptırım, ihlalin niteliğine ve ilgili dönemde
            yürürlükte olan mevzuata göre değişir. e-SMM ile ilgili cezaya neden olabilecek başlıca
            durumlar şunlardır:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            {ESMM_PENALTY_REASONS.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Belge düzenine ilişkin aykırılıklarda uygulanabilecek özel usulsüzlük cezaları, Vergi
            Usul Kanunu&apos;nun ilgili hükümlerine göre belirlenir. Ceza tutarları kanuni
            düzenlemeler doğrultusunda dönemsel olarak değişebildiğinden, güncel tutarın ilgili yıl
            için geçerli mevzuata göre kontrol edilmesi gerekir.
          </p>
        </div>
      </article>
    </div>
  );
}
