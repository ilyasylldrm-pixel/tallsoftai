import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import type { PaymentMethodId } from '../../models/cart.model';
import { Cart } from '../../services/cart';
import { Catalog } from '../../services/catalog';

@Component({
  selector: 'app-cart-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule, ReactiveFormsModule],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
      <h1 class="font-display text-3xl font-bold text-[#161433] mb-6">Sepetim</h1>

      @if (cart.items().length === 0) {
        <div class="bg-[#f8f7ff] border border-[#e2e0ff] rounded-2xl p-10 text-center space-y-4">
          <mat-icon class="text-[48px] w-12 h-12 text-[#a7a1ff]">shopping_cart</mat-icon>
          <p class="text-base font-semibold text-[#161433]">Sepetiniz şu anda boş</p>
          <a routerLink="/urunler" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#564fcc] text-white text-sm font-semibold">
            <mat-icon class="text-[18px] w-[18px] h-[18px]">inventory_2</mat-icon>
            <span>Ürünleri İncele</span>
          </a>
        </div>
      } @else {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-7 space-y-4">
            @for (item of cart.items(); track item.productId) {
              <div class="bg-white border border-[#e2e0ff] rounded-2xl p-4 sm:p-5 flex flex-wrap sm:flex-nowrap items-center gap-4">
                <img [src]="item.imageSrc" [alt]="item.productTitle" referrerpolicy="no-referrer" class="w-20 h-20 object-contain rounded-lg bg-[#f8f7ff] p-2 shrink-0" />
                <div class="flex-1 min-w-0">
                  <h2 class="font-display text-base font-bold text-[#161433]">{{ item.productTitle }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ item.parameterSummary }}</p>
                  <p class="font-mono text-sm font-bold text-[#564fcc] mt-1 tabular-nums">
                    {{ cart.formatTL(item.unitPrice * item.quantity) }}
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" (click)="cart.updateQuantity(item.productId, -1)" class="w-8 h-8 rounded-lg border border-[#d3d0ff] flex items-center justify-center">-</button>
                  <span class="font-mono text-sm w-6 text-center tabular-nums">{{ item.quantity }}</span>
                  <button type="button" (click)="cart.updateQuantity(item.productId, 1)" class="w-8 h-8 rounded-lg border border-[#d3d0ff] flex items-center justify-center">+</button>
                  <button type="button" (click)="cart.removeItem(item.productId)" aria-label="Ürünü kaldır" class="w-8 h-8 rounded-lg border border-rose-200 text-rose-600 flex items-center justify-center">
                    <mat-icon class="text-[18px] w-[18px] h-[18px]">delete</mat-icon>
                  </button>
                </div>
              </div>
            }
          </div>

          <form [formGroup]="checkoutForm" (ngSubmit)="submitOrder()" class="lg:col-span-5 bg-white border border-[#d3d0ff] rounded-2xl p-6 space-y-4">
            <h2 class="font-display text-lg font-bold text-[#161433]">Sipariş Özeti</h2>

            <div class="flex items-center justify-between py-3 border-y border-[#e2e0ff]">
              <span class="text-sm text-slate-600">Genel Toplam</span>
              <span class="font-display text-2xl font-bold text-[#161433] tabular-nums">
                {{ cart.formatTL(cart.grandTotal()) }}
              </span>
            </div>

            <div class="space-y-3">
              <input formControlName="fullName" type="text" placeholder="Ad Soyad / Firma Ünvanı" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
              <input formControlName="phone" type="tel" placeholder="Telefon (05XX XXX XX XX)" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
              <input formControlName="city" type="text" placeholder="İl / İlçe" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
            </div>

            <div class="space-y-2">
              <p class="text-xs font-semibold text-[#161433]">Ödeme Yöntemi</p>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <button type="button" (click)="paymentMethod.set('kredi-karti')" class="px-2 py-2.5 rounded-lg border font-semibold" [class]="paymentMethod() === 'kredi-karti' ? 'bg-[#161433] text-white border-[#161433]' : 'border-[#d3d0ff]'">Kredi Kartı</button>
                <button type="button" (click)="paymentMethod.set('havale-eft')" class="px-2 py-2.5 rounded-lg border font-semibold" [class]="paymentMethod() === 'havale-eft' ? 'bg-[#161433] text-white border-[#161433]' : 'border-[#d3d0ff]'">Havale / EFT</button>
                <button type="button" (click)="paymentMethod.set('ofiste-odeme')" class="px-2 py-2.5 rounded-lg border font-semibold" [class]="paymentMethod() === 'ofiste-odeme' ? 'bg-[#161433] text-white border-[#161433]' : 'border-[#d3d0ff]'">Ofiste</button>
              </div>
            </div>

            @if (paymentMethod() === 'havale-eft') {
              <div class="p-3 rounded-xl bg-[#f8f7ff] border border-[#d3d0ff] text-xs space-y-1">
                <p class="font-semibold text-[#161433]">{{ catalog.company().bankAccountHolder }}</p>
                <p class="font-mono text-[#4c45b3] break-all">{{ catalog.company().bankIbanFormatted }}</p>
              </div>
            }

            <button
              type="submit"
              [disabled]="checkoutForm.invalid"
              class="w-full py-3 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              Siparişi Onayla
            </button>

            @if (confirmedRef()) {
              <p class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                Sipariş talebiniz alındı. Referans: {{ confirmedRef() }}
              </p>
            }
          </form>
        </div>
      }
    </section>
  `,
})
export class CartPage {
  readonly cart = inject(Cart);
  readonly catalog = inject(Catalog);
  private readonly fb = inject(FormBuilder);

  readonly paymentMethod = signal<PaymentMethodId>('kredi-karti');
  readonly confirmedRef = signal<string>('');

  readonly checkoutForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    city: ['', [Validators.required]],
  });

  submitOrder(): void {
    if (this.checkoutForm.invalid) return;
    this.confirmedRef.set(`TS-${Date.now().toString(36).toUpperCase()}`);
  }
}
