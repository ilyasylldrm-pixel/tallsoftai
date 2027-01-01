import { Check } from 'lucide-react';

const EIRSALIYE_ADVANTAGES = [
  {
    title: 'Hızlı ve Kolay Gönderim',
    description:
      'e-İrsaliye ile sevk irsaliyelerinizi elektronik ortamda oluşturabilir, alıcıya saniyeler içinde gönderebilirsiniz.',
  },
  {
    title: 'Anlık Mutabakat',
    description:
      'Hatalı ürün, ret, kabul veya iade gibi durumlarda, alıcıyla anında iletişim kurabilir ve süreci hızla sonuçlandırabilirsiniz.',
  },
  {
    title: 'Kayıp ve Yeniden Gönderim Maliyetlerini Ortadan Kaldırır',
    description: 'Dijital irsaliyeler kaybolmaz, arşivlenir ve gerektiğinde kolayca erişilebilir.',
  },
  {
    title: 'Maliyet Tasarrufu Sağlar',
    description:
      'Kâğıt, baskı, kargo, saklama ve iş gücü maliyetlerinden önemli ölçüde tasarruf edersiniz.',
  },
  {
    title: 'Operasyonel Verimlilik Artışı',
    description:
      'e-İrsaliyelerinize saniyeler içinde erişebilir, sevkiyat süreçlerinizi dijital ortamda takip ederek verimliliğinizi artırabilirsiniz.',
  },
  {
    title: 'Kolay Bilgi Erişimi',
    description:
      'Araç plakası, sürücü kimliği, alıcı firma ve ürün detayları gibi bilgilere tek ekrandan ulaşabilirsiniz.',
  },
  {
    title: 'Kolay Entegrasyon',
    description:
      'e-İrsaliye, mevcut muhasebe veya ERP sistemlerinizle entegre çalışarak manuel işlem ihtiyacını ortadan kaldırır.',
  },
  {
    title: 'Gelişmiş Raporlama',
    description:
      'Tüm e-İrsaliye verilerini dijital olarak raporlayabilir, analizlerinizi çok daha hızlı ve doğru şekilde gerçekleştirebilirsiniz.',
  },
] as const;

const WHY_TALLSOFT_EIRSALIYE = [
  {
    title: 'GİB Onaylı Güvenilir e-İrsaliye Çözümü',
    description:
      'TALLSOFT, Gelir İdaresi Başkanlığı (GİB) tarafından yetkilendirilmiş özel entegratör olarak, e-İrsaliye süreçlerinde yasal güvence ve tam mevzuat uyumu sunar. Tüm e-İrsaliye işlemleriniz, GİB standartlarına uygun biçimde güvenli sunucularda saklanır ve elektronik ortamda iletilir.',
  },
  {
    title: 'Kullanıcı Dostu Arayüz',
    description:
      'TALLSOFT Portal’ın modern ve sade tasarımı sayesinde tüm e-İrsaliye işlemlerinizi tek platformdan, bilgisayar, tablet veya cep telefonundan kolayca yönetebilirsiniz. İrsaliye kesmek, taslak kaydetmek ya da gönderim yapmak sadece birkaç tıklama sürer.',
  },
  {
    title: 'Toplu Yükleme ve Yazdırma',
    description:
      'Çok sayıda irsaliyeniz mi var? TALLSOFT e-İrsaliye, Excel dosyalarını toplu olarak sisteme yüklemenize, irsaliyeleri düzenlemenize ve çoklu seçimle yazdırmanıza olanak tanır.',
  },
  {
    title: 'Mobil Uyumlu Kullanım',
    description:
      'TALLSOFT e-İrsaliye ile cep telefonunuzdan veya tabletinizden dilediğiniz yerden irsaliye oluşturabilir, gönderebilir veya alabilirsiniz. Böylece iş süreçlerinizi ofise bağlı kalmadan yönetirsiniz.',
  },
  {
    title: 'Hızlı ve Kolay Entegrasyon',
    description:
      'TALLSOFT e-İrsaliye, mevcut ERP sistemleri veya irsaliye yazılımlarıyla sorunsuz şekilde entegre çalışır. Böylece sisteminizi değiştirmeden, süreçlerinizi dijital ortama kolayca taşıyabilirsiniz.',
  },
  {
    title: 'Çoklu Yetkilendirme',
    description:
      'İşletmenizdeki farklı personellere özel kullanıcı hesapları tanımlayabilir, alt kullanıcı yetkilendirmelerini kolayca yönetebilirsiniz. Bu sayede departman bazlı kontrol ve izleme sağlanır.',
  },
  {
    title: 'Kolay Gönderim Seçenekleri',
    description:
      'Hazırladığınız e-İrsaliyeleri müşterilerinize doğrudan WhatsApp veya e-posta aracılığıyla iletebilirsiniz. Bu sayede belge paylaşımı çok daha hızlı ve pratik hale gelir.',
  },
  {
    title: 'Uygun Fiyat, Maksimum Verim',
    description:
      'TALLSOFT e-İrsaliye’ye geçerken kurulum, güncelleme, entegrasyon veya eğitim gibi ek maliyetlere katlanmazsınız. Uygun fiyatlı, taahhütsüz kullanım modeliyle sadece kullandığınız kadar ödersiniz.',
  },
  {
    title: '7/24 Hızlı Destek',
    description:
      'TALLSOFT’un uzman destek ekibi, ihtiyaç duyduğunuz her an yanınızdadır. Herhangi bir sorunda, 7/24 ücretsiz destek alarak işlemlerinizi kesintisiz sürdürebilirsiniz.',
  },
  {
    title: 'Whatsapp ve e-Posta ile Hızlı Gönderim',
    description:
      'TALLSOFT e-İrsaliye ile oluşturduğunuz e-İrsaliye’leri, müşterilerinize Whatsapp veya e-Posta aracılığıyla hızlı ve kolay bir şekilde iletebilirsiniz.',
  },
] as const;

