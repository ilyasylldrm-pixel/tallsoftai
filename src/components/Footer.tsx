import { ShieldCheck } from 'lucide-react';
import { normalizeImageSrcKey, useAdminCms } from '../context/AdminCmsContext';
import { COMPANY_INFO } from '../data/tallsoftData';
import type { PolicyPageType } from './PolicyPage';

interface FooterProps {
  onOpenLegalModal: (doc: 'kvkk' | 'kanun') => void;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateServices: () => void;
  onNavigateSupport: () => void;
  onNavigateProcess: () => void;
  onNavigateAbout: () => void;
  onNavigateFaq: () => void;
  onNavigateBlog: () => void;
  onNavigateContact: () => void;
  onNavigatePolicy: (policy: PolicyPageType) => void;
  onNavigateAdmin: () => void;
}

export function Footer({
  onOpenLegalModal,
  onNavigateHome,
  onNavigateServices,
  onNavigateSupport,
  onNavigateProcess,
  onNavigateAbout,
  onNavigateFaq,
  onNavigateBlog,
  onNavigateContact,
  onNavigatePolicy,
  onNavigateAdmin,
}: FooterProps) {
  const { resolveImage } = useAdminCms();
  const logoImg = resolveImage('/assets/aistudio/dark-transparent_e8266828.png', 'TALLSOFT');

  return (
    <footer className="bg-[#f0efff] text-slate-600 border-t border-[#d3d0ff]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <a
                href="#ust"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('ust');
                }}
                aria-label="TALLSOFT Ana Sayfa"
                className="inline-flex items-center shrink-0"
              >
                <img
                  src={logoImg.src}
                  alt={logoImg.alt}
                  data-cms-orig-src={normalizeImageSrcKey(
                    '/assets/aistudio/dark-transparent_e8266828.png',
                  )}
                  data-cms-orig-alt="TALLSOFT"
                  className="w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] object-contain"
                />
              </a>

              <a
                href="https://etbis.ticaret.gov.tr/tr/SiteSorgulamaSonuc?siteId=a7c36070-fb7f-4c61-a3da-314c886405a2"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ETBİS'e Kayıtlıdır — T.C. Ticaret Bakanlığı Elektronik Ticaret Bilgi Sistemi"
                className="inline-flex items-center justify-center p-2 bg-white border border-[#d3d0ff] hover:border-[#564fcc] rounded-xl shadow-[0_2px_10px_rgba(22,20,51,0.06)] transition-colors shrink-0"
              >
                <img
                  src="/assets/aistudio/etbis-rozet_ae9a4a32.webp"
                  alt="ETBİS'e Kayıtlıdır"
                  data-cms-orig-src={normalizeImageSrcKey(
                    '/assets/aistudio/etbis-rozet_ae9a4a32.webp',
                  )}
                  data-cms-orig-alt="ETBİS'e Kayıtlıdır"
                  className="w-[78px] sm:w-[108px] lg:w-[104px] xl:w-[128px] h-auto object-contain"
                />
              </a>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 max-w-sm">
              2017 yılından bu yana Konya merkezli olarak e-İmza (Arkİmza), e-Fatura, e-Arşiv,
              Mali Mühür ve kurumsal yazılım destek çözümleri sunuyoruz.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {COMPANY_INFO.domain} · BTK Onaylı ESHS Yetkili Satıcısı
            </p>
          </div>

          {/* Site Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-semibold text-[#161433]">Sayfalar</h4>
            <ul className="mt-3.5 sm:mt-4 space-y-2 text-sm">
              <li>
                <a
                  href="#ust"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome('ust');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Anasayfa
                </a>
              </li>
              <li>
                <a
                  href="#/urunler"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateServices();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Ürünler
                </a>
              </li>
              <li>
                <a
                  href="#/surec"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateProcess();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Başvuru Süreci
                </a>
              </li>
              <li>
                <a
                  href="#/hakkimizda"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateAbout();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Hakkımızda
                </a>
              </li>
              <li>
                <a
                  href="#/sss"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateFaq();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  S.S.S
                </a>
              </li>
              <li>
                <a
                  href="#/blog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBlog();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="#/teknik-destek"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSupport();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Teknik Destek
                </a>
              </li>
              <li>
                <a
                  href="#/iletisim"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateContact();
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  İletişim ve Başvuru
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Relations */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-semibold text-[#161433]">Müşteri İlişkileri</h4>
            <ul className="mt-3.5 sm:mt-4 space-y-2 text-sm">
              <li>
                <a
                  href="#/kvkk"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('kvkk');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  KVKK
                </a>
              </li>
              <li>
                <a
                  href="#/gizlilik-sozlesmesi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('gizlilik');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Gizlilik Sözleşmesi
                </a>
              </li>
              <li>
                <a
                  href="#/geri-iade-politikasi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('iade');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Geri İade Politikası
                </a>
              </li>
              <li>
                <a
                  href="#/kargo-ve-teslimat"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('kargo');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Kargo ve Teslimat
                </a>
              </li>
              <li>
                <a
                  href="#/entegre-yonetim-sistemi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('entegre-yonetim');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Entegre Yönetim Sistemi
                </a>
              </li>
              <li>
                <a
                  href="#/veri-imha-politikasi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('veri-imha');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Veri İmha Politikası
                </a>
              </li>
              <li>
                <a
                  href="#/cerez-politikasi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('cerez');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Çerez Politikası
                </a>
              </li>
              <li>
                <a
                  href="#/toplumsal-firsat-esitligi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePolicy('firsat-esitligi');
                  }}
                  className="inline-block py-1 hover:text-[#564fcc] transition-colors"
                >
                  Toplumsal Fırsat Eşitliği
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-semibold text-[#161433]">İletişim</h4>
            <ul className="mt-3.5 sm:mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                {COMPANY_INFO.addressLine1} {COMPANY_INFO.addressLine2}, {COMPANY_INFO.districtCity}
              </li>
              <li>
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="inline-block py-0.5 font-mono tabular-nums font-medium text-[#161433] hover:text-[#564fcc] transition-colors"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="inline-block py-0.5 hover:text-[#564fcc] transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </li>
              <li className="text-xs text-slate-500 space-y-1.5 pt-1">
                <p className="font-semibold text-[#161433]">Çalışma Saatleri</p>
                <div className="space-y-1 tabular-nums">
                  {['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'].map(
                    (day) => (
                      <div
                        key={day}
                        className="flex items-center justify-between gap-4 max-w-[220px]"
                      >
                        <span>{day}</span>
                        <span className="font-mono text-slate-600">09:00 – 18:30</span>
                      </div>
                    ),
                  )}
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Quiet Legal Row */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#d3d0ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500">
          <p>© 2026 TALLSOFT. Tüm hakları saklıdır.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenLegalModal('kvkk')}
              className="py-1 hover:text-[#161433] transition-colors"
            >
              KVKK Aydınlatma Metni
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('kanun')}
              className="py-1 hover:text-[#161433] transition-colors"
            >
              5070 Sayılı Kanun Bilgilendirmesi
            </button>
            <a
              href="#/operasyon"
              data-cms-ui="true"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAdmin();
              }}
              className="inline-flex items-center gap-1.5 py-1 font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Operasyon</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
