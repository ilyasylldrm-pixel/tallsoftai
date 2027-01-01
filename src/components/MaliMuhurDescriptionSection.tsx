import { Check, ShieldCheck } from 'lucide-react';

const MALI_MUHUR_FEATURES = [
  {
    title: 'Hukuki Geçerlilik',
    description:
      'E-Fatura, e-Arşiv Fatura, e-Defter, e-İrsaliye ve e-Bilet gibi GİB uygulamalarında düzenlenen belgelerin değiştirilmediğini ve gerçekten ilgili kuruma ait olduğunu kanıtlar.',
  },
  {
    title: 'Kurumsallık',
    description:
      'Elektronik imzanın (e-İmza) aksine şahsa değil, doğrudan kurumun vergi kimlik numarasına (VKN) tanımlanır. Şirket yetkilisi değişse dahi mali mühür geçerliliğini korur.',
  },
  {
    title: 'Güvenlik',
    description:
      'İçerisinde barındırdığı nitelikli elektronik sertifika sayesinde belgeleri kriptografik olarak mühürler ve üçüncü taraflarca müdahale edilmesini engeller.',
  },
  {
    title: 'Geçerlilik Süresi',
    description: 'Genellikle 3 yıllık olarak temin edilir ve süresi dolmadan yenilenmesi gerekir.',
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
    eImza: 'BTK onaylı Elektronik Sertifika Hizmet Sağlayıcıları',
  },
  {
    feature: 'Fiziksel Karşılığı',
    maliMuhur: 'Şirket kaşesi',
    eImza: 'Islak imza',
  },
  {
    feature: 'Şahıs Şirketleri',
    maliMuhur: 'Zorunlu değildir (e-İmza yeterlidir)',
    eImza: 'Mali mühür yerine kullanılabilir',
  },
] as const;

export function MaliMuhurDescriptionSection() {
  return (
    <section
      id="mali-muhur-aciklama"
      className="py-12 sm:py-16 bg-[#f8f7ff] border-t border-[#e2e0ff]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8 shadow-xs">
          {/* Mali Mühür Nedir? */}
          <div className="space-y-3 pb-6 border-b border-[#e2e0ff]">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#564fcc]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mali Mühür · Ürün Açıklaması</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
              Mali Mühür Nedir?
            </h2>
            <p className="text-sm sm:text-[15.5px] leading-[1.72] text-slate-700">
              Mali mühür, tüzel kişilerin (şirketlerin) ve kurumların elektronik ortamdaki
              belgelerini imzalamak, veri bütünlüğünü sağlamak ve kaynağını doğrulamak için
              kullandıkları elektronik kaşedir.
            </p>
            <p className="text-sm sm:text-[15.5px] leading-[1.72] text-slate-700">
              Fiziksel dünyada şirket kaşesi ve yetkili imzasının taşıdığı hukuki geçerliliği
              dijital ortama taşır. Gelir İdaresi Başkanlığı (GİB) adına TÜBİTAK BİLGEM Kamu
              Sertifikasyon Merkezi (Kamu SM) tarafından üretilir ve genellikle USB akıllı kart
              okuyucu (token) veya HSM formatında sunulur.
            </p>
          </div>

          {/* Temel Özellikleri ve Kullanım Alanları */}
          <div className="space-y-4">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              Temel Özellikleri ve Kullanım Alanları
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MALI_MUHUR_FEATURES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 flex items-start gap-2.5"
                >
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="text-xs sm:text-sm leading-relaxed text-slate-700">
                    <strong className="text-[#161433]">{item.title}:</strong> {item.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mali Mühür ve e-İmza Arasındaki Farklar */}
          <div className="pt-6 border-t border-[#e2e0ff] space-y-4">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              Mali Mühür ve e-İmza Arasındaki Farklar
            </h3>

            <div className="overflow-x-auto rounded-xl border border-[#e2e0ff]">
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
        </div>
      </div>
    </section>
  );
}
