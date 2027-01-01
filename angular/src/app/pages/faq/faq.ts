import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <section class="max-w-[960px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">S.S.S</p>
      <h1 class="font-display text-3xl font-bold text-[#161433] mt-1 mb-8">Sıkça Sorulan Sorular</h1>
      <div class="space-y-3">
        @for (item of items; track item.q; let idx = $index) {
          <div class="bg-white border border-[#d3d0ff] rounded-xl overflow-hidden">
            <button
              type="button"
              (click)="toggle(idx)"
              class="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#161433]"
            >
              <span>{{ item.q }}</span>
              <mat-icon class="text-[#564fcc] shrink-0">{{ openIndex() === idx ? 'expand_less' : 'expand_more' }}</mat-icon>
            </button>
            @if (openIndex() === idx) {
              <p class="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{{ item.a }}</p>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class Faq implements OnInit {
  private readonly seo = inject(Seo);
  readonly openIndex = signal<number | null>(0);

  readonly items = [
    {
      q: 'E-imza nereden alınır?',
      a: 'E-imza, BTK onaylı ESHS yetkili satıcılarından alınır. TALLSOFT, Arkİmza yetkili satıcısıdır ve 81 il ile 973 ilçeye gönderim ve ücretsiz kurulum desteği sunar.',
    },
    {
      q: 'E-imza mı, mali mühür mü gerekir?',
      a: 'E-imza gerçek kişilere aittir; UYAP, e-Devlet, EKAP ve MERSİS için kullanılır. Mali mühür ise şirketler (tüzel kişiler) adına e-Fatura ve e-Defter süreçlerinde kullanılır.',
    },
    {
      q: 'Teslimat ve kurulum nasıl yapılır?',
      a: 'Siparişler aynı gün sigortalı kargo ile gönderilir; Konya Selçuklu ofisimizden 15 dakikada elden teslim alabilirsiniz. Kurulum uzaktan bağlantı ile ücretsizdir.',
    },
  ];

  ngOnInit(): void {
    this.seo.update('Sıkça Sorulan Sorular', 'e-İmza, e-Fatura, Mali Mühür ve KEP hakkında en sık sorulan sorular.');
  }

  toggle(idx: number): void {
    this.openIndex.update((curr) => (curr === idx ? null : idx));
  }
}
