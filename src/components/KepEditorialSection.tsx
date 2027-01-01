import { useState } from 'react';
import { Check, Phone } from 'lucide-react';
import { COMPANY_INFO, TALLSOFT_ASSETS } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface KepEditorialSectionProps {
  onOpenAbout: () => void;
  onSelectEimza: () => void;
  onSelectMaliMuhur: () => void;
}

const KEP_INCLUSIONS_TABLE = [
  { item: 'Bireysel veya kurumsal KEP adresi tanımlaması', status: 'Dahil', included: true },
  { item: 'BTK standartlarında kimlik ve evrak kontrolü', status: 'Dahil', included: true },
  { item: 'e-İmza ile KEP hesap eşleştirme ve yetkilendirme', status: 'Dahil, ücretsiz', included: true },
  { item: 'İlk yasal delilli gönderim ve okunma testi', status: 'Dahil, ücretsiz', included: true },
  { item: '20 yıl boyunca yasal delil saklama güvencesi', status: 'Dahil', included: true },
  { item: 'Aynı gün uzaktan kurulum ve kullanıcı eğitimi', status: 'Dahil, ücretsiz', included: true },
] as const;

const INDIVIDUAL_DOCS = [
  'T.C. Kimlik Kartı (nüfus cüzdanı / yeni kimlik)',
  'Aktif nitelikli elektronik imza (e-İmza)',
  'Cep telefonu numarası ve e-posta adresi',
] as const;

const CORPORATE_DOCS = [
  'Güncel vergi levhası ve ticaret sicil gazetesi',
  'Şirket imza sirküleri ve yetkili T.C. Kimlik bilgileri',
  'Yetkili adına aktif e-İmza ve kurumsal iletişim bilgileri',
] as const;

const WHY_TALLSOFT_KEP = [
  {
    title: 'Aynı gün hesap aktivasyonu.',
    text: 'Evraklarınız BTK kurallarına göre ön kontrolden geçirilir; eksik belge kaynaklı bekleme yaşamadan KEP adresiniz aynı iş günü aktif olur.',
  },
  {
    title: 'e-İmza eşleştirmesi bizden.',
    text: 'KEP üzerinden ileti göndermek için e-İmza entegrasyonu gerekir. Mevcut veya yeni e-İmzanızla KEP hesabınızı uzaktan bağlantıyla eşleştiriyoruz.',
  },
  {
    title: 'İlk gönderim testini birlikte yapıyoruz.',
    text: 'Hesabı yalnızca açıp bırakmıyoruz; zaman damgalı ilk resmi ileti gönderimini ve delil indirme adımını uzmanımızla birlikte uyguluyorsunuz.',
  },
  {
    title: 'Yenileme ve ileti takibi.',
    text: 'Abonelik süreniz dolmadan önce hatırlatma yapıyor, ihtiyaç duyduğunuzda ek ileti paketi yüklemelerini dakikalar içinde tanımlıyoruz.',
  },
] as const;

const KEP_FEATURES = [
  {
    label: 'Hukuki geçerlilik',
    value: '7201 sayılı Tebligat Kanunu ve BTK yönetmeliği kapsamında kesin delil niteliğindedir',
  },
  {
    label: 'Zaman damgası',
    value: 'İletinin kim tarafından, kime, ne zaman gönderildiği, teslim edildiği ve okunduğu kayıt altına alınır',
  },
  {
    label: 'Delil saklama süresi',
    value: 'Tüm gönderim ve teslimat delilleri yetkili KEPHS altyapısında 20 yıl boyunca güvenle saklanır',
  },
  {
    label: 'İçerik bütünlüğü',
    value: 'Gönderilen belge ve eklerin iletim sırasında değiştirilmediği kriptografik olarak garanti edilir',
  },
  {
    label: 'e-İmza uyumu',
    value: 'KEP iletisi göndermek için BTK onaylı e-İmza ile tam entegrasyon (alıcı hesap için e-İmza şart değildir)',
  },
  {
    label: 'Erişim ve arşiv',
    value: 'Web portalı ve mobil uygulama üzerinden her yerden erişim, PDF delil çıktısı alma imkânı',
  },
] as const;

