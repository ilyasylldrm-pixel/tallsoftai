import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import type { ServiceItem } from '../../models/catalog.model';
import { Cart } from '../../services/cart';

@Component({
  selector: 'app-service-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <article class="flex flex-col h-full bg-white border border-[#e2e0ff] hover:border-[#564fcc] rounded-2xl overflow-hidden shadow-sm transition-colors">
      <div class="h-48 bg-[#f8f7ff] p-5 flex items-center justify-center border-b border-[#e2e0ff]">
        <img
          [src]="service().image"
          [alt]="service().imageAlt"
          referrerpolicy="no-referrer"
          class="max-h-full max-w-full object-contain"
        />
      </div>

      <div class="flex-1 p-5 sm:p-6 flex flex-col">
        <p class="text-[11px] font-semibold text-[#564fcc] uppercase tracking-wider">
          {{ service().number }} {{ service().kicker }}
        </p>
        <h3 class="mt-2 font-display text-lg font-bold text-[#161433] leading-snug">
          {{ service().title }}
        </h3>
        <p class="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
          {{ service().summary }}
        </p>

        <div class="mt-5 pt-4 border-t border-[#f0efff] flex items-center justify-between gap-3">
          <div>
            <p class="text-[11px] text-slate-500">Başlangıç</p>
            <p class="font-display text-lg font-bold text-[#161433] tabular-nums">
              {{ cart.formatTL(service().basePrice) }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <a
              [routerLink]="['/urunler', service().id]"
              class="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#d3d0ff] text-xs font-semibold text-[#161433] hover:bg-[#f0efff]"
            >
              <span>Detay</span>
              <mat-icon class="text-[15px] w-[15px] h-[15px]">arrow_forward</mat-icon>
            </a>
            <button
              type="button"
              (click)="addToCartClicked.emit(service())"
              class="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
            >
              <mat-icon class="text-[15px] w-[15px] h-[15px]">add_shopping_cart</mat-icon>
              <span>Sepete Ekle</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  `,
})
export class ServiceCard {
  readonly cart = inject(Cart);
  readonly service = input.required<ServiceItem>();
  readonly addToCartClicked = output<ServiceItem>();
}
