import { Check } from 'lucide-react';

const EMUSTAHSIL_FUNCTIONS = [
  {
    title: 'Yasal Ticareti Belgeler',
    description:
      'Vergi mükellefi olmayan çiftçilerin sattığı ürünlerin faturalandırılamaması sorununu ortadan kaldırır. Tüccarın yaptığı alımı yasal olarak belgelemesini sağlar.',
  },
  {
    title: 'Maliyetleri ve Zamandan Tasarruf Sağlar',
    description:
      'Kâğıt makbuz basımı, arşivlenmesi, kargolanması ve fiziksel olarak saklanması gibi operasyonel maliyetleri sıfıra indirir.',
  },
  {
    title: 'Hızlı ve Hatasız Veri Girişi',
    description:
      'Dijital sistem üzerinden karmaşık hesaplamaları otomatik olarak yaparak insan hatasını minimum seviyeye indirir.',
  },
  {
    title: 'Güvenli Arşivleme',
    description:
      'Gelişmiş veri merkezlerinde 10 yıl boyunca güvenle saklanır. Yangın, kaybolma veya yırtılma gibi riskler tarih olur.',
  },
  {
    title: 'Çevre Dostudur',
    description:
      'Kâğıt tüketimini azaltarak binlerce ağacın kesilmesini önler ve tarım sektörünün doğasına yakışır bir yeşil dönüşüm destekçisidir.',
  },
  {
    title: 'Hızlı Denetim ve Raporlama',
    description:
      'GİB’e yapılması gereken anlık veya dönemsel raporlamalar sistem üzerinden otomatik olarak iletilir. Muhasebe süreçleriniz hız kazanır.',
  },
] as const;

const RECIPIENT_CRITERIA = [
  'Defter tutmayan ve esnaf muaflığından yararlanan bir üretici olması.',
  'Tarımsal ya da hayvansal ürünleri (sebze, meyve, tahıl, canlı hayvan, süt, yumurta, bal vb.) bizzat üreten kişi olması.',
  'Kritik İstisna: Eğer ürünü satın aldığınız çiftçi gerçek usulde vergi mükellefi ise (yani kendi ticari defteri ve fatura kesme yetkisi varsa), ona e-Müstahsil Makbuzu kesilemez. Bu durumda çiftçinin size fatura (veya e-Fatura) kesmesi zorunludur.',
] as const;

const ISSUER_LIST = [
  'Çiftçiden doğrudan ham madde veya ürün tedarik eden fabrikalar ve sanayi kuruluşları.',
  'Hal Kayıt Sisteminde faaliyet gösteren komisyoncular ve tüccarlar.',
  'Gıda toptancıları ve tarımsal alım yapan kooperatifler ile birlikler.',
  'Ticari defter tutan ve başka bir çiftçiden ürün alan tarım işletmeleri.',
] as const;

const GIB_PORTAL_STEPS = [
  'GİB e-Belge Başvuru Platformu adresine giriş yapılır.',
  'Açılan ekranda ilgili şirket bilgileri doldurulur ve "Yöntem" kısmından GİB Portal seçeneği işaretlenir.',
  'Bilgisayara takılı olan Mali Mühür veya e-İmza kartı aracılığıyla başvuru formu dijital olarak imzalanarak GİB onayına gönderilir.',
] as const;

const INTEGRATOR_STEPS = [
  'GİB tarafından yetkilendirilmiş bir özel entegratör seçilir.',
  'Mali mührünüz veya e-imzanız bilgisayara takılıyken, entegratörün aktivasyon ekranı üzerinden geçiş onayı dijital olarak imzalanır.',
  'GİB sistemine "Özel Entegratör Yöntemiyle Kullanılacaktır" bildirimi yazılım üzerinden otomatik olarak iletilir ve başvuru evrak yükü olmadan anında tamamlanır.',
] as const;

