import { Check } from 'lucide-react';

const USAGE_METHODS_TABLE = [
  {
    method: 'GİB Portal',
    idealFor: 'Ayda yalnızca birkaç adet fatura kesen, bütçesi kısıtlı küçük işletmeler.',
    highlights:
      'Tamamen ücretsizdir ancak faturaları 10 yıl saklama yükümlülüğü size aittir; sistem geriye dönük arşivleme yapmaz.',
  },
  {
    method: 'Özel Entegratör',
    idealFor: 'Fatura trafiği yoğun olan, e-ticaret yapan ve muhasebe entegrasyonu isteyenler.',
    highlights:
      'Ücretlidir (Kontör usulü). Faturalarınızı bulutta 10 yıl güvenle saklar, otomatik şablonlar ve kolay arayüz sunar.',
  },
  {
    method: 'Doğrudan Entegrasyon',
    idealFor: 'Kendi bilgi işlem (IT) altyapısına ve çok yüksek fatura hacmine sahip dev şirketler.',
    highlights:
      'Firmanın kendi ERP sistemini doğrudan GİB sunucularına bağlamasını gerektirir, kurulum maliyeti yüksektir.',
  },
] as const;

const LIMIT_500K_GROUPS = [
  'İnternet üzerinden mal veya hizmet satışı yapan mükellefler,',
  'İnternet ortamında ilan yayınlayanlar,',
  'İnternet ortamında reklam hizmeti verenler,',
  'Gayrimenkul alım, satım ve kiralama faaliyetinde bulunanlar,',
  'Motorlu taşıt alım, satım ve kiralama faaliyetinde bulunanlar,',
] as const;

const CHECKLIST_2027 = [
  'Brüt satış hasılatınızı kontrol edin.',
  "Faaliyet alanınızın 500 bin TL'lik özel sınırlar kapsamında olup olmadığını inceleyin.",
  'e-Fatura zorunluluğunuz bulunuyorsa geçiş tarihini kontrol edin.',
  'e-Arşiv Fatura yükümlülüğünüzü ayrıca değerlendirin.',
  "2027'de 3.000 TL sınırına ilişkin değişikliği dikkate alın.",
  'Faturalarınızı elektronik ortamda düzenleyebileceğiniz bir çözüm kullanın.',
] as const;

const INTEGRATOR_CHANGE_ITEMS = [
  'Mevcut muhasebe veya ERP sistemiyle entegrasyon',
  'e-Fatura ve e-Arşiv süreçlerinin kesintisiz devam etmesi',
  'Geçmiş e-Belge kayıtlarına erişim',
  'Kontör ve kullanım ücretleri',
  'Kullanıcı ve yetkilendirme seçenekleri',
  'Teknik destek ve müşteri hizmetleri',
  'API ve entegrasyon ihtiyaçları',
] as const;

