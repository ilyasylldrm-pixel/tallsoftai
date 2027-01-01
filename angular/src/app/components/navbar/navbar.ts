import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Cart } from '../../services/cart';
import { Catalog } from '../../services/catalog';

interface NavLinkItem {
  path: string;
  label: string;
  exact?: boolean;
  hasDropdown?: boolean;
}

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  host: {
    '(document:keydown.escape)': 'closeAllMenus()',
  },
  template: `
    <header class="relative z-40 bg-gradient-to-r from-[#564fcc] via-[#6c63ff] to-[#564fcc] border-b-[3px] border-[#c4c1ff]">
      <div class="w-full px-3 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-4">
        <a
          routerLink="/"
          (click)="closeAllMenus()"
          aria-label="TALLSOFT Ana Sayfa"
          class="relative z-10 order-1 inline-flex items-center justify-center w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] p-1.5 sm:p-2 overflow-hidden bg-white border border-[#d3d0ff]/80 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.18)] hover:border-white transition-colors shrink-0"
        >
          <img
            src="/assets/aistudio/dark-transparent_e8266828.png"
            alt="TALLSOFT"
            referrerpolicy="no-referrer"
            class="w-full h-full object-contain"
          />
        </a>

        <div class="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:-mx-4 flex items-center justify-between h-[54px] sm:h-[60px] gap-2 md:gap-4 bg-white border border-[#d3d0ff]/80 lg:border-x-0 rounded-xl lg:rounded-none px-2.5 md:px-5 shadow-[0_8px_24px_rgba(22,20,51,0.16)] min-w-0">
          <nav
            aria-label="Ana menü"
            class="hidden md:flex flex-1 items-center justify-center gap-3 lg:gap-4 xl:gap-6 text-[13px] lg:text-[13px] xl:text-[15px] font-semibold text-[#2b2866]/90 min-w-0"
          >
            @for (link of navLinks; track link.path) {
              @if (link.hasDropdown) {
                <div
                  class="relative shrink-0"
                  (mouseenter)="productsOpen.set(true)"
                  (mouseleave)="productsOpen.set(false)"
                >
                  <button
                    type="button"
                    (click)="toggleProductsMenu()"
                    [attr.aria-expanded]="productsOpen()"
                    class="inline-flex items-center gap-1 py-1 hover:text-[#161433] transition-colors whitespace-nowrap"
                  >
                    <span>{{ link.label }}</span>
                    <mat-icon class="text-[18px] w-[18px] h-[18px] text-[#564fcc]">expand_more</mat-icon>
                  </button>

                  @if (productsOpen()) {
                    <div class="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50 w-60 text-left">
                      <div class="bg-white border border-[#d3d0ff] rounded-xl shadow-md p-1.5 space-y-0.5">
                        @for (prod of catalog.productLinks(); track prod.id) {
                          <a
                            [routerLink]="['/urunler', prod.id]"
                            (click)="closeAllMenus()"
                            class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[#161433] hover:bg-[#f0efff] hover:text-[#564fcc] transition-colors"
                          >
                            <span class="min-w-0">
                              <span class="block text-sm font-bold leading-tight">{{ prod.label }}</span>
                              <span class="block text-[11px] font-normal text-slate-500 truncate">{{ prod.subtitle }}</span>
                            </span>
                            <mat-icon class="text-[16px] w-4 h-4 text-[#a7a1ff]">chevron_right</mat-icon>
                          </a>
                        }
                        <div class="pt-1.5 mt-1 border-t border-[#e2e0ff]">
                          <a
                            routerLink="/urunler"
                            (click)="closeAllMenus()"
                            class="block w-full px-3 py-2 text-xs font-semibold text-[#564fcc] hover:bg-[#f0efff] rounded-lg text-center"
                          >
                            Tüm Ürünleri Görüntüle
                          </a>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <a
                  [routerLink]="link.path"
                  routerLinkActive="text-[#161433] font-bold underline decoration-[#6c63ff] decoration-2 underline-offset-8"
                  [routerLinkActiveOptions]="{ exact: link.exact === true }"
                  (click)="closeAllMenus()"
                  class="py-1 hover:text-[#161433] transition-colors whitespace-nowrap shrink-0"
                >
                  {{ link.label }}
                </a>
              }
            }
          </nav>

          <button
            type="button"
            (click)="toggleMobileMenu()"
            [attr.aria-expanded]="mobileMenuOpen()"
            aria-label="Menüyü aç veya kapat"
            class="md:hidden inline-flex items-center gap-2 px-2.5 h-10 text-base font-semibold text-[#161433] hover:bg-[#f0efff] rounded-lg"
          >
            <mat-icon>{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
            <span>Menü</span>
          </button>
        </div>

        <!-- Right Cards: Sepetim -> e-Fatura Portalına Giriş -> Erp Giriş -->
        <div class="relative z-10 order-2 lg:order-3 ml-auto lg:ml-0 grid grid-cols-3 gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0">
          <a
            routerLink="/sepetim"
            routerLinkActive="ring-2 ring-[#ea8335]/50 bg-[#f0efff]"
            (click)="closeAllMenus()"
            class="relative box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 bg-white hover:bg-[#f0efff] text-[#161433] border border-[#d3d0ff]/80 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.18)] text-center transition-colors"
          >
            <span
              class="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center justify-center min-w-[18px] sm:min-w-[22px] h-[18px] sm:h-[22px] px-1 rounded-md text-[10px] sm:text-xs font-mono font-bold tabular-nums"
              [class]="cart.totalItemCount() > 0 ? 'bg-[#ea8335] text-white' : 'bg-[#f0efff] text-[#564fcc]'"
            >
              {{ cart.totalItemCount() }}
            </span>
            <span class="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#f0efff] border-2 border-[#ea8335]">
              <mat-icon class="text-[18px] w-[18px] h-[18px] text-[#564fcc]">shopping_cart</mat-icon>
            </span>
            <span class="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight flex flex-col items-center">
              <span>Sepetim</span>
              @if (cart.totalItemCount() > 0) {
                <span class="hidden sm:block text-[10px] xl:text-[11px] font-mono text-[#564fcc] mt-0.5 tabular-nums">
                  {{ cart.formatTL(cart.grandTotal()) }}
                </span>
              }
            </span>
          </a>

          <a
            href="https://fatura.tallsoft.com.tr/"
            target="_blank"
            rel="noopener noreferrer"
            class="box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 bg-[#201e4c] hover:bg-[#161433] text-white border border-[#a7a1ff]/40 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.24)] text-center transition-colors"
          >
            <span class="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#6c63ff]/30 border-2 border-[#ea8335]">
              <mat-icon class="text-[18px] w-[18px] h-[18px] text-[#c4c1ff]">login</mat-icon>
            </span>
            <span class="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight">
              e-Fatura Portalına Giriş
            </span>
          </a>

          <a
            href="https://erp.tallsoft.com.tr/"
            target="_blank"
            rel="noopener noreferrer"
            class="box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 bg-[#201e4c] hover:bg-[#161433] text-white border border-[#a7a1ff]/40 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.24)] text-center transition-colors"
          >
            <span class="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#6c63ff]/30 border-2 border-[#ea8335]">
              <mat-icon class="text-[18px] w-[18px] h-[18px] text-[#c4c1ff]">layers</mat-icon>
            </span>
            <span class="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight">
              Erp Giriş
            </span>
          </a>
        </div>
      </div>

      @if (mobileMenuOpen()) {
        <div class="md:hidden w-full px-3 sm:px-6 pb-3.5">
          <nav aria-label="Mobil menü" class="bg-white border border-[#d3d0ff] rounded-xl px-4 py-2 divide-y divide-[#f0efff]">
            @for (link of navLinks; track link.path) {
              <a
                [routerLink]="link.path"
                (click)="closeAllMenus()"
                class="py-3 flex items-center text-base font-medium text-[#201e4c] hover:text-[#564fcc]"
              >
                {{ link.label }}
              </a>
            }
            <a
              routerLink="/operasyon"
              (click)="closeAllMenus()"
              class="py-3 flex items-center gap-2 text-base font-semibold text-[#564fcc]"
            >
              <mat-icon class="text-[18px] w-[18px] h-[18px]">admin_panel_settings</mat-icon>
              <span>Operasyon</span>
            </a>
          </nav>
        </div>
      }
    </header>
  `,
})
export class Navbar {
  readonly catalog = inject(Catalog);
  readonly cart = inject(Cart);

  readonly mobileMenuOpen = signal(false);
  readonly productsOpen = signal(false);

  readonly navLinks: readonly NavLinkItem[] = [
    { path: '/', label: 'Anasayfa', exact: true },
    { path: '/urunler', label: 'Ürünler', hasDropdown: true },
    { path: '/surec', label: 'Süreç' },
    { path: '/hakkimizda', label: 'Hakkımızda' },
    { path: '/sss', label: 'S.S.S' },
    { path: '/teknik-destek', label: 'Teknik Destek' },
    { path: '/iletisim', label: 'İletişim' },
  ];

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  toggleProductsMenu(): void {
    this.productsOpen.update((v) => !v);
  }

  closeAllMenus(): void {
    this.mobileMenuOpen.set(false);
    this.productsOpen.set(false);
  }
}
