import { Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { BANK_TRANSFER_INFO, COMPANY_INFO } from '../data/tallsoftData';
import { OfficeLocationMap } from './OfficeLocationMap';

interface ContactPageProps {
  selectedPackage?: string;
  onBackHome: () => void;
}

const LEGAL_INFO_ROWS = [
  { label: 'İşletme Sahibi', value: 'Abdurrahman Şimşek (Tall Soft)' },
  {
    label: 'Adres',
    value:
      'NİŞANTAŞ MH. DR.M.HULUSİ BAYBAL CD. HAZIM ULUŞAHİN İŞ MERKEZİ A BLOK NO: 3E SELÇUKLU/KONYA',
  },
  { label: 'Telefon', value: '0538 929 12 37', href: 'tel:+905389291237', mono: true },
  {
    label: 'E-posta',
    value: 'destek@tallsoft.com.tr',
    href: 'mailto:destek@tallsoft.com.tr',
  },
  { label: 'Vergi Dairesi / VKN', value: 'Selçuk (Konya) – 8110338717' },
  { label: 'Oda Kaydı', value: 'Konya Esnaf ve Sanatkarlar Odası, Sicil No: 179189' },
  { label: 'Faaliyet Alanı', value: 'İnternet üzerinden perakende ticaret (NACE 47.91.14)' },
  { label: 'Faaliyette Olduğu Yıl', value: '2017', mono: true },
  {
    label: 'Banka Havalesi / EFT (Alıcı)',
    value: BANK_TRANSFER_INFO.accountHolder,
  },
  {
    label: 'Banka Havalesi / EFT (IBAN)',
    value: BANK_TRANSFER_INFO.ibanFormatted,
    mono: true,
  },
] as const;

export function ContactPage({ selectedPackage }: ContactPageProps) {
  const whatsappUrl = selectedPackage
    ? `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
        `Merhaba, ${selectedPackage} hakkında bilgi ve başvuru desteği almak istiyorum.`
      )}`
    : COMPANY_INFO.whatsappHref;

  return (
    <div className="bg-white">
      {/* Main Contact Details & Google Maps Location Section */}
      <section id="iletisim" className="py-10 sm:py-14 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
            {/* Left Direct Contact & Office Details */}
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#564fcc]">Doğrudan İletişim ve Adres</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                Konya merkez ofisimize uğrayın veya hemen arayın.
              </h2>
              <p className="mt-3 sm:mt-4 text-[15px] sm:text-base leading-relaxed text-slate-600">
                E-İmza, e-Fatura ve Mali Mühür işlemlerinizde aynı gün dönüş ve kurulum desteği
                almak için doğrudan telefon hattımızdan veya WhatsApp’tan bize ulaşabilirsiniz.
              </p>

              <div className="mt-6 border-t border-[#e2e0ff] divide-y divide-[#e2e0ff]">
                <div className="py-4 flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Telefon ve WhatsApp Destek</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="mt-1 inline-block font-mono tabular-nums text-base font-medium text-[#161433] hover:text-[#564fcc] transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">Kurumsal E-Posta</p>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="mt-1 inline-block text-base font-medium text-[#161433] hover:text-[#564fcc] transition-colors break-all"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Açık Adres</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      {COMPANY_INFO.addressLine1}
                      <br />
                      {COMPANY_INFO.addressLine2}, {COMPANY_INFO.districtCity}
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <Clock className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Çalışma Saatleri</p>
                    <p className="mt-1 text-sm text-slate-700">{COMPANY_INFO.workingHours}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                  <span>Hemen Ara</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-medium text-[#161433] border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] hover:text-[#564fcc] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4 shrink-0 text-[#564fcc]" aria-hidden="true" />
                  <span>WhatsApp’tan Yazın</span>
                </a>
              </div>
            </div>

            {/* Right Google Maps Interactive Location */}
            <div className="lg:col-span-7">
              <OfficeLocationMap />
            </div>
          </div>
        </div>
      </section>

      {/* Legal Information Band */}
      <section className="py-10 sm:py-14 bg-[#f0efff] border-t border-[#e2e0ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 shadow-xs">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
              Yasal Bilgiler
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-4xl">
              Tall Soft, 2017 yılından bu yana Konya merkezli olarak elektronik imza, e-fatura ve
              mali mühür satış ve destek hizmeti vermektedir. Aşağıdaki bilgileri resmi
              kayıtlarımızdan doğrulayabilirsiniz.
            </p>

            <div className="mt-6 sm:mt-8 overflow-x-auto rounded-xl border border-[#d3d0ff]">
              <table className="w-full border-collapse text-left text-sm sm:text-[15px]">
                <tbody className="divide-y divide-[#d3d0ff]">
                  {LEGAL_INFO_ROWS.map((row) => (
                    <tr
                      key={row.label}
                      className="flex flex-col sm:table-row bg-white hover:bg-[#f8f7ff] transition-colors"
                    >
                      <th
                        scope="row"
                        className="sm:w-[240px] lg:w-[270px] px-4 sm:px-5 pt-3.5 pb-1 sm:py-4 font-semibold text-[#161433] bg-[#f8f7ff]/80 sm:border-r border-[#d3d0ff] align-top"
                      >
                        {row.label}
                      </th>
                      <td className="px-4 sm:px-5 pt-0.5 pb-3.5 sm:py-4 text-slate-700 align-top">
                        {'href' in row && row.href ? (
                          <a
                            href={row.href}
                            className={`text-[#161433] hover:text-[#564fcc] transition-colors break-all ${
                              'mono' in row && row.mono ? 'font-mono tabular-nums font-medium' : ''
                            }`}
                          >
                            {row.value}
                          </a>
                        ) : (
                          <span
                            className={
                              'mono' in row && row.mono ? 'font-mono tabular-nums font-medium' : ''
                            }
                          >
                            {row.value}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
