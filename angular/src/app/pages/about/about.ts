import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../../services/catalog';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-6">
      <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Hakkımızda</p>
      <h1 class="font-display text-3xl sm:text-4xl font-bold text-[#161433]">
        2017’den Beri Konya Merkezli Güvenilir e-Dönüşüm Ortağınız
      </h1>
      <p class="text-base text-slate-600 max-w-3xl leading-relaxed">
        {{ catalog.company().brandName }}, 5070 sayılı Elektronik İmza Kanunu kapsamında BTK onaylı Arkİmza yetkili satıcısı olarak bireysel ve kurumsal kullanıcılara e-İmza, e-Fatura, e-Arşiv, e-İrsaliye, Mali Mühür ve KEP çözümleri sunar.
      </p>
      <a routerLink="/iletisim" class="inline-flex px-5 py-2.5 rounded-xl bg-[#564fcc] text-white text-sm font-semibold">
        Bizimle İletişime Geçin
      </a>
    </section>
  `,
})
export class About implements OnInit {
  readonly catalog = inject(Catalog);
  private readonly seo = inject(Seo);

  ngOnInit(): void {
    this.seo.update('Hakkımızda', 'TALLSOFT 2017 yılından bu yana Konya merkezli e-dönüşüm ve yazılım destek hizmetleri sunar.');
  }
}