const MANDATORY_2026_GROUPS = [
  'e-Fatura uygulamasına kayıtlı ve 2025 yılı cirosu 10 milyon TL ve üzeri olan mükellefler, 1 Temmuz 2026 tarihinden itibaren e-İrsaliye uygulamasına geçmek zorundadır.',
  'İnşaat Demiri İzleme Sistemine geçiş zorunluluğu getirilen mükelleflerden brüt satış hasılatı (veya satışları ile gayrisafi iş hasılatı) 2025 ve müteakip hesap dönemlerinde 1 Milyon TL ve üzeri olan mükellefler söz konusu şartların sağlandığı ayı izleyen dördüncü ayın başından itibaren e-İrsaliye uygulamasına geçmeleri zorunludur.',
  'Demir ve çelik (GTİP 72) ile demir veya çelikten eşya (GTİP 73) üretimi, ithalatı veya ihracatı yapan mükelleflerin, e-Fatura sistemine kayıtlı olmasalar bile, e-İrsaliye uygulamasına geçiş yapmaları zorunludur (basit usulde vergilendirilenler hariç). Mükelleflerin söz konusu şartların sağlandığı ayı izleyen dördüncü ayın başından itibaren e-İrsaliye uygulamasına geçmeleri ve bu tarihten itibaren düzenleyecekleri sevk irsaliyelerini istisnai durumlar haricinde, e-İrsaliye olarak düzenlemeleri ve kayıtlı kullanıcılardan e-İrsaliye olarak almaları zorunludur.',
] as const;

const MANDATORY_SECTORS_2027 = [
  {
    title: 'Demir ve Çelik Sektörü',
    desc: 'Demir ve çelik ile bunlardan üretilen eşyaların (GTİP 72 ve 73) imalat, ithalat ya da ihracat operasyonlarını gerçekleştirenler.',
  },
  {
    title: 'EPDK Lisans Sahipleri',
    desc: 'Petrol Piyasası Kanunu, Sıvılaştırılmış Petrol Gazları (LPG) Piyasası Kanunu ve Doğal Gaz Piyasası Kanunu kapsamında GİB tarafından belirlenmiş lisanslara (bayilik dahil) sahip firmalar.',
  },
  {
    title: 'ÖTV Kapsamındaki Ürünler',
    desc: 'Özel Tüketim Vergisi Kanununa ekli (I) sayılı liste (akaryakıt, madeni yağlar) veya (III) sayılı listedeki (alkol, tütün ürünleri) malları imal, ithal ya da distribütörlüğünü yapanlar.',
  },
  {
    title: 'Madencilik Faaliyetleri',
    desc: 'Maden arama, işletme ruhsatına sahip olan veya doğrudan maden üretimi gerçekleştiren mükellefler.',
  },
  {
    title: 'Şeker Üreticileri',
    desc: 'Şeker Kanununda yer alan şeker türlerinin imalatını yapan işletmeler.',
  },
  {
    title: 'Gübre Takip Sistemi (GTS)',
    desc: 'Tarımsal amaçlı kullanılan gübrelerin üretim, ithalat ve dağıtım süreçlerini yöneten mükellefler.',
  },
  {
    title: 'Hal Kayıt Sistemi (HKS)',
    desc: 'Sebze ve meyve ticareti yapan tüccar, komisyoncu ve aracılar.',
  },
] as const;