const WHO_SHOULD_USE_KEP = [
  {
    group: 'Anonim & Limited Şirketler',
    detail: 'Ticaret Kanunu kapsamındaki resmi bildirim, ihtar ve elektronik tebligat süreçleri için.',
    tag: 'Kurumsal KEP Zorunluluğu',
  },
  {
    group: 'İnsan Kaynakları & Bordro',
    detail: 'Çalışan maaş bordroları, izin ve resmi İK bildirimlerini yasal delille dijital göndermek için.',
    tag: 'KEP İK Bordro Gönderimi',
  },
  {
    group: 'Kamu İhalesi & Kurumlar',
    detail: 'Bakanlıklar, belediyeler ve kamu kurumlarıyla resmi başvuru ve yazışma süreçlerinde.',
    tag: 'Resmi Kurum Yazışmaları',
  },
  {
    group: 'Avukatlar & Hukuk Büroları',
    detail: 'İhtarname, fesih bildirimi, mutabakat ve delilli müvekkil / karşı taraf yazışmalarında.',
    tag: 'Hukuki İhtar & Bildirim',
  },
  {
    group: 'Mali Müşavirler (SMMM)',
    detail: 'Mükellef bildirimleri, resmi mutabakatlar ve vergi dairesi / kurum yazışmaları için.',
    tag: 'Mali Müşavirlik KEP',
  },
  {
    group: 'E-Ticaret & Bayi Ağları',
    detail: 'Tedarikçi sözleşmeleri, cari mutabakat ve resmi ihtar süreçlerini noter masrafı olmadan yönetmek için.',
    tag: 'Ticari Sözleşme & Mutabakat',
  },
  {
    group: 'Banka & Finans İşlemleri',
    detail: 'Kredi, teminat, ödeme talimatı ve resmi kurum onay yazışmalarını hızlandırmak için.',
    tag: 'Finansal Talimat Gönderimi',
  },
  {
    group: 'Şahıs Şirketleri & Bireyler',
    detail: 'Resmi itiraz, başvuru ve yasal delilli kişisel yazışmalarını dakikalar içinde tamamlamak için.',
    tag: 'Bireysel KEP Hesabı',
  },
] as const;

const KEP_STEPS = [
  {
    step: '01',
    title: 'KEP paketinizi belirleyin.',
    desc: 'Bireysel veya kurumsal hesap türü, kullanım süresi ve ileti paketi hakkında detaylı bilgi almak için bizi arayın.',
  },
  {
    step: '02',
    title: 'Evraklarınızı iletin.',
    desc: 'Bireysel veya kurumsal başvuru evraklarınız uzman ekibimizce BTK standartlarında kontrol edilir.',
  },
  {
    step: '03',
    title: 'KEP adresiniz tanımlansın.',
    desc: 'Şirket unvanınıza veya adınıza özel @hs01.kep.tr uzantılı resmi KEP adresiniz oluşturulur.',
  },
  {
    step: '04',
    title: 'Kimlik ve yetki onayı.',
    desc: 'e-İmza ile çevrim içi veya Konya ofisimizden kimlik doğrulaması dakikalar içinde tamamlanır.',
  },
  {
    step: '05',
    title: 'e-İmza ile eşleştirme.',
    desc: 'Uzaktan bağlantı ile KEP paneliniz ve e-İmza sürücünüz eşleştirilerek gönderime hazır hale getirilir.',
  },
  {
    step: '06',
    title: 'Yasal delilli ilk gönderim.',
    desc: 'İlk resmi iletinizi ve zaman damgalı delil belgenizi ekibimizle birlikte test edip kullanmaya başlayın.',
  },
] as const;

const THINGS_TO_KNOW = [
  {
    title: 'Noter masrafını ortadan kaldırır.',
    desc: 'İhtarname, fesih ve resmi bildirimleri kâğıt ve noter harcı olmadan saniyeler içinde yasal delille gönderebilirsiniz.',
  },
  {
    title: 'Gönderim için e-İmza gerekir.',
    desc: 'KEP iletisi göndermek için aktif e-İmza şarttır; yalnızca tebligat almak için alıcı hesap e-İmza olmadan da açılabilir.',
  },
  {
    title: 'Alıcıya ulaştığı an delil oluşur.',
    desc: 'İleti alıcının posta kutusuna düştüğünde ve açıldığında sistem tarafından inkar edilemez zaman damgası üretilir.',
  },
  {
    title: 'Şirket adresine yetkili eklenebilir.',
    desc: 'Kurumsal KEP hesaplarında birden fazla işlem yetkilisi (muhasebe, İK, hukuk vb.) tanımlanabilir.',
  },
  {
    title: '20 yıl boyunca saklanır.',
    desc: 'Tüm gönderim ve alım kayıtlarının hukuki delilleri KEPHS sunucularında 20 yıl süreyle muhafaza edilir.',
  },
  {
    title: 'İleti paketi dilediğiniz an artırılır.',
    desc: 'Mevcut ileti hakkınız tükendiğinde hesabınız kapanmaz; aynı gün yeni ileti paketi yüklenebilir.',
  },
] as const;