export function EfaturaGuideContent() {
  return (
    <div className="pt-6 border-t border-[#e2e0ff] space-y-8">
      {/* 1. Adım Adım e-Fatura Başvuru Rehberi */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-5">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            Başvuru Rehberi
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Fatura Nasıl Alınır? Adım Adım e-Fatura Başvuru Rehberi
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            Dijital dönüşümün en önemli parçalarından biri olan e-fatura sistemi, işletmelerin
            faturalama süreçlerini hızlandırırken maliyetleri de minimuma indiriyor. Peki,
            şirketiniz için e-fatura nasıl alınır ve başvuru sürecinde hangi adımları takip etmeniz
            gerekir?
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            Bu yazıda, e-fatura mükellefi olmak ve dijital fatura kesmeye başlamak için yapılması
            gerekenleri en güncel mevzuat kurallarına göre adım adım derledik.
          </p>
        </div>

        <div className="pt-4 border-t border-[#e2e0ff] space-y-4">
          <div>
            <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
              e-Fatura Başvurusu Nasıl Yapılır? (3 Temel Adım)
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Elektronik fatura uygulamasına geçiş süreci yasal ve teknik birtakım hazırlıklar
              gerektirir. İşletmenizi bu sisteme dahil etmek için şu 3 temel adımı tamamlamalısınız:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                1. Dijital Kimlik Doğrulama: Mali Mühür veya e-İmza Alın
              </h5>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                Sistemde fatura düzenleyebilmeniz ve bu faturaların yasal geçerlilik kazanması için
                kimliğinizi dijital olarak onaylamanız gerekir.
              </p>
              <ul className="space-y-2 pt-1 text-xs sm:text-sm leading-relaxed text-slate-700">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#161433]">
                      Limited ve Anonim Şirketler (Tüzel Kişiler):
                    </strong>{' '}
                    Firmayı temsil eden bir Mali Mühür almak zorundadır. Başvurunuzu TÜBİTAK
                    bünyesindeki Kamu Sertifikasyon Merkezi (Kamu SM) resmi web sitesi üzerinden
                    yapabilirsiniz.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#161433]">Şahıs Firmaları (Gerçek Kişiler):</strong>{' '}
                    Mali mühür alma zorunluluğu yoktur. Kendilerine ait geçerli bir e-İmza
                    (Elektronik İmza) ile de sisteme giriş yapabilirler.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                2. GİB e-Belge Sistemi Üzerinden Başvuru Yapın
              </h5>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                Mali mühür veya e-imza cihazınız bilgisayarınıza takılı ve sürücüleri (driver)
                kurulmuş durumdayken şu adımları izleyin:
              </p>
              <ul className="space-y-2 pt-1 text-xs sm:text-sm leading-relaxed text-slate-700">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Gelir İdaresi Başkanlığı&apos;nın (GİB) resmi e-Belge Portal Başvuru sayfasına
                    giriş yapın.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    &quot;e-Fatura Elektronik Başvuru Formu&quot; alanındaki Vergi Kimlik Numarası
                    (VKN) veya TCKN, adres ve şirket yetkilisi bilgilerini eksiksiz doldurun.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Formu onaylarken, faturalarınızı hangi yöntemle yöneteceğinizi (GİB Portal, Özel
                    Entegratör veya Doğrudan Entegrasyon) seçerek dijital imzanızla başvuruyu
                    tamamlayın.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-3.5">
            <div>
              <h5 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                3. Size En Uygun e-Fatura Yöntemini Seçin
              </h5>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600">
                Başvuru esnasında seçeceğiniz fatura yönetim modelleri, işletmenizin iş yükünü
                doğrudan etkiler. Kendinize en uygun yöntemi seçmek için aşağıdaki karşılaştırma
                tablosuna göz atabilirsiniz:
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#e2e0ff]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-xs font-semibold text-[#161433]">
                    <th className="py-3 px-4">e-Fatura Kullanım Yöntemi</th>
                    <th className="py-3 px-4">Kimler İçin İdeal?</th>
                    <th className="py-3 px-4">Öne Çıkan Özellikleri</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm text-slate-700">
                  {USAGE_METHODS_TABLE.map((row) => (
                    <tr key={row.method} className="bg-white hover:bg-[#f8f7ff]/70 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#161433] whitespace-nowrap align-top">
                        {row.method}
                      </td>
                      <td className="py-3.5 px-4 leading-relaxed align-top">{row.idealFor}</td>
                      <td className="py-3.5 px-4 leading-relaxed align-top">{row.highlights}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </article>

      {/* 2. 2027 e-Fatura ve e-Arşiv Fatura Zorunluluğu */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-white p-5 sm:p-7 space-y-6">
        <div className="space-y-2.5 pb-4 border-b border-[#e2e0ff]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
            Güncel Mevzuat · 2027
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            e-Fatura Kimler İçin Zorunlu? 2027&apos;de e-Fatura ve e-Arşiv Fatura Zorunluluğu
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            2027 yılında e-Fatura ve e-Arşiv Fatura uygulamasına geçişle ilgili kurallar,
            mükelleflerin faaliyet alanına ve belirli ciro kriterlerine göre değişiyor. Özellikle 3
            milyon TL ve 500 bin TL ciro sınırları, e-Fatura zorunluluğu açısından en çok merak
            edilen konular arasında yer alıyor.
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            Bunun yanında 2027 yılında e-Arşiv Fatura uygulamasında önemli bir değişiklik bulunuyor.
            Belirli mükellef grupları için 3.000 TL&apos;ye kadar kağıt fatura düzenlenebilmesine
            ilişkin uygulama sona eriyor ve faturaların tutarına bakılmaksızın e-Arşiv Fatura olarak
            düzenlenmesi gerekiyor.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de e-Fatura Kimler İçin Zorunlu?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-Fatura zorunluluğu, mükellefin faaliyet alanına ve ilgili hesap dönemindeki brüt
              satış hasılatına göre belirleniyor.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2025 ve müteakip hesap dönemlerinde brüt satış hasılatı 3 milyon TL ve üzerinde olan
              mükelleflerin e-Fatura uygulamasına geçmesi gerekiyor.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Bunun yanında bazı faaliyet alanlarında daha düşük ciro sınırları bulunuyor. Bu
              nedenle yalnızca 3 milyon TL sınırına bakarak e-Fatura zorunluluğunu belirlemek doğru
              değil.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              3 Milyon TL e-Fatura Sınırı Nedir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Mal veya hizmet satışlarından elde edilen brüt satış hasılatı 3 milyon TL ve üzerinde
              olan mükellefler, ilgili düzenlemelerde belirtilen şartlar kapsamında e-Fatura
              uygulamasına geçmekle yükümlüdür.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Burada dikkat edilmesi gereken nokta, 3 milyon TL&apos;nin her mükellef için geçerli
              tek sınır olmadığıdır. Bazı sektör ve faaliyetlerde 500 bin TL&apos;lik daha düşük bir
              sınır uygulanmaktadır.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              500 Bin TL e-Fatura Sınırı Kimleri Kapsıyor?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Bazı faaliyetlerde e-Fatura zorunluluğu için 500 bin TL ve üzeri brüt satış hasılatı
              sınırı uygulanmaktadır. Bunlar arasında özellikle;
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
              {LIMIT_500K_GROUPS.map((group) => (
                <li key={group} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{group}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              gibi belirli faaliyet grupları yer almaktadır. Dolayısıyla işletmenizin cirosu 3
              milyon TL&apos;nin altında olsa bile faaliyet alanınız nedeniyle e-Fatura zorunluluğu
              kapsamında olabilirsiniz.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de e-Fatura Zorunluluk Tarihi Ne Zaman?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2026 yılı brüt satış hasılatı 3 milyon TL ve üzeri olan firmalar, 1 Temmuz 2027 tarihi
              itibariyle e-Fatura ve e-Arşiv Faturaya geçiş yapmak zorundalar.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              İnternet üzerinden mal veya hizmet satışı yapanlar, ilan yayınlayanlar, reklam hizmeti
              verenler, gayrimenkul alım, satım ve kiralama faaliyetinde bulunanlar ve motorlu taşıt
              alım, satım ve kiralama faaliyetinde bulunanlardan brüt satış hasılatı 500 bin TL ve
              üzeri olanlar, 1 Temmuz 2027 tarihi itibariyle e-Fatura ve e-Arşiv Faturaya geçiş
              yapmak zorundalar.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de e-Arşiv Fatura Zorunluluğu
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2027 yılında e-Arşiv Fatura açısından dikkat edilmesi gereken en önemli değişiklik,
              basit usul ve işletme hesabı esasına göre defter tutan mükellefler için uygulanacak
              yeni dönemdir.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2026 yılı boyunca belirli şartlarda 3.000 TL&apos;ye kadar olan faturaların kağıt
              olarak düzenlenebilmesine imkan tanınırken, 1 Ocak 2027 itibarıyla bu uygulama sona
              ermektedir.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de 3.000 TL e-Arşiv Sınırı Kalkıyor mu?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Evet. Basit usul ve işletme hesabı esasına göre defter tutan mükellefler için 2026
              yılı sonuna kadar uygulanan 3.000 TL sınırı, 1 Ocak 2027 itibarıyla sona eriyor.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2026&apos;da belirli şartlarda 3.000 TL&apos;ye kadar olan faturalar kâğıt olarak
              düzenlenebilirken, 3.000 TL&apos;yi aşan faturaların e-Arşiv Fatura olarak düzenlenmesi
              gerekiyor.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              1 Ocak 2027&apos;den itibaren ise fatura tutarına bakılmaksızın e-Arşiv Fatura
              düzenlenmesi gerekiyor. Bu değişiklik, 2025 sonunda yayımlanan 589 Sıra No.lu Vergi
              Usul Kanunu Genel Tebliği ile yapılan düzenlemeye dayanmaktadır.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de Her Fatura e-Arşiv mi Olacak?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Hayır. Burada e-Fatura ile e-Arşiv Fatura arasındaki farkı ayırmak gerekir.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-Fatura kullanıcısı olan bir mükellef, e-Fatura kullanıcısı olan alıcıya e-Fatura
              düzenler. e-Fatura kullanıcısı olmayan alıcıya ise şartlara göre e-Arşiv Fatura
              düzenlenir.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Dolayısıyla “2027&apos;de bütün faturalar e-Arşiv olacak” şeklindeki genel bir ifade
              doğru değildir. Önemli olan faturanın alıcısının e-Fatura kullanıcısı olup olmadığı ve
              satıcının hangi elektronik belge uygulamasına dahil olduğudur.
            </p>
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Fatura ile e-Arşiv Fatura Arasındaki Fark Nedir?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              e-Fatura ve e-Arşiv Fatura elektronik ortamda düzenlenen faturalardır ancak kullanım
              alanları farklıdır.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              <strong className="text-[#161433]">e-Fatura:</strong> e-Fatura uygulamasına kayıtlı
              mükellefler arasındaki faturalandırmada kullanılır.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              <strong className="text-[#161433]">e-Arşiv Fatura:</strong> e-Fatura kullanıcısı
              olmayan kişi veya işletmelere düzenlenen faturaların elektronik ortamda oluşturulmasını
              ve saklanmasını sağlar.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              Bu nedenle işletmelerin yalnızca e-Fatura&apos;ya değil, e-Arşiv Fatura
              yükümlülüklerine de dikkat etmesi gerekir.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-2.5">
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              2027&apos;de e-Fatura ve e-Arşiv Fatura İçin Ne Yapılmalı?
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
              2027 yılına girerken işletmelerin öncelikle hangi elektronik belge uygulamalarına
              dahil olması gerektiğini kontrol etmesi önemlidir. Özellikle;
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
              {CHECKLIST_2027.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#f0efff]/80 border border-[#d3d0ff] p-4 sm:p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                TALLSOFT ile e-Fatura ve e-Arşiv Sürecinizi Kolaylaştırın
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                e-Fatura ve e-Arşiv Fatura süreçlerinizi tek bir platform üzerinden yöneterek
                faturalarınızı hızlı ve güvenli şekilde oluşturabilirsiniz.
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                TALLSOFT e-Fatura ve e-Arşiv Fatura çözümleri ile elektronik fatura süreçlerinizi
                mevzuata uygun şekilde dijital ortama taşıyabilir, fatura oluşturma, gönderme ve
                saklama işlemlerinizi kolaylaştırabilirsiniz.
              </p>
            </div>
            <p className="pt-2 border-t border-[#d3d0ff] text-xs sm:text-sm font-semibold text-[#4c45b3]">
              e-Fatura ve e-Arşiv süreçleriniz için TALLSOFT&apos;u inceleyin.
            </p>
          </div>
        </div>
      </article>

      {/* 3. e-Faturaya Nasıl Geçilir? */}
      <article className="rounded-2xl border border-[#e2e0ff] bg-[#f8f7ff]/70 p-5 sm:p-7 space-y-4">
        <div className="space-y-2">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
            e-Faturaya Nasıl Geçilir?
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            e-Faturaya geçiş süreci, işletmenin ihtiyacına ve tercih ettiği yönteme göre farklılık
            gösterebilir. TALLSOFT ile e-Faturaya geçiş sürecinizi uzman desteğiyle kolayca
            tamamlayabilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">01</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Başvurunuzu oluşturun
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              TALLSOFT e-Fatura başvurunuzu hızlıca başlatın.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">02</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              Gerekli tanımlamalarınızı tamamlayın
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              İşletmenize ait gerekli bilgiler ve kullanıcı tanımlamaları gerçekleştirilir.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-[#e2e0ff] p-4 sm:p-5 space-y-1.5">
            <p className="font-mono text-xs font-semibold text-[#564fcc]">03</p>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
              e-Fatura kullanımına başlayın
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              Başvuru ve aktivasyon işlemlerinin tamamlanmasının ardından faturalarınızı elektronik
              ortamda oluşturmaya ve göndermeye başlayabilirsiniz.
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-[#4c45b3]">
          TALLSOFT ile e-Faturaya hızlı ve kolay geçiş yapın.
        </p>
      </article>

      {/* 4. Sık Sorulan Konular & Özel Entegratör Bilgileri */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Başvurusu Nasıl Yapılır?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-Fatura başvurusu, GİB tarafından belirlenen başvuru ve aktivasyon süreçlerinin
            tamamlanmasıyla gerçekleştirilir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Başvuru sonrasında işletmenin kullanacağı e-Fatura çözümünün belirlenmesi ve sistemin
            aktif hale getirilmesi gerekir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            TALLSOFT, işletmelerin e-Fatura geçiş sürecinde ihtiyaç duyduğu yazılım altyapısını
            sunarak elektronik fatura işlemlerinin kolay şekilde yönetilmesine yardımcı olur.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura&apos;ya geçmek zorunlu mu?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-Fatura kullanma zorunluluğu, mükellefin faaliyet alanı, cirosu ve ilgili mevzuatta
            belirtilen diğer kriterlere göre değişir. Zorunluluk kapsamında olmayan işletmeler de
            isteğe bağlı olarak e-Fatura sistemine geçebilir. Güncel yükümlülüklerinizi ve
            işletmeniz için geçerli geçiş şartlarını inceleyerek e-Fatura kullanımına
            başlayabilirsiniz.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Entegratör Değişikliği Nasıl Yapılır?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            İşletmeler, ihtiyaçlarına uygun olmayan mevcut özel entegratörlerini değiştirebilir.
            e-Fatura entegratör değişikliği, e-Fatura ve e-Arşiv süreçlerinin mevcut özel
            entegratörden farklı bir özel entegratör üzerinden yürütülmeye başlanmasıdır.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Entegratör değişikliği sırasında e-Fatura süreçlerinin kesintiye uğramaması, mevcut
            kayıtların korunması ve yeni entegratörün işletmenin muhasebe veya ERP sistemiyle uyumlu
            şekilde çalışması önemlidir.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Entegratörü Değişince Eski Faturalar Ne Olur?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Entegratör değişikliğinden önce mevcut sistemde bulunan e-Fatura ve e-Arşiv kayıtlarının
            nasıl erişileceği ve saklanacağı kontrol edilmelidir. İşletmeler, yasal saklama
            yükümlülükleri kapsamında gerekli elektronik kayıtlarını muhafaza etmelidir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Bu nedenle geçiş öncesinde mevcut entegratördeki geçmiş fatura ve kayıtların
            erişilebilirliği konusunda gerekli kontrollerin yapılması önemlidir.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2.5 lg:col-span-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Entegratörü Değiştirirken Nelere Dikkat Edilmeli?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            e-Fatura özel entegratör değişikliği yapmadan önce yeni hizmet sağlayıcının sunduğu
            özellikler, entegrasyon seçenekleri, teknik destek, kullanım koşulları ve maliyetler
            karşılaştırılmalıdır. Geçiş sürecinde özellikle şu konular değerlendirilmelidir:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs sm:text-sm text-slate-700">
            {INTEGRATOR_CHANGE_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Özel Entegratörü Nedir?
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Özel entegratör, işletmelerin elektronik belge süreçlerini GİB sistemleriyle entegre
            çalışan altyapılar üzerinden yönetmesini sağlayan yetkili hizmet sağlayıcısıdır.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Bir e-Fatura özel entegratörü seçerken yalnızca fiyatı değil; sistemin güvenilirliği,
            entegrasyon imkanları, destek hizmetleri, belge kapasitesi, kullanım kolaylığı ve
            işletmenin mevcut muhasebe veya ERP altyapısıyla uyumluluğu da değerlendirilmelidir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            TALLSOFT e-Fatura çözümü, işletmelerin e-Dönüşüm süreçlerini kolaylaştırmak amacıyla
            geliştirilmiş bir elektronik faturalama altyapısı sunar.
          </p>
        </article>

        <article className="rounded-xl border border-[#e2e0ff] bg-white p-5 space-y-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            e-Fatura Özel Entegratör Fiyatları
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            E-fatura süreçlerini dijital ortamda yönetmek isteyen işletmeler için özel entegratör
            seçimi kadar fiyatlandırma da önemlidir. E-fatura özel entegratör fiyatları; kontör
            paketleri, fatura gönderim ve saklama hizmetleri, kullanıcı sayısı ve sunulan ek
            özelliklere göre değişiklik gösterebilir.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            İşletmenizin ihtiyaçlarına uygun çözümü seçerken yalnızca fiyatı değil, kullanım
            kolaylığı, teknik destek ve entegrasyon seçeneklerini de değerlendirmek gerekir.
            TALLSOFT, e-fatura ve e-dönüşüm süreçlerini kolaylaştıran çözümleriyle işletmelerin
            ihtiyaçlarına uygun alternatifler sunar.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            Güncel e-fatura özel entegratör fiyatları ve TALLSOFT’un sunduğu e-fatura çözümleri
            hakkında detaylı bilgi alarak işletmeniz için en uygun seçeneği belirleyebilirsiniz.
          </p>
        </article>
      </div>
    </div>
  );
}