const TRANSITION_CONDITIONS = [
  'e-Fatura uygulamasına kayıtlı olması,',
  'ilgili hesap döneminde belirlenen brüt satış hasılatı sınırını aşması,',
  'mevzuatta özel olarak belirtilen sektör veya faaliyet alanlarından birinde bulunması',
] as const;

export function EirsaliyeGuideContent() {
  return (
    <div className="space-y-8">
      {/* 1. e-İrsaliye Nedir? & Avantajları */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-İrsaliye Nedir?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-İrsaliye, bir malın satıcıdan alıcıya taşınması sürecinde düzenlenen sevk irsaliyesinin
            dijital versiyonudur. Gelir İdaresi Başkanlığı (GİB) tarafından belirlenen standartlara
            uygun olarak oluşturulan e-İrsaliye, elektronik ortamda düzenlenir, gönderilir, saklanır
            ve gerektiğinde ibraz edilir. Böylece kâğıt irsaliye ihtiyacı ortadan kalkar, işlemler
            daha hızlı, güvenli ve izlenebilir hale gelir.
          </p>
        </div>

        <div className="pt-4 border-t border-[#e2e0ff] space-y-4">
          <div className="space-y-1.5">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
              e-İrsaliye’nin İşletmelere Sağladığı Avantajlar
            </h4>
            <p className="text-sm leading-relaxed text-slate-700">
              e-İrsaliye, işletmelere sevkiyat süreçlerinde hız, güvenlik ve verimlilik kazandıran
              dijital bir çözümdür. Geleneksel kâğıt irsaliyelerin yerini alan elektronik irsaliye
              sistemi, iş yükünü azaltırken aynı zamanda mevzuata tam uyum sağlar. e-İrsaliye’nin
              işletmelere sağladığı başlıca avantajlar şunlardır:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {EIRSALIYE_ADVANTAGES.map((item) => (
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
        </div>
      </article>

      {/* 2. Neden TALLSOFT e-İrsaliye? */}
      <article className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            TALLSOFT Ayrıcalıkları
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            Neden TALLSOFT e-İrsaliye?
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {WHY_TALLSOFT_EIRSALIYE.map((card) => (
            <div
              key={card.title}
              className="rounded-xl bg-white border border-[#e2e0ff] hover:border-[#c4c1ff] p-4 sm:p-5 transition-colors space-y-2"
            >
              <h4 className="font-display text-sm sm:text-[15px] font-bold text-[#161433]">
                {card.title}
              </h4>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* 3. e-İrsaliye Ne Demek? & Bilmeniz Gerekenler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article className="rounded-xl border border-[#e2e0ff] bg-[#f8f7ff] p-5 space-y-2.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-İrsaliye Ne Demek?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-İrsaliye, kâğıt ortamda düzenlenen &quot;sevk irsaliyesi&quot; ile aynı hukuki
            niteliklere sahip olan, ancak elektronik ortamda oluşturulan, iletilen ve muhafaza
            edilen dijital bir belgedir. Gelir İdaresi Başkanlığı (GİB) tarafından yönetilen bu
            sistem, mal hareketlerinin dijital olarak izlenmesini sağlar.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-[#f8f7ff] p-5 space-y-2.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-İrsaliye Hakkında Bilmeniz Gerekenler
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#161433]">Zorunluluk Durumu:</strong> GİB tarafından
                belirlenen ciro limitlerini aşan veya belirli sektörlerde (ÖTV kapsamındaki mallar,
                demir-çelik, madencilik vb.) faaliyet gösteren firmaların e-İrsaliye uygulamasına
                geçmesi yasal bir zorunluluktur.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#161433]">Hukuki Geçerlilik:</strong> Kâğıt irsaliye ile
                aralarında hukuki açıdan hiçbir fark yoktur. Malın sevkiyatı sırasında dijital
                ortamda düzenlenip alıcıya ulaştırılması gerekir.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#161433]">Taşıma Sırasındaki Durum:</strong> Sevkiyat
                sırasında araçta e-İrsaliyenin kâğıt çıktısının bulunması zorunlu değildir. Maliye
                denetimlerinde, belgenin dijital ortamda (tablet, telefon veya karekod üzerinden)
                gösterilmesi yeterlidir. Ancak isteğe bağlı olarak kâğıt çıktısı da taşınabilir.
              </span>
            </li>
          </ul>
        </article>
      </div>

      {/* 4. 2026 ve 2027 e-İrsaliye Zorunluluğu ve Geçiş Limitleri */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-6">
        <div className="space-y-3 pb-4 border-b border-[#e2e0ff]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            2026 – 2027 Mevzuat &amp; Geçiş Takvimi
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            2026 yılında e-İrsaliye uygulamasına geçiş zorunluluğu bulunan mükellefler kimlerdir?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            2026 yılında e-İrsaliye uygulamasına zorunlu geçiş yapacak mükellef grupları ve geçiş
            süreleri aşağıdaki gibidir:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-700">
            {MANDATORY_2026_GROUPS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 pb-4 border-b border-[#e2e0ff]">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            e-İrsaliye Zorunluluğu Nedir? e-İrsaliye Zorunluluğu 2027&apos;de Nedir?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-İrsaliye zorunluluğu, mevzuatta belirlenen şartları sağlayan mükelleflerin kağıt sevk
            irsaliyesi yerine elektronik irsaliye kullanmasını ifade eder. Zorunluluk; belirli ciro
            kriterleri, e-Fatura mükellefiyeti ve bazı sektör veya faaliyet alanları üzerinden
            belirlenebilir. Kapsama giren işletmelerin belirlenen tarihten itibaren sevk
            irsaliyelerini e-İrsaliye olarak düzenlemeleri ve ilgili e-İrsaliye süreçlerini
            mevzuata uygun şekilde yürütmeleri gerekir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            2027 yılında e-İrsaliye zorunluluğunda önemli geçişlerden biri{' '}
            <strong className="text-[#161433]">1 Temmuz 2027</strong> tarihidir. 2026 hesap
            döneminde brüt satış hasılatı 10 milyon TL ve üzerinde olan ve e-Fatura uygulamasına
            kayıtlı bulunan mükellefler 1 Temmuz 2027 itibarıyla e-İrsaliye uygulamasına geçmek
            zorundadır. Ayrıca İDİS kapsamındaki belirli mükellefler ile demir ve çelik sektöründe
            belirli faaliyetleri gerçekleştiren işletmeler için de ayrı e-İrsaliye geçiş
            yükümlülükleri bulunmaktadır.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              e-İrsaliye Kimler İçin Zorunlu? 2027 Yılı Güncel Geçiş Limitleri ve Takvimi
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Dijital dönüşümün lojistik süreçlerdeki en güçlü ayağı olan e-İrsaliye, ticari mal
              hareketlerini anlık ve şeffaf bir şekilde Gelir İdaresi Başkanlığı (GİB) sistemine
              taşımaktadır. GİB mevzuatlarına göre ciro limitlerinin kademeli olarak düşürülmesi,
              her geçen yıl daha fazla işletmeyi bu kapsama dahil ediyor.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Peki, 2027 yılında e-İrsaliye kimler için zorunlu olacak? 2026 yılı hesap
              dönemlerindeki faaliyetleriniz doğrultusunda 1 Temmuz 2027 itibarıyla e-İrsaliye
              sistemine geçmesi gereken işletmeler ve yasal zorunluluk şartları nelerdir? İşte
              e-Dönüşüm dünyasından en güncel rehberimiz:
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              1. 2027 Yılı e-İrsaliye Ciro Geçiş Limiti Nedir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              GİB&apos;in yürürlükteki Vergi Usul Kanunu genel tebliğleri doğrultusunda, e-Fatura
              uygulamasına kayıtlı olan firmaların e-İrsaliye geçiş şartları ciro bazlı takip
              edilmektedir:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">10 Milyon TL Sınırı:</strong> 2026 hesap
                  döneminde brüt satış hasılatı 10 Milyon TL ve üzeri olan tüm e-Fatura mükellefi
                  işletmelerin en geç 1 Temmuz 2027 tarihine kadar e-İrsaliye uygulamasına geçmesi
                  yasal bir zorunluluktur.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">İDİS Kapsamı:</strong> 509 Sıra No.lu VUK
                  Genel Tebliği’nde yapılan güncellemeler uyarınca, İDİS kapsamına giren ve 2024 ve
                  müteakip hesap dönemlerinde brüt satış hasılatı 1 Milyon TL ve üzeri olan
                  mükelleflerin e-İrsaliye uygulamasına dahil olması zorunludur.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-3">
            <div className="space-y-1.5">
              <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                2. Ciro Şartı Aranmaksızın 2027&apos;de e-İrsaliyeye Geçmesi Gereken Sektörler
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                Maliye Bakanlığı, bazı sektör gruplarında yıllık brüt satış hasılatına (ciroya)
                bakılmaksızın tüm firmaların e-İrsaliye kullanmasını şart koşmaktadır. Aşağıdaki
                alanlarda faaliyet gösteren işletmeler, 2027 yılında da ciroları kaç olursa olsun
                doğrudan sisteme dahil olmak zorundadır:
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MANDATORY_SECTORS_2027.map((sector) => (
                <div
                  key={sector.title}
                  className="rounded-lg bg-white border border-[#e2e0ff] p-3.5 flex items-start gap-2"
                >
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    <strong className="text-[#161433]">{sector.title}:</strong> {sector.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
              <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                e-Fatura Kullanıcısı Olup Cirosu Yetmeyenler e-İrsaliye Kesebilir mi?
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                Kullanıcıların Google üzerinde en sık arattığı sorulardan biri de isteğe bağlı
                geçiştir. e-Fatura kullanan ancak 2026 yılı cirosu 10 Milyon TL&apos;nin altında
                kalan veya zorunlu sektörlerde yer almayan işletmeler, operasyonel hız ve kağıt
                masrafından tasarruf etmek adına gönüllü (isteğe bağlı) olarak e-İrsaliye sistemine
                diledikleri an geçebilirler.
              </p>
            </div>

            <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
              <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                2027 e-İrsaliye Yükümlülüğüne Uymamanın Cezası Nedir?
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                Zorunluluk sınırlarına girdiği halde 1 Temmuz 2027&apos;ye kadar geçiş işlemlerini
                tamamlamayan ya da sevkiyatlar sırasında dijital belge yerine kâğıt sevk irsaliyesi
                düzenleyen firmalar için Vergi Usul Kanunu uyarınca her bir belge başına ciddi özel
                usulsüzlük cezaları kesilmektedir. Yasal süreçlerinizi riske atmamak adına
                entegrasyon hazırlıklarınızı son aylara bırakmamanız önem arz eder.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              TALLSOFT e-İrsaliye Çözümleriyle 2027 Geçişine Şimdiden Hazırlanın!
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Mevzuat takibini sizin adınıza yapan, ERP ve muhasebe sistemlerinizle kusursuz bir
              şekilde konuşan TALLSOFT e-İrsaliye Çözümleri sayesinde lojistik operasyonlarınızı
              kesintisiz yönetin. Araç, plaka, şoför ve sevk saati gibi yasal tüm alanları saniyeler
              içinde doldurabilir, maliyetlerinizi düşürürken operasyonel hızınızı maksimuma
              çıkarabilirsiniz.
            </p>
          </div>
        </div>
      </article>

      {/* 5. İDİS Kapsamında e-İrsaliye Dönemi */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            İnşaat Demiri İzleme Sistemi (İDİS)
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            İnşaat Sektöründe Dijital Takip: İDİS Kapsamında e-İrsaliye Dönemi
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Türkiye inşaat sektöründe vergi güvenliğini sağlamak, kayıt dışı ekonomiyle mücadele
            etmek ve malzeme kalitesini izlemek amacıyla Darphane ve Damga Matbaası Genel Müdürlüğü
            tarafından İnşaat Demiri İzleme Sistemi (İDİS) hayata geçirilmiştir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            509 Sıra No.lu VUK Genel Tebliği’nde yapılan güncellemeler uyarınca, İDİS kapsamına
            giren ve 2024 ve müteakip hesap dönemlerinde brüt satış hasılatı 1 Milyon TL ve üzeri
            olan mükelleflerin e-İrsaliye uygulamasına dahil olması zorunludur.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            İDİS Kapsamında e-İrsaliye Düzenlerken Dikkat Edilmesi Gerekenler:
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">
                Özel Belge Senaryosu
              </h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                İDİS kapsamında yapılacak inşaat demiri teslimleri için hazırlanan sevk
                belgelerinde, standart taslaklar yerine doğrudan &quot;e-İrsaliye İDİS&quot;
                senaryosu seçilmelidir.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">
                Sevkiyat Numarası (Zorunlu)
              </h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                Sistem üzerinden Darphane&apos;ye bildirimi yapılan her bir gönderi için üretilen,
                SE- koduyla başlayan 10 karakterli benzersiz &quot;Sevkiyat Numarası&quot; belgenin
                genel bilgi alanına hatasız işlenmelidir.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">Etiket Numarası</h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                Sevk edilen inşaat demiri bağlarının üzerinde yer alan ve ürünün kimliği
                niteliğindeki &quot;Etiket Numarası&quot; bilgileri, e-İrsaliye içerisindeki kalem
                (ürün) satırlarına tek tek eklenmelidir. Bu iki kritik veri girilmeden İDİS
                irsaliyelerinin GİB üzerinden onaylanması teknik olarak mümkün değildir.
              </p>
            </div>
          </div>
          <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#4c45b3]">
            TALLSOFT e-İrsaliye paneli, Gelir İdaresi Başkanlığı&apos;nın güncel İDİS teknik
            kılavuzlarıyla %100 entegre çalışarak inşaat demiri sevkiyatlarınızı mevzuata tam
            uyumlu, hızlı ve hatasız bir şekilde yönetmenizi sağlar.
          </p>
        </div>
      </article>

      {/* 6. Geçiş Şartları, e-Fatura İlişkisi ve Ciro Sınırları */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2.5">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-İrsaliye Geçiş Şartları Nelerdir?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-İrsaliyeye geçiş şartları mükellefin faaliyet alanına, e-Fatura kayıt durumuna ve
            ilgili mevzuatta belirtilen hasılat kriterlerine göre değişebilir. Genel olarak
            işletmenin;
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            {TRANSITION_CONDITIONS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            gibi kriterler değerlendirilir. Bazı sektörlerde ise cirodan bağımsız olarak e-İrsaliye
            zorunluluğu doğabilir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-İrsaliye geçiş tarihi, işletmenin hangi zorunluluk kapsamında olduğuna göre
            değişebilir. 2027 yılı için önemli tarihlerden biri 1 Temmuz 2027&apos;dir. 2026 hesap
            döneminde 10 milyon TL ve üzerinde brüt satış hasılatı bulunan e-Fatura mükellefleri bu
            tarihten itibaren e-İrsaliye kullanmakla yükümlüdür. Bazı sektör ve faaliyet gruplarında
            ise şartların oluşmasını takip eden mevzuatta belirtilen süreler uygulanabilir.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-3">
          <div className="space-y-2">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
              e-İrsaliye Ciro Sınırı Nedir?
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-İrsaliye zorunluluğunda önemli kriterlerden biri brüt satış hasılatıdır. 2027 yılı
              açısından e-Fatura uygulamasına kayıtlı olup 2026 hesap döneminde brüt satış hasılatı
              veya satışları ile gayrisafi iş hasılatı 10 milyon TL ve üzerinde olan mükellefler
              için e-İrsaliye zorunluluğu bulunmaktadır. Ancak yalnızca ciro kriterine bakılmamalıdır.
              Bazı sektör ve faaliyet gruplarında farklı zorunluluklar söz konusu olabilir.
            </p>
          </div>

          <div className="pt-3 border-t border-[#e2e0ff] space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              10 Milyon TL e-İrsaliye Zorunluluğu Nedir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              10 milyon TL sınırı, belirli e-Fatura mükelleflerinin e-İrsaliye uygulamasına
              geçişinde kullanılan önemli hasılat kriterlerinden biridir. 2026 hesap döneminde brüt
              satış hasılatı veya satışları ile gayrisafi iş hasılatı 10 milyon TL ve üzerinde olan
              e-Fatura mükellefleri, 1 Temmuz 2027 itibarıyla e-İrsaliye uygulamasına geçmek
              zorundadır.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Burada önemli nokta, 10 milyon TL sınırının tek başına bütün işletmeler için genel bir
              e-İrsaliye kuralı olarak değerlendirilmemesidir. İDİS, demir-çelik ve mevzuatta ayrıca
              belirtilen diğer faaliyet alanlarında farklı geçiş hükümleri bulunabilir.
            </p>
          </div>
        </article>
      </div>

      {/* 7. e-İrsaliye e-Fatura ile Birlikte mi Alınır? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            e-İrsaliye e-Fatura ile Birlikte mi Alınır?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            İşletmelerini dijital dönüştürme sürecine giren firmaların en çok merak ettiği
            sorulardan biri de e-irsaliye e-fatura ile birlikte mi alınır sorusudur. Yasal
            mevzuatlar ve teknik gereksinimler göz önüne alındığında, bu iki belgenin tedarik
            edilmesi ve yasal zorunluluk kapsamları birbirinden farklılık gösterir. İşte iki sistem
            arasındaki ilişki ve bilinmesi gereken kritik detaylar:
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-İrsaliye Almak İçin e-Fatura Kullanıcısı Olmak Zorunlu mu?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Evet, yasal olarak zorunludur. Gelir İdaresi Başkanlığı (GİB) mevzuatlarına göre, bir
              işletmenin e-İrsaliye sistemine dahil olabilmesi (başvuru yapabilmesi) için öncelikle
              e-Fatura uygulamasına kayıtlı olması gerekir. e-Fatura kullanıcısı olmayan bir firma,
              doğrudan e-İrsaliye sistemine geçiş yapamaz.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              İkisini Aynı Anda mı Satın Almalısınız?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Eğer halihazırda e-Fatura kullanıcısıysanız, e-İrsaliye sistemini sonradan tek başına
              alabilir ve mevcut altyapınıza dahil edebilirsiniz. Ancak e-Dönüşüm sistemine yeni
              geçiş yapacak bir firmaysanız; zaman kaybetmemek, kurulum süreçlerini tek seferde
              tamamlamak ve maliyet avantajı yakalamak adına e-Fatura ve e-İrsaliye modüllerini
              birlikte almak en mantıklı ve operasyonel olarak en verimli yöntemdir.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            e-Fatura ve e-İrsaliye Birlikte Kullanımının Avantajları
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">
                Tek Tıkla Faturayı İrsaliyeye Dönüştürme
              </h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                İki sistem entegre çalıştığında, kestiğiniz bir e-Faturayı saniyeler içinde
                e-İrsaliyeye dönüştürebilir veya tam tersi şekilde irsaliye verilerinden otomatik
                fatura üretebilirsiniz. Bu sayede iki ayrı ekrana veri girme yükünden kurtulursunuz.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">
                Hata Payının Azalması
              </h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                Ürün miktarları, alıcı bilgileri ve vergi detayları iki belgede de otomatik
                eşleşeceği için manuel giriş hatalarının önüne geçilir.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1.5">
              <h5 className="font-display text-sm font-bold text-[#161433]">Maliyet Yönetimi</h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                TALLSOFT bünyesinde e-Fatura ve e-İrsaliye süreçlerinizi tek bir panelden yöneterek
                kontör harcamalarınızı ve bütçenizi çok daha şeffaf bir şekilde takip edebilirsiniz.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 sm:p-5 space-y-2">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Geçiş Sürecini TALLSOFT Uzmanlarına Bırakın!
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Şirketinizin yasal olarak e-İrsaliye geçiş limitlerine takılıp takılmadığından emin
            değilseniz veya mevcut ticari yazılımınıza e-Belge sistemlerini entegre etmek
            istiyorsanız, tüm bu teknik süreçleri TALLSOFT uzmanları sizin adınıza baştan sona
            yönetir.
          </p>
          <p className="text-xs sm:text-sm font-semibold text-[#4c45b3]">
            Siz de lojistik ve finans süreçlerinizi tek merkezden, mevzuata tam uyumlu ve güvenle
            yönetmek için hemen TALLSOFT ile iletişime geçebilirsiniz.
          </p>
        </div>
      </article>
    </div>
  );
}