const KEP_FAQS = [
  {
    q: 'KEP (Kayıtlı Elektronik Posta) normal e-postadan ne farkı vardır?',
    a: 'Standart e-postalarda iletinin kimden gittiği, içeriğinin değişmediği veya karşı tarafa ulaşıp okunduğu hukuken kanıtlanamaz. KEP ise BTK yetkili altyapı üzerinde zaman damgası ve e-İmza kullanarak her adımı 20 yıl boyunca kesin hukuki delil olarak kayıt altına alır.',
  },
  {
    q: 'KEP hesabı açmak için e-İmza zorunlu mu?',
    a: 'KEP üzerinden resmi ileti göndermek için aktif bir e-İmza sertifikası gereklidir. e-İmzanız yoksa TALLSOFT üzerinden 3 yıllık Arkİmza paketinizi KEP hesabınızla birlikte aynı gün temin edip eşleştirebilirsiniz.',
  },
  {
    q: 'KEP hesabım ne kadar sürede aktif olur?',
    a: 'Evraklarınız ve kimlik doğrulamanız tamamlandıktan sonra KEP adresiniz aynı iş günü içinde aktive edilir ve uzaktan bağlantıyla ilk gönderime hazır hale getirilir.',
  },
  {
    q: 'Sadece Alıcı (Tebligat) paketi ile İletili paket arasındaki fark nedir?',
    a: 'Sadece Alıcı paketi yalnızca gelen resmi tebligat ve yazışmaları almak içindir. 20 veya 100 İleti paketleri ise hem tebligat almanıza hem de kamu kurumlarına, çalışanlara veya iş ortaklarınıza yasal delilli KEP iletisi göndermenize olanak tanır.',
  },
  {
    q: 'KEP ile çalışanlara maaş bordrosu gönderilebilir mi?',
    a: 'Evet. KEP İK modülü sayesinde şirketler çalışanlarına aylık maaş bordrolarını ve resmi İK bildirimlerini kâğıt çıktı ve ıslak imza toplamaya gerek kalmadan yasal geçerlilikle iletebilir.',
  },
  {
    q: 'Kurumsal KEP başvurusunda hangi belgeler istenir?',
    a: 'Güncel vergi levhası, ticaret sicil gazetesi, imza sirküleri, şirket yetkilisinin kimlik bilgileri ve kurumsal iletişim bilgileri yeterlidir.',
  },
  {
    q: 'KEP adresimi başka bir bilgisayardan veya telefondan kullanabilir miyim?',
    a: 'Evet. KEP web portalı ve mobil uygulaması üzerinden gelen tebligatlarınızı her cihazdan görüntüleyebilirsiniz. İleti göndermek için e-İmza cihazınızın takılı olduğu bilgisayarı kullanmanız yeterlidir.',
  },
  {
    q: 'Konya dışındayım, KEP başvurumu uzaktan yapabilir miyim?',
    a: 'Evet. Türkiye’nin 81 ilinden bireysel ve kurumsal KEP başvurusu yapabilirsiniz. Evrak kontrolü, aktivasyon ve e-İmza eşleştirme desteği tamamen uzaktan tamamlanır.',
  },
] as const;

