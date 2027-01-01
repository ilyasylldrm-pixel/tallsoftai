import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Catalog } from '../../services/catalog';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-technical-support',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-6">
      <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Teknik Destek</p>
      <h1 class="font-display text-3xl font-bold text-[#161433]">Uzaktan Kurulum ve Sürücü Desteği</h1>
      <p class="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
        Arkİmza USB token sürücüleri, Java ayarları, PDF imzalama testi ve Mali Mühür PIN sıfırlama işlemleri için ekibimiz doğrudan uzaktan destek sağlar.
      </p>
      <a
        [href]="catalog.company().phoneHref"
        class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#161433] text-white text-sm font-semibold"
      >
        <mat-icon class="text-[18px] w-[18px] h-[18px]">call</mat-icon>
        <span>{{ catalog.company().phoneDisplay }}</span>
      </a>
    </section>
  `,
})
export class TechnicalSupport implements OnInit {
  readonly catalog = inject(Catalog);
  private readonly seo = inject(Seo);

  ngOnInit(): void {
    this.seo.update('Teknik Destek', 'Ücretsiz uzaktan e-İmza ve Mali Mühür kurulum desteği.');
  }
}
