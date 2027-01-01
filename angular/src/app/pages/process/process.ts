import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-process',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Başvuru Süreci</p>
      <h1 class="font-display text-3xl font-bold text-[#161433] mt-1 mb-8">4 Adımda Teslimat ve Kurulum</h1>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        @for (step of steps; track step.num) {
          <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-2">
            <p class="font-mono text-2xl font-bold text-[#564fcc]">{{ step.num }}</p>
            <h2 class="font-display text-lg font-bold text-[#161433]">{{ step.title }}</h2>
            <p class="text-sm text-slate-600 leading-relaxed">{{ step.desc }}</p>
          </div>
        }
      </div>
      <div class="mt-8">
        <a routerLink="/urunler" class="inline-flex px-5 py-2.5 rounded-xl bg-[#564fcc] text-white text-sm font-semibold">
          Paketleri İncele
        </a>
      </div>
    </section>
  `,
})
export class Process implements OnInit {
  private readonly seo = inject(Seo);

  readonly steps = [
    { num: '01', title: 'Paket Seçimi', desc: 'İhtiyacınıza uygun e-İmza, e-Fatura, Mali Mühür veya KEP paketini seçin.' },
    { num: '02', title: 'Kimlik Doğrulama', desc: 'e-Devlet üzerinden dakikalar içinde güvenli başvuru onayını tamamlayın.' },
    { num: '03', title: 'Hızlı Teslimat', desc: 'Konya ofisten 15 dk elden teslim veya 81 ile aynı gün sigortalı kargo.' },
    { num: '04', title: 'Ücretsiz Kurulum', desc: 'Uzman ekibimiz uzaktan bağlantı ile tüm sürücü ve imzalama ayarlarını yapar.' },
  ];

  ngOnInit(): void {
    this.seo.update('Başvuru Süreci', 'e-İmza ve e-Fatura başvuru, teslimat ve ücretsiz kurulum adımları.');
  }
}