const COMPARISON_TABLE_ROWS = [
  {
    feature: 'Düzenlenme Ortamı',
    traditional:
      'Matbaadan veya noterden alınan kâğıt koçan üzerine elle veya daktilo ile yazılır.',
    digital:
      'Bilgisayar, tablet veya cep telefonu üzerinden dijital ortamda saniyeler içinde oluşturulur.',
  },
  {
    feature: 'GİB’e Raporlama',
    traditional:
      'GİB’e anlık veya günlük bir raporlama mekanizması yoktur, bilgiler beyanname dönemlerinde toplu iletilir.',
    digital:
      'Düzenlenen belgeler, gün içerisinde otomatik olarak Gelir İdaresi Başkanlığına (GİB) raporlanır.',
  },
  {
    feature: 'Hata Riski',
    traditional:
      'Stopaj, fon ve Bağ-Kur kesintileri manuel (elle) hesaplandığı için insani hata riski yüksektir.',
    digital:
      'Tüm kesintiler, vergiler ve net ödenecek tutarlar sistem tarafından otomatik ve hatasız hesaplanır.',
  },
  {
    feature: 'Arşivleme ve Saklama',
    traditional:
      'Fiziksel klasörlerde, dosya dolaplarında kaybolma, yırtılma ve yangın riskine açık şekilde saklanır.',
    digital:
      'Güvenli bulut sunucularında, siber tehditlere karşı korunaklı şekilde dijital olarak arşivlenir.',
  },
  {
    feature: 'Operasyonel Maliyet',
    traditional:
      'Koçan basım, kargo, noter tasdiki ve fiziksel arşiv odası gibi yüksek maliyetleri vardır.',
    digital:
      'Kâğıt ve baskı masraflarını neredeyse sıfıra indirerek çok ciddi bir maliyet tasarrufu sağlar.',
  },
  {
    feature: 'Doğrulama ve İmza',
    traditional:
      'Her iki tarafın da kâğıt nüsha üzerine mutlaka ıslak imza atması zorunludur.',
    digital:
      'Islak imza yerine, çiftçinin cep telefonuna gönderilen SMS onay kodu ile dijital olarak da yasal doğrulama yapılabilir.',
  },
] as const;

