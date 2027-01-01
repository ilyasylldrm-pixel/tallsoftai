import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { ServiceCard } from '../../components/service-card/service-card';
import type { ServiceItem } from '../../models/catalog.model';
import { Cart } from '../../services/cart';
import { Catalog } from '../../services/catalog';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule, ServiceCard],
  template: `
    <section class="bg-[#161433] text-white py-14 sm:py-20">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-5">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#c4c1ff]">
            2017’den Beri Konya Merkezli · 81 İl & 973 İlçe
          </p>
          <h1 class="font-display text-3xl sm:text-5xl font-bold leading-tight">
            e-İmza, e-Fatura ve Mali Mühür çözümlerinde hızlı ve güvenli dijital dönüşüm.
          </h1>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            BTK onaylı Arkİmza sertifikaları, GİB uyumlu e-Fatura / e-Arşiv / e-İrsaliye kontör
            paketleri ve ücretsiz uzaktan kurulum desteğiyle tek merkezden çözüm.
          </p>
          <div class="flex flex-wrap items-center gap-3 pt-2">
            <a
              routerLink="/urunler"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
            >
              <mat-icon class="text-[18px] w-[18px] h-[18px]">inventory_2</mat-icon>
              <span>Ürünleri İncele</span>
            </a>
            <a
              routerLink="/iletisim"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#a7a1ff]/40 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
            >
              <mat-icon class="text-[18px] w-[18px] h-[18px]">support_agent</mat-icon>
              <span>Hemen Başvur</span>
            </a>
          </div>
        </div>

        <div class="lg:col-span-5 grid grid-cols-2 gap-4">
          @for (stat of metrics; track stat.label) {
            <div class="bg-[#201e4c] border border-[#a7a1ff]/20 rounded-2xl p-5">
              <p class="font-display text-2xl sm:text-3xl font-bold text-[#c4c1ff] tabular-nums">
                {{ stat.value }}
              </p>
              <p class="text-xs font-semibold text-white mt-1">{{ stat.label }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Çözümlerimiz</p>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#161433] mt-1">
            Tüm e-Dönüşüm Ürünleri
          </h2>
        </div>
        <a routerLink="/urunler" class="inline-flex items-center gap-1 text-sm font-semibold text-[#564fcc] hover:text-[#161433]">
          <span>Tümünü Gör</span>
          <mat-icon class="text-[18px] w-[18px] h-[18px]">arrow_forward</mat-icon>
        </a>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @for (item of catalog.services(); track item.id) {
          <app-service-card [service]="item" (addToCartClicked)="addService($event)" />
        }
      </div>
    </section>
  `,
})
export class Home implements OnInit {
  readonly catalog = inject(Catalog);
  private readonly cart = inject(Cart);
  private readonly router = inject(Router);
  private readonly seo = inject(Seo);

  readonly metrics = [
    { value: '2017', label: 'Kuruluş Yılı · Konya' },
    { value: '15 Dk', label: 'Ortalama Kurulum' },
    { value: '5070', label: 'Sayılı Kanun · BTK' },
    { value: '81 İl', label: 'Aynı Gün Kargo' },
  ];

  ngOnInit(): void {
    this.seo.update(
      'E-İmza, E-Fatura ve Mali Mühür Çözümleri',
      'E-imza, mali mühür ve e-fatura programını online sipariş edin, ücretsiz kurulum desteğiyle hemen kullanmaya başlayın.',
    );
  }

  addService(service: ServiceItem): void {
    this.cart.addItem({
      productId: service.id,
      productTitle: service.title,
      imageSrc: service.image,
      unitPrice: service.basePrice,
      quantity: 1,
      parameterSummary: service.slaLabel,
    });
    void this.router.navigate(['/sepetim']);
  }
}
