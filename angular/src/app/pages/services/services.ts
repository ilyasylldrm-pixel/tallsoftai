import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ServiceCard } from '../../components/service-card/service-card';
import type { ServiceItem } from '../../models/catalog.model';
import { Cart } from '../../services/cart';
import { Catalog } from '../../services/catalog';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-services-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ServiceCard],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <div class="mb-8">
        <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Katalog</p>
        <h1 class="font-display text-3xl font-bold text-[#161433] mt-1">Ürünler ve Çözümler</h1>
        <p class="text-sm text-slate-600 mt-2">
          e-İmza, e-Fatura/e-Arşiv/e-İrsaliye, Mali Mühür ve KEP paketlerini inceleyip doğrudan sepete ekleyebilirsiniz.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @for (item of catalog.services(); track item.id) {
          <app-service-card [service]="item" (addToCartClicked)="handleAdd($event)" />
        }
      </div>
    </section>
  `,
})
export class ServicesPage implements OnInit {
  readonly catalog = inject(Catalog);
  private readonly cart = inject(Cart);
  private readonly router = inject(Router);
  private readonly seo = inject(Seo);

  ngOnInit(): void {
    this.seo.update(
      'Ürünler ve E-Dönüşüm Paketleri',
      'BTK onaylı e-İmza, GİB uyumlu e-Fatura kontör paketleri, Mali Mühür ve KEP çözümleri.',
    );
  }

  handleAdd(service: ServiceItem): void {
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