export function EmustahsilGuideContent() {
  return (
    <div className="space-y-8">
      {/* 1. Temel İşlevler & Avantajlar */}
      <article className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            e-MM Avantajları ve İşlevleri
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Müstahsil Makbuzu Ne İşe Yarar?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-Müstahsil Makbuzu, hem ürünü alan tüccar hem de ürünü satan çiftçi için ticari ve
            yasal süreçleri kolaylaştıran pek çok avantaja sahiptir. Temel olarak şu işlevleri
            yerine getirir:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMUSTAHSIL_FUNCTIONS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white border border-[#e2e0ff] hover:border-[#c4c1ff] p-4 sm:p-5 transition-colors space-y-2"
            >
              <h4 className="font-display text-sm sm:text-[15px] font-bold text-[#161433]">
                {item.title}
              </h4>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 sm:p-5 space-y-1.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Operasyonel Yüklerinizden TALLSOFT ile Kurtulun!
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Dilediğiniz yerden, cep telefonunuzdan veya tabletinizden bile kolayca makbuz
            kesebileceğinizi biliyor muydunuz? TALLSOFT e-MM altyapısı sayesinde, internetin olduğu
            her yerden hem zamandan hem de nakitten tasarruf edebilirsiniz.
          </p>
        </div>
      </article>

      {/* 2. Zorunluluk & Kimler Kullanmak Zorunda? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            509 Sıra No.lu VUK Genel Tebliği
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Müstahsil Makbuzu Zorunlu mu? e-Müstahsil Makbuzu Kimler Kullanmak Zorunda?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-Müstahsil Makbuzu (e-MM) kullanımı, Gelir İdaresi Başkanlığı (GİB) tarafından
            yayımlanan 509 Sıra No.lu Vergi Usul Kanunu (VUK) Genel Tebliği ile yasal bir çerçeveye
            oturtulmuştur. Bu düzenleme kapsamında e-MM, her işletme için isteğe bağlı bir uygulama
            olmayıp, yasal ve sektörel kriterleri karşılayan belirli mükellefler için kullanılması
            zorunlu bir dijital belgedir. e-Müstahsil Makbuzu uygulamasına dahil olmak ve bu belgeyi
            dijital ortamda düzenlemek zorunda olan mükellef grupları şunlardır:
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">01</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Fatura Kullanan ve Çiftçiden Ürün Alan Herkes
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Eğer bir işletme e-Fatura kullanıcısıysa ve aynı zamanda vergi mükellefi olmayan
              çiftçilerden ürün satın alıyorsa, e-Müstahsil Makbuzu (e-MM) kullanmak zorundadır.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Yani kural çok basittir: Sistemde zaten e-Fatura mükellefiyseniz ve ticaretiniz gereği
              müstahsil makbuzu kesmeniz gerekiyorsa, bu makbuzu kâğıt olarak kesemezsiniz; zorunlu
              olarak elektronik ortamda (e-MM olarak) düzenlemeniz gerekir.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">02</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Hal Kayıt Sistemine (HKS) Bildirim Yapan Komisyoncu ve Tüccarlar
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Sebze ve meyve ticaretinin kayıt altına alınması amacıyla, Hal Kayıt Sistemi&apos;ne
              (HKS) bildirim yapma yükümlülüğü bulunan, komisyoncu veya tüccar olarak yaş
              sebze-meyve ticaretiyle uğraşan tüm mükelleflerin e-Müstahsil Makbuzu kullanması
              zorunludur. Bu sektördeki mükellefler aynı zamanda süreç bütünlüğü açısından e-Fatura,
              e-Arşiv Fatura, e-İrsaliye ve e-Defter uygulamalarına da eş zamanlı olarak dahil
              olmaktadır.
            </p>
          </div>
        </div>
      </article>

      {/* 3. Kimler İçin ve Kimin Tarafından Düzenlenir? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Müstahsil Makbuzu Kimler İçin ve Kimin Tarafından Düzenlenir?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            Tarımsal ve hayvansal ürün alım satımlarında belge düzeni, alışılagelmiş fatura
            sürecinden farklı işler. Gelir İdaresi Başkanlığı (GİB) mevzuatına göre, satıcı taraf
            (çiftçi) vergi mükellefi olmadığı için fatura kesemez. Bu nedenle yasal belgeyi
            düzenleme yükümlülüğü ürünü satın alan tarafa aittir.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Müstahsil Makbuzu Kimlere Kesilir? (Muhatap Kimdir?)
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-Müstahsil Makbuzu (e-MM), gerçek usulde vergi mükellefi olmayan çiftçilere,
              üreticilere ve köylülere kesilir. Bir belgenin e-MM olarak düzenlenebilmesi için ürün
              satan kişinin şu özelliklere sahip olması gerekir:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
              {RECIPIENT_CRITERIA.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Müstahsil Makbuzu Kim Keser? (Düzenleyen Kimdir?)
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-Müstahsil Makbuzu, vergi mükellefi olmayan çiftçilerden ürün satın alan birinci ve
              ikinci sınıf tüccarlar, defter tutan çiftçiler ve toptancılar tarafından kesilir.
              e-MM&apos;yi düzenlemekle yükümlü olanlar:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
              {ISSUER_LIST.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-1 text-xs sm:text-sm font-medium text-[#161433]">
              Kısaca; parayı ödeyen ve ürünü alan &quot;defter tutan işletme&quot; makbuzu keser,
              ürünü satan &quot;vergisiz çiftçi&quot; ise makbuzu imzalar ve parasını alır.
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-[#4c45b3] bg-[#f0efff]/80 border border-[#d3d0ff] rounded-xl p-4">
          TALLSOFT olarak tarımsal ticaretinizdeki bu hassas dengeleri çok iyi biliyoruz. Alıcı ve
          satıcı arasındaki süreçleri yasal mevzuata tam uyumlu, akıllı altyapımızla
          kolaylaştırıyoruz. Cep telefonunuzdan dahi saniyeler içinde e-MM düzenlemek ve hatasız
          ticaret yapmak için TALLSOFT entegrasyon çözümlerini tercih edebilirsiniz.
        </p>
      </article>

      {/* 4. Başvuru Nasıl Yapılır? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            Başvuru Süreci ve Yöntemleri
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Müstahsil Makbuzu Başvurusu Nasıl Yapılır?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-Müstahsil Makbuzu (e-MM) başvurusu, yasal mevzuat gereğince Gelir İdaresi Başkanlığı
            (GİB) standartlarına uygun olarak dijital ortamda tamamlanması gereken resmi bir
            süreçtir. Başvuru işlemlerine başlayabilmek için işletmelerin öncelikle yasal kimlik
            doğrulama araçlarına sahip olması zorunludur.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Başvuru Öncesi Hazırlık: İlk Adım Nedir?
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Sisteme kayıt olmadan önce yasal olarak elektronik imza sertifikasının temin edilmiş
            olması gerekir:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3.5 text-xs sm:text-sm text-slate-700">
              <strong className="text-[#161433]">Tüzel Kişiler (Şirketler):</strong> Kamu
              Sertifikasyon Merkezi (Kamu SM) üzerinden Mali Mühür başvurusu yapmalıdır.
            </div>
            <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3.5 text-xs sm:text-sm text-slate-700">
              <strong className="text-[#161433]">Gerçek Kişiler (Şahıs Şirketleri):</strong> Mali
              mühür alabilecekleri gibi, kendilerine ait e-İmza (Elektronik İmza) ile de başvuru
              yapabilirler.
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
              e-Müstahsil Makbuzu GİB Başvurusu Nasıl Yapılır? (Yöntemler)
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Mali mühür veya e-İmza tedarik edildikten sonra, Gelir İdaresi Başkanlığı mevzuatına
              uygun olarak e-MM uygulamasına geçmek için 3 temel yöntem bulunur:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
              <p className="font-mono text-xs font-semibold text-[#564fcc]">Yöntem 1</p>
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                GİB Portal Yöntemi (Doğrudan Başvuru)
              </h5>
              <p className="text-xs leading-relaxed text-slate-600">
                Küçük hacimli alımlar yapan ve makbuzlarını Gelir İdaresi Başkanlığının ücretsiz
                sunduğu tarayıcı ekranı üzerinden manuel kesmek isteyen mükellefler için uygundur.
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                {GIB_PORTAL_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <Check
                      className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-white border border-[#c4c1ff] p-4 sm:p-5 space-y-2.5">
              <p className="font-mono text-xs font-semibold text-[#564fcc]">
                Yöntem 2 · Önerilen ve En Pratik Yol
              </p>
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                Özel Entegratör Yöntemi
              </h5>
              <p className="text-xs leading-relaxed text-slate-600">
                Mevzuatı takip etmekle uğraşmak istemeyen, sistemi muhasebe programıyla entegre
                çalıştırmak ve makbuz kesme süreçlerini hızlandırmak isteyen mükelleflerin tercih
                ettiği yöntemdir.
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                {INTEGRATOR_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <Check
                      className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
              <p className="font-mono text-xs font-semibold text-[#564fcc]">Yöntem 3</p>
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                Doğrudan Entegrasyon Yöntemi
              </h5>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                İşletmenin kendi bilgi işlem (BT) altyapısını direkt olarak GİB sistemlerine
                bağlaması sürecidir. Sürekli açık kalması gereken sunucu altyapısı ve zorlu test
                sertifikasyon süreçleri gerektirdiği için yalnızca çok büyük ölçekli ve özel bilgi
                işlem merkezine sahip firmalar tarafından tercih edilir.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 sm:p-5 space-y-1.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            TALLSOFT ile e-MM Başvurusu Çok Daha Kolay!
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            GİB başvuru ekranlarındaki karmaşık adımlarla zaman kaybetmek istemiyorsanız, süreci
            baştan sona sizin adınıza yönetiyoruz. TALLSOFT olarak; yasal süreçlerinizi, GİB
            bildirimlerinizi ve sistem aktivasyonunuzu uzman ekiplerimiz aracılığıyla uzaktan
            bağlantı desteği sunarak dakikalar içinde tamamlıyoruz.
          </p>
        </div>
      </article>

      {/* 5. Geçiş Süreci ve Yasal Şartlar */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Müstahsil Makbuzu Geçiş Süreci ve Yasal Şartları
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            Tarımsal ticarette kâğıt kullanımını azaltarak tüm süreçleri Gelir İdaresi Başkanlığı
            (GİB) sistemlerine entegre eden e-Müstahsil Makbuzu (e-MM), kademeli bir yasal geçiş
            takvimiyle hayatımıza girmiştir. Bu dijital dönüşüm süreci, belirli ciro limitlerine ve
            sektörel faaliyet alanlarına göre zorunlu kılınmıştır.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Müstahsil Makbuzu Kesme Zorunluluğu Ne Zaman Başladı?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Gelir İdaresi Başkanlığı tarafından yayımlanan 509 Sıra No.lu Vergi Usul Kanunu (VUK)
              Genel Tebliği uyarınca e-Müstahsil Makbuzu uygulaması kademeli olarak zorunlu hale
              gelmiştir:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">1 Ocak 2020:</strong> Sebze ve Meyveler ile
                  Yeterli Arz ve Talep Derinliği Bulunan Diğer Malların Ticaretinin Düzenlenmesi
                  Hakkında Kanun hükümlerine göre, komisyoncu veya tüccar olarak sebze ve meyve
                  ticaretiyle iştigal eden mükellefler için zorunluluk bu tarihte başladı ve geçiş
                  süreci tamamlandı.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">1 Temmuz 2020:</strong> e-Fatura uygulamasına
                  dahil olan ve aynı zamanda gerçek usulde vergiye tabi olmayan çiftçilerden ürün
                  alımı yapan tüm diğer mükellefler için e-Müstahsil Makbuzu kesme zorunluluğu bu
                  tarihten itibaren kalıcı olarak başladı.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Müstahsil Makbuzu Geçiş Şartları Nelerdir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Mevzuata göre, bir işletmenin kâğıt makbuz kullanımını bırakıp e-Müstahsil Makbuzu
              sistemine dahil olmasını gerektiren ana geçiş şartları (kriterleri) şunlardır:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">
                    1. e-Fatura Mükellefi Olmak ve Çiftçiden Ürün Almak:
                  </strong>{' '}
                  İşletmeniz, yıllık brüt satış hasılatı (ciro) limitleri veya kendi isteği
                  doğrultusunda e-Fatura sistemine dahil edilmişse ve faaliyetleriniz gereği vergi
                  mükellefi olmayan üreticilerden alım yapıyorsanız, e-Fatura&apos;ya geçiş süreniz
                  içinde e-MM sistemine de geçmeniz şarttır.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#161433]">
                    2. Hal Kayıt Sistemi&apos;ne (HKS) Bildirim Yükümlülüğü Bulunmak:
                  </strong>{' '}
                  Ciro limitlerine bakılmaksızın, yaş sebze ve meyve ticareti yapan, komisyoncu veya
                  tüccar sıfatıyla HKS sistemine bildirim yapması gereken tüm mükelleflerin sisteme
                  geçiş yapması yasal bir zorunluluktur.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 bg-[#f0efff]/80 border border-[#d3d0ff] rounded-xl p-4">
          TALLSOFT olarak yasal mevzuattaki tüm bu geçiş şartlarını, güncel tarihleri ve GİB
          tebliğlerini sizin adınıza yakından takip ediyoruz. İşletmenizin e-MM geçiş zorunluluğu
          kapsamında olup olmadığını öğrenmek ya da cezai yaptırımlarla karşılaşmadan hızlıca sistem
          aktivasyonunuzu gerçekleştirmek için uzman ekibimizle her zaman iletişime geçebilirsiniz.
          Gelişmiş dijital altyapımız ve kesintisiz mobil kullanım desteğimizle tarımsal
          muhasebenizi güvenle TALLSOFT kalitesine taşıyın.
        </p>
      </article>

      {/* 6. Karşılaştırma Tablosu & Cezalar */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-5">
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            Müstahsil Makbuzu ile e-Müstahsil Makbuzu Arasındaki Fark Nedir?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Kâğıt ortamda düzenlenen geleneksel müstahsil makbuzu ile elektronik ortamda düzenlenen
            e-Müstahsil Makbuzu (e-MM) yasal geçerlilik, şekil şartları ve kapsadığı bilgiler
            açısından tamamen aynı hükümlere sahiptir. Her iki belge de vergi mükellefi olmayan
            çiftçilerden alınan ürünleri kayıt altına almak amacıyla fatura yerine geçen resmi
            vesikalardır. Bununla birlikte, iki belge arasında operasyonel süreçler, saklama
            koşulları, maliyetler ve raporlama yükümlülükleri açısından çok önemli farklar bulunur.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Müstahsil Makbuzu ve e-Müstahsil Makbuzu Karşılaştırma Tablosu
          </h4>
          <div className="overflow-x-auto rounded-xl border border-[#e2e0ff]">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-xs font-semibold text-[#161433]">
                  <th className="py-3 px-4">Özellik / Kriter</th>
                  <th className="py-3 px-4">Geleneksel Müstahsil Makbuzu</th>
                  <th className="py-3 px-4">e-Müstahsil Makbuzu (e-MM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm text-slate-700">
                {COMPARISON_TABLE_ROWS.map((row) => (
                  <tr key={row.feature} className="bg-white hover:bg-[#f8f7ff]/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#161433] whitespace-nowrap align-top">
                      {row.feature}
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed align-top">{row.traditional}</td>
                    <td className="py-3.5 px-4 leading-relaxed align-top font-medium text-[#161433]">
                      {row.digital}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
            Dijitalleşmenin Getirdiği Büyük Kolaylık
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Kâğıt makbuz kullanırken matbaa masraflarıyla uğraşmak, kesintileri hesap makinesiyle
            hesaplayıp hata yapma korkusu yaşamak ve koçanları yıllarca depolarda saklamak
            zorundasınız. e-Müstahsil Makbuzu ise tüm bu iş yükünü minimum seviyeye indirerek tarım
            ticaretini tamamen modernize eder.
          </p>
        </div>

        <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-5 space-y-2.5">
          <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Müstahsil Makbuzu Kesmemenin Cezası Nedir?
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-Müstahsil Makbuzu (e-MM) kesmemek, geç kesmek veya elektronik olarak düzenlenmesi
            gerekirken kâğıt ortamda düzenlemek, 213 sayılı Vergi Usul Kanunu’nun (VUK) 353. maddesi
            uyarınca ağır finansal yaptırımlara tabidir. Devlet, tarımsal ticarette kayıt dışılığı
            önlemek amacıyla bu belgenin usulüne uygun düzenlenmesini sıkı bir şekilde
            denetlemektedir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            2026 yılı yasal düzenlemelerine (VUK 588 Sıra No.lu Genel Tebliği) göre e-Müstahsil
            Makbuzu yükümlülüklerine uymayan mükelleflere özel usulsüzlük cezaları uygulanmaktadır.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-[#161433] bg-white border border-[#d3d0ff] rounded-lg px-3.5 py-2.5">
            <strong>Kâğıt Kesme Cezası:</strong> İşletmeniz e-MM uygulamasına geçmek zorunda olduğu
            halde teknik aksaklıkları bahane ederek kâğıt koçan üzerinden müstahsil makbuzu
            düzenlerse, bu belge hiç düzenlenmemiş sayılır ve yukarıdaki cezai yaptırımlar aynen
            uygulanır.
          </p>
        </div>
      </article>
    </div>
  );
}
