import { useState } from 'react';

interface EfaturaEditorialSectionProps {
  onOpenAbout: () => void;
  onSelectEimza: () => void;
  onSelectMaliMuhur: () => void;
}

const WHY_TALLSOFT_EFATURA = [
  {
    title: '2 yıl kontör kullanım süresi.',
    text: 'e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil paketlerindeki tüm kontörler aktivasyondan itibaren 2 yıl boyunca geçerlidir.',
  },
  {
    title: 'Tek havuzda kombinasyon.',
    text: 'Aynı kontör paketini dilerseniz e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu şeklinde tek portal üzerinden birlikte kullanabilirsiniz.',
  },
  {
    title: 'Kurulum ve eğitim ücretsiz.',
    text: 'GİB başvuru, aktivasyon, cari tanımlama, fatura şablonu ve ERP aktarım ayarları uzman ekibimizce ücretsiz tamamlanır.',
  },
  {
    title: 'Taahhütsüz şeffaf fiyat.',
    text: 'Hesap açma, kapama, yıllık bakım veya gizli güncelleme bedeli çıkmaz; yalnızca seçtiğiniz kontör paketi kadar ödersiniz.',
  },
] as const;

const WHO_SHOULD_USE_EFATURA = [
  {
    group: 'Limited ve Anonim Şirketler',
    detail: 'Mali mühür ile GİB e-Fatura, e-Arşiv ve e-İrsaliye süreçlerini kesintisiz yöneten firmalar.',
    tag: 'Tüzel Kişiler İçin e-Fatura',
  },
  {
    group: 'Şahıs İşletmeleri',
    detail: 'Bireysel e-İmza ile dakikalar içinde e-Fatura ve e-Arşiv faturaya geçen işletmeler.',
    tag: 'Şahıs Şirketi İçin e-Fatura',
  },
  {
    group: 'E-Ticaret ve Perakende',
    detail: 'Günlük yüksek fatura hacmini web ve mobil portaldan hızlıca müşterilere ulaştıran mağazalar.',
    tag: 'E-Ticaret İçin e-Arşiv',
  },
  {
    group: 'Üretim, Depo ve Lojistik',
    detail: 'Sevkiyatta e-İrsaliye düzenleyip tek tıkla e-Faturaya dönüştüren sanayi ve lojistik firmaları.',
    tag: 'e-Fatura + e-İrsaliye Kombinasyonu',
  },
  {
    group: 'Avukatlar ve Mali Müşavirler',
    detail: 'Stopaj ve KDV hesaplamasını otomatik yapan e-SMM makbuzunu saniyeler içinde düzenleyenler.',
    tag: 'e-SMM Dijital Makbuz',
  },
  {
    group: 'Mimarlar ve Mühendisler',
    detail: 'Serbest meslek faaliyetlerinde e-İmza ile hızlıca e-SMM kesen proje ve danışmanlık ofisleri.',
    tag: 'Mimar & Mühendis İçin e-SMM',
  },
  {
    group: 'Hekimler ve Danışmanlar',
    detail: 'Kâğıt koçan ve noter tasdiki olmadan dijital e-SMM ile hastalarına ve danışanlarına makbuz iletenler.',
    tag: 'Sağlık & Danışmanlık e-SMM',
  },
  {
    group: 'Tarım ve Hal Tüccarları',
    detail: 'Çiftçi ve üreticilerden yapılan alımlarda stopaj ve borsa kesintili e-Müstahsil (e-MM) düzenleyenler.',
    tag: 'e-Müstahsil (e-MM) Paketi',
  },
] as const;

const EFATURA_STEPS = [
  {
    step: '01',
    title: 'Kontör paketinizi seçin.',
    desc: 'İşletmenizin belge hacmine uygun 2 yıl geçerli kontör baremini seçip sepete ekleyin.',
  },
  {
    step: '02',
    title: 'İmza aracınızı hazırlayın.',
    desc: 'Şahıs firmaları için bireysel e-İmza, Limited ve A.Ş. için Mali Mühür yeterlidir.',
  },
  {
    step: '03',
    title: 'GİB aktivasyonunu birlikte yapalım.',
    desc: 'Uzman ekibimiz uzaktan bağlantı ile GİB başvurunuzu ve portal kurulumunuzu aynı gün tamamlar.',
  },
  {
    step: '04',
    title: 'İlk e-Belgenizi hemen kesin.',
    desc: 'Web veya mobil panelden e-Fatura, e-Arşiv, e-İrsaliye, e-SMM veya e-Müstahsil düzenlemeye başlayın.',
  },
] as const;

