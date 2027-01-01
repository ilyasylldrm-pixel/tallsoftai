import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Seo } from '../../services/seo';
import type { BlogArticleSummary } from '../../models/catalog.model';

@Component({
  selector: 'app-blog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">Blog & Rehberler</p>
          <h1 class="font-display text-3xl font-bold text-[#161433] mt-1">81 İl ve 973 İlçe e-Dönüşüm Rehberi</h1>
        </div>
        <input
          type="search"
          [formControl]="searchControl"
          placeholder="İl, ilçe veya konu ara..."
          class="w-full sm:w-72 px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm"
        />
      </div>

      <div class="flex flex-wrap gap-2">
        <button type="button" (click)="category.set('all')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold" [class]="category() === 'all' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'border-[#d3d0ff]'">Tümü</button>
        <button type="button" (click)="category.set('genel')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold" [class]="category() === 'genel' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'border-[#d3d0ff]'">Genel Rehber</button>
        <button type="button" (click)="category.set('il')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold" [class]="category() === 'il' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'border-[#d3d0ff]'">81 İl Rehberi</button>
        <button type="button" (click)="category.set('ilce')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold" [class]="category() === 'ilce' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'border-[#d3d0ff]'">İlçe Rehberleri</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        @for (post of filteredPosts(); track post.slug) {
          <article class="bg-white border border-[#e2e0ff] rounded-2xl p-5 flex flex-col gap-2">
            <span class="text-[11px] font-semibold text-[#564fcc] uppercase">{{ post.province || 'Türkiye Geneli' }}</span>
            <h2 class="font-display text-lg font-bold text-[#161433] leading-snug">{{ post.title }}</h2>
            <p class="text-sm text-slate-600 leading-relaxed flex-1">{{ post.excerpt }}</p>
            <a routerLink="/iletisim" class="text-xs font-semibold text-[#564fcc] hover:text-[#161433] pt-2">
              Hızlı Başvuru ve Bilgi Al →
            </a>
          </article>
        }
      </div>
    </section>
  `,
})
export class Blog implements OnInit {
  private readonly seo = inject(Seo);
  readonly category = signal<'all' | 'genel' | 'il' | 'ilce'>('all');
  readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly searchValue = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  readonly samplePosts: readonly BlogArticleSummary[] = [
    {
      slug: 'konya-selcuklu-e-imza',
      title: 'Konya Selçuklu e-İmza Başvuru ve 15 Dakikada Teslimat',
      excerpt: 'Selçuklu ofisimizden aynı gün elden teslim ve ücretsiz uzaktan kurulum desteği.',
      category: 'ilce',
      province: 'Konya',
      district: 'Selçuklu',
      publishedAt: '2026-12-30',
    },
    {
      slug: 'istanbul-e-imza-efatura-rehberi',
      title: 'İstanbul e-İmza, e-Fatura ve Mali Mühür Rehberi',
      excerpt: 'İstanbul genelinde tüm ilçelere aynı gün sigortalı kargo ve uzaktan aktivasyon.',
      category: 'il',
      province: 'İstanbul',
      publishedAt: '2026-12-30',
    },
    {
      slug: 'e-fatura-gecis-sartlari',
      title: '2026 e-Fatura ve e-Arşiv Zorunluluk Şartları',
      excerpt: 'Ciro limitleri, başvuru adımları ve 2 yıl geçerli kontör paketleri.',
      category: 'genel',
      publishedAt: '2026-12-30',
    },
  ];

  readonly filteredPosts = computed(() => {
    const cat = this.category();
    const q = this.searchValue().trim().toLowerCase();
    return this.samplePosts.filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (!q) return true;
      return `${p.title} ${p.excerpt} ${p.province ?? ''} ${p.district ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  });

  ngOnInit(): void {
    this.seo.update('Blog', 'Türkiye genelinde 81 il ve 973 ilçeyi kapsayan e-İmza, e-Fatura ve Mali Mühür rehberleri.');
  }
}