export function KepEditorialSection({
  onOpenAbout,
  onSelectEimza,
  onSelectMaliMuhur,
}: KepEditorialSectionProps) {
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0, 1, 2]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  return (
    <section
      id="kep-aciklama"
      className="py-12 sm:py-16 lg:py-20 bg-[#f8f7ff] border-t border-[#e2e0ff]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* 1. KEP Nedir?, Hizmet Kapsamı & Gerekli Evraklar */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">
                Detaylı Ürün Açıklaması · BTK Yetkili Resmi İletişim
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433] leading-tight">
                Kayıtlı Elektronik Posta (KEP) Nedir ve Neden Gereklidir?
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                KEP, her türlü ticari, hukuki ve resmi yazışmanın elektronik ortamda yasal olarak
                geçerli ve güvenli şekilde iletilmesini sağlayan kayıtlı elektronik posta
                sistemidir. Normal e-postadan farklı olarak gönderici ve alıcı kimliği doğrulanır,
                ileti içeriği korunur ve tüm aşamalar zaman damgasıyla delillendirilir.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                <strong>7201 sayılı Tebligat Kanunu</strong> ve BTK düzenlemeleri kapsamında üretilen
                KEP delilleri mahkemelerde kesin delil niteliği taşır. Noter ve iadeli taahhütlü
                posta süreçlerini saniyelere indirerek hem zaman hem maliyet tasarrufu sağlar.
              </p>
            </div>

            <div className="lg:col-span-5">
              <figure className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[#f8f7ff] overflow-hidden">
                  <ResilientImage
                    src={TALLSOFT_ASSETS.sliderKep}
                    alt="TALLSOFT KEP Kayıtlı Elektronik Posta güvenli resmi iletişim ortamı"
                    fallbackTitle="KEP Resmi İletişim"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 border-t border-[#e2e0ff] bg-white">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                    Yasal Delilli Kurumsal & Bireysel İletişim
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
                    Gönderim, iletim ve okunma zamanı 20 yıl boyunca BTK standartlarında saklanır
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Hizmet Kapsamı Tablosu & Evraklar */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div className="max-w-3xl">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Paket Kapsamı ve Başvuru Evrakları
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                Hesap açılışından e-İmza eşleştirmesine ve ilk resmi ileti testine kadar her aşamada
                ücretsiz kurulum desteği sunuyoruz.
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
                  {KEP_INCLUSIONS_TABLE.map((row) => (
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#f8f7ff] border border-[#d3d0ff] p-4 sm:p-5 space-y-3">
                <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                  Bireysel KEP Evrakları
                </h4>
                <ul className="space-y-2">
                  {INDIVIDUAL_DOCS.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                    >
                      <Check
                        className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#f8f7ff] border border-[#d3d0ff] p-4 sm:p-5 space-y-3">
                <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                  Kurumsal KEP Evrakları
                </h4>
                <ul className="space-y-2">
                  {CORPORATE_DOCS.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                    >
                      <Check
                        className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-[#f0efff]/70 border border-[#d3d0ff] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-[#161433]">
                KEP paket seçenekleri ve detaylı bilgi için arayınız.
              </p>
              <a
                href={COMPANY_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </article>

        {/* 2. Neden Tallsoft KEP? & Özellikler */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Neden Tallsoft KEP?
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Evrak kontrolünden e-İmza eşleştirmesine kadar aynı gün kullanıma hazır resmi
                iletişim altyapısı.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WHY_TALLSOFT_KEP.map((item) => (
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
              Tall Soft, 2017’den beri Konya merkezli olarak e-İmza, KEP, e-Fatura ve Mali Mühür
              çözümleri sunar. İşletme bilgilerimizi{' '}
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
                Özellikler
              </h3>
              <dl className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
                {KEP_FEATURES.map((feat) => (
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
                    src="/src/assets/images/kep_official_desk_1797342587065.jpg"
                    alt="Mühürlü resmi belge ve dizüstü bilgisayarlı KEP iletişim çalışma alanı"
                    fallbackTitle="Resmi KEP İletişimi"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 border-t border-[#e2e0ff] bg-white">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                    Resmi Tebligat & Kurumsal İhtarname
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
                    Zaman damgalı gönderim, teslim ve okunma kanıtı ile kesin hukuki geçerlilik
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </article>

        {/* 3. Kimler KEP Almalı? */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
              Kimler KEP Almalı?
            </h3>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Resmi tebligat zorunluluğu olan şirketlerden hukuk bürolarına ve İK departmanlarına
              kadar en yaygın KEP kullanım senaryoları:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {WHO_SHOULD_USE_KEP.map((item) => (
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
            KEP hesabınızdan resmi ileti göndermek için aktif bir{' '}
            <button
              type="button"
              onClick={onSelectEimza}
              className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
            >
              3 Yıllık e-İmza
            </button>{' '}
            sertifikanız olmalıdır. Şirketiniz için e-Fatura ve e-Defter geçişi de planlıyorsanız{' '}
            <button
              type="button"
              onClick={onSelectMaliMuhur}
              className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
            >
              Mali Mühür
            </button>{' '}
            hizmetimizle tüm e-Dönüşüm kurulumunuzu tek seferde tamamlıyoruz.
          </p>
        </article>

        {/* 4. Başvuru Adımları, Bilinmesi Gerekenler & Sıkça Sorulan Sorular */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">Aynı Gün Aktivasyon</p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                KEP Başvuru ve Aktivasyon Adımları
              </h3>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {KEP_STEPS.map((item) => (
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
                KEP hesabı açmadan önce bilmenizde fayda olan önemli detaylar:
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
              {KEP_FAQS.map((faq, idx) => {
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