const EFATURA_FAQS = [
  {
    q: 'e-Fatura, e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontörlerinin kullanım süresi ne kadardır?',
    a: 'TALLSOFT üzerinden alacağınız tüm e-Fatura, e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontör paketlerinin kullanım süresi aktivasyon tarihinden itibaren 2 yıldır.',
  },
  {
    q: 'Tek kontör paketini e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu olarak kullanabilir miyim?',
    a: 'Evet. Satın aldığınız kontör paketini ayrı ayrı paket almaya gerek kalmadan e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu şeklinde aynı kontör havuzundan birlikte kullanabilirsiniz.',
  },
  {
    q: 'Geçiş için e-İmza mı yoksa Mali Mühür mü gereklidir?',
    a: 'Şahıs işletmeleri ve serbest meslek erbapları (avukat, doktor, mimar, mühendis, mali müşavir vb.) bireysel e-İmza ile; Limited ve Anonim Şirketler ise Kamu SM Mali Mühür ile geçiş yapabilir.',
  },
  {
    q: 'Kurulum, güncelleme veya yıllık bakım için ekstra ücret öder miyim?',
    a: 'Hayır. Kurulum, GİB mevzuat güncellemeleri, 10 yıl güvenli dijital arşivleme ve 7/24 teknik destek dahildir. Taahhüt veya gizli bakım ücreti yoktur.',
  },
  {
    q: 'Faturalarım yasal süre boyunca güvende saklanıyor mu?',
    a: 'Evet. Düzenlediğiniz ve gelen tüm e-Belgeler GİB standartlarına uygun yedekli bulut sunucularda 10 yıl boyunca güvenle arşivlenir ve dilediğiniz an tek tıkla indirilebilir.',
  },
] as const;

export function EfaturaEditorialSection({
  onOpenAbout,
  onSelectEimza,
  onSelectMaliMuhur,
}: EfaturaEditorialSectionProps) {
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0, 1, 2]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  return (
    <section className="pb-12 sm:pb-16 lg:pb-20 bg-[#f8f7ff]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* Neden Tallsoft e-Fatura? & Kimler Kullanmalı? (matching e-İmza cards) */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Neden Tallsoft e-Fatura?
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Yalnızca kontör satışı değil; GİB geçişinden günlük fatura kesimine kadar tek
                muhataplı teknik destek.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WHY_TALLSOFT_EFATURA.map((item) => (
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
              Tall Soft, 2017’den beri Konya merkezli olarak e-İmza, e-Fatura ve kurumsal e-Dönüşüm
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

          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Kimler Kullanmalı?
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                GİB zorunluluğu kapsamındaki işletmelerden serbest meslek erbaplarına kadar tüm
                mükellef grupları:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WHO_SHOULD_USE_EFATURA.map((item) => (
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
              Aktivasyon için şahıs firmalarında{' '}
              <button
                type="button"
                onClick={onSelectEimza}
                className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
              >
                bireysel e-İmza
              </button>
              , Limited ve Anonim Şirketlerde ise{' '}
              <button
                type="button"
                onClick={onSelectMaliMuhur}
                className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
              >
                Mali Mühür
              </button>{' '}
              gerekir. İhtiyacınız varsa aynı gün kurulumla birlikte temin edebilirsiniz.
            </p>
          </div>
        </article>

        {/* 3. Başvuru ve Geçiş Adımları + Sıkça Sorulan Sorular */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">Aynı Gün Aktivasyon</p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Başvuru ve Geçiş Adımları
              </h3>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {EFATURA_STEPS.map((item) => (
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

          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">Merak Edilenler</p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Sıkça Sorulan Sorular
              </h3>
            </div>

            <div className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
              {EFATURA_FAQS.map((faq, idx) => {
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
