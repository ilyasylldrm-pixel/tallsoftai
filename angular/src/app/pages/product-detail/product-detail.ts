import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../services/cart';
import { Catalog } from '../../services/catalog';

@Component({
  selector: 'app-product-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
      @if (service(); as item) {
        <a routerLink="/urunler" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#564fcc] hover:text-[#161433] mb-6">
          <mat-icon class="text-[16px] w-4 h-4">arrow_back</mat-icon>
          <span>Tüm Ürünlere Dön</span>
        </a>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 bg-[#f8f7ff] border border-[#e2e0ff] rounded-2xl p-8 flex items-center justify-center min-h-[300px]">
            <img [src]="item.image" [alt]="item.imageAlt" referrerpolicy="no-referrer" class="max-h-72 object-contain" />
          </div>

          <div class="lg:col-span-7 space-y-5">
            <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">{{ item.kicker }}</p>
            <h1 class="font-display text-3xl font-bold text-[#161433]">{{ item.title }}</h1>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed">{{ item.detailDescription }}</p>

            @if (item.id === 'e-fatura') {
              <div class="space-y-2 pt-2">
                <p class="text-xs font-semibold text-[#161433]">Kontör Paketi Seçin</p>
                <div class="flex flex-wrap gap-2">
                  @for (tier of catalog.efaturaKontorTiers(); track tier.id) {
                    <button
                      type="button"
                      (click)="selectedKontorId.set(tier.id)"
                      class="px-3 py-2 rounded-lg border text-xs font-semibold transition-colors"
                      [class]="selectedKontorId() === tier.id ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'bg-white text-[#161433] border-[#d3d0ff] hover:bg-[#f0efff]'"
                    >
                      {{ tier.label }} · {{ cart.formatTL(tier.price) }}
                    </button>
                  }
                </div>
              </div>
            }

            <ul class="space-y-2 text-sm text-slate-700 pt-2">
              @for (point of item.highlights; track point) {
                <li class="flex items-start gap-2">
                  <mat-icon class="text-[18px] w-[18px] h-[18px] text-emerald-600 shrink-0 mt-0.5">check_circle</mat-icon>
                  <span>{{ point }}</span>
                </li>
              }
            </ul>

            <div class="pt-4 border-t border-[#e2e0ff] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p class="text-xs text-slate-500">Seçili Paket Tutarı</p>
                <p class="font-display text-3xl font-bold text-[#161433] tabular-nums">
                  {{ cart.formatTL(effectivePrice()) }}
                </p>
              </div>
              <button
                type="button"
                (click)="addToCart()"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
              >
                <mat-icon class="text-[18px] w-[18px] h-[18px]">shopping_cart</mat-icon>
                <span>Sepete Ekle</span>
              </button>
            </div>
          </div>
        </div>
      } @else {
        <div class="text-center py-16 space-y-4">
          <h1 class="font-display text-2xl font-bold text-[#161433]">Ürün bulunamadı</h1>
          <a routerLink="/urunler" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#564fcc] text-white text-sm font-semibold">
            <span>Ürünlere Dön</span>
          </a>
        </div>
      }
    </section>
  `,
})
export class ProductDetail {
  readonly catalog = inject(Catalog);
  readonly cart = inject(Cart);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly selectedKontorId = signal<string>('100');

  readonly service = computed(() => this.catalog.getServiceById(this.id()));

  readonly effectivePrice = computed(() => {
    const item = this.service();
    if (!item) return 0;
    if (item.id === 'e-fatura') {
      const tier = this.catalog.efaturaKontorTiers().find((t) => t.id === this.selectedKontorId());
      return tier ? tier.price : item.basePrice;
    }
    return item.basePrice;
  });

  addToCart(): void {
    const item = this.service();
    if (!item) return;
    const summary =
      item.id === 'e-fatura'
        ? `${this.selectedKontorId()} Kontör · 2 Yıl Geçerli`
        : item.slaLabel;
    this.cart.addItem({
      productId: item.id,
      productTitle: item.title,
      imageSrc: item.image,
      unitPrice: this.effectivePrice(),
      quantity: 1,
      parameterSummary: summary,
    });
    void this.router.navigate(['/sepetim']);
  }
}
