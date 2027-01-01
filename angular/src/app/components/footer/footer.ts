import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Catalog } from '../../services/catalog';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <footer class="bg-[#f0efff] text-slate-600 border-t border-[#d3d0ff]">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          <!-- Brand + ETBİS QR right next to logo -->
          <div class="sm:col-span-2 lg:col-span-4">
            <div class="flex flex-wrap items-center gap-4 sm:gap-5">
              <a routerLink="/" aria-label="TALLSOFT Ana Sayfa" class="inline-flex items-center shrink-0">
                <img
                  src="/assets/aistudio/dark-transparent_e8266828.png"
                  alt="TALLSOFT"
                  referrerpolicy="no-referrer"
                  class="w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] xl:w-[150px] xl:h-[150px] object-contain"
                />
              </a>

              <a
                [href]="catalog.company().etbisUrl"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ETBİS'e Kayıtlıdır"
                class="inline-flex items-center justify-center p-2 bg-white border border-[#d3d0ff] hover:border-[#564fcc] rounded-xl shadow-sm transition-colors shrink-0"
              >
                <img
                  src="/assets/aistudio/etbis-rozet_ae9a4a32.webp"
                  alt="ETBİS'e Kayıtlıdır"
                  referrerpolicy="no-referrer"
                  class="w-[78px] sm:w-[108px] xl:w-[128px] h-auto object-contain"
                />
              </a>
            </div>

            <p class="mt-4 text-sm leading-relaxed text-slate-600 max-w-sm">
              2017 yılından bu yana Konya merkezli olarak e-İmza (Arkİmza), e-Fatura, e-Arşiv,
              Mali Mühür ve kurumsal yazılım destek çözümleri sunuyoruz.
            </p>
            <p class="mt-3 text-xs text-slate-500">
              {{ catalog.company().domain }} · BTK Onaylı ESHS Yetkili Satıcısı
            </p>
          </div>

          <div class="lg:col-span-2">
            <h4 class="text-sm font-semibold text-[#161433]">Sayfalar</h4>
            <ul class="mt-4 space-y-2 text-sm">
              <li><a routerLink="/" class="inline-block py-1 hover:text-[#564fcc]">Anasayfa</a></li>
              <li><a routerLink="/urunler" class="inline-block py-1 hover:text-[#564fcc]">Ürünler</a></li>
              <li><a routerLink="/surec" class="inline-block py-1 hover:text-[#564fcc]">Başvuru Süreci</a></li>
              <li><a routerLink="/hakkimizda" class="inline-block py-1 hover:text-[#564fcc]">Hakkımızda</a></li>
              <li><a routerLink="/sss" class="inline-block py-1 hover:text-[#564fcc]">S.S.S</a></li>
              <li><a routerLink="/blog" class="inline-block py-1 hover:text-[#564fcc]">Blog</a></li>
              <li><a routerLink="/teknik-destek" class="inline-block py-1 hover:text-[#564fcc]">Teknik Destek</a></li>
              <li><a routerLink="/iletisim" class="inline-block py-1 hover:text-[#564fcc]">İletişim ve Başvuru</a></li>
            </ul>
          </div>

          <div class="lg:col-span-3">
            <h4 class="text-sm font-semibold text-[#161433]">Müşteri İlişkileri</h4>
            <ul class="mt-4 space-y-2 text-sm">
              @for (policy of catalog.policies(); track policy.slug) {
                <li>
                  <a
                    [routerLink]="['/politika', policy.slug]"
                    class="inline-block py-1 hover:text-[#564fcc] transition-colors"
                  >
                    {{ policy.navLabel }}
                  </a>
                </li>
              }
            </ul>
          </div>

          <div class="lg:col-span-3">
            <h4 class="text-sm font-semibold text-[#161433]">İletişim</h4>
            <ul class="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                {{ catalog.company().addressLine1 }} {{ catalog.company().addressLine2 }},
                {{ catalog.company().districtCity }}
              </li>
              <li>
                <a
                  [href]="catalog.company().phoneHref"
                  class="font-mono tabular-nums font-medium text-[#161433] hover:text-[#564fcc]"
                >
                  {{ catalog.company().phoneDisplay }}
                </a>
              </li>
              <li>
                <a
                  [href]="'mailto:' + catalog.company().email"
                  class="hover:text-[#564fcc] break-all"
                >
                  {{ catalog.company().email }}
                </a>
              </li>
              <li class="text-xs text-slate-500 pt-1">
                <p class="font-semibold text-[#161433] mb-1">Çalışma Saatleri</p>
                @for (day of workingDays; track day) {
                  <div class="flex items-center justify-between gap-4 max-w-[220px] py-0.5 tabular-nums">
                    <span>{{ day }}</span>
                    <span class="font-mono text-slate-600">09:00 – 18:30</span>
                  </div>
                }
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-10 pt-6 border-t border-[#d3d0ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 TALLSOFT. Tüm hakları saklıdır.</p>
          <a
            routerLink="/operasyon"
            class="inline-flex items-center gap-1.5 py-1 font-semibold text-[#564fcc] hover:text-[#161433]"
          >
            <mat-icon class="text-[16px] w-4 h-4">admin_panel_settings</mat-icon>
            <span>Operasyon</span>
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly catalog = inject(Catalog);
  readonly workingDays = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
}
