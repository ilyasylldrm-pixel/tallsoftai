import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../../services/catalog';

@Component({
  selector: 'app-policy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <aside class="lg:col-span-3 space-y-1">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">Müşteri İlişkileri</p>
        @for (doc of catalog.policies(); track doc.slug) {
          <a
            [routerLink]="['/politika', doc.slug]"
            class="block px-3 py-2 rounded-lg text-sm transition-colors"
            [class]="doc.slug === slug() ? 'bg-[#564fcc] text-white font-semibold' : 'text-[#161433] hover:bg-[#f0efff]'"
          >
            {{ doc.navLabel }}
          </a>
        }
      </aside>

      <article class="lg:col-span-9 bg-white border border-[#e2e0ff] rounded-2xl p-6 sm:p-8 space-y-6">
        @if (activePolicy(); as policy) {
          <div class="border-b border-[#e2e0ff] pb-4">
            <h1 class="font-display text-2xl sm:text-3xl font-bold text-[#161433]">{{ policy.title }}</h1>
            <p class="text-sm text-slate-600 mt-1">{{ policy.subtitle }}</p>
            <p class="text-xs text-slate-400 mt-2">Son güncelleme: {{ policy.updatedAt }}</p>
          </div>
          @for (sec of policy.sections; track sec.heading) {
            <section class="space-y-2">
              <h2 class="font-display text-lg font-bold text-[#161433]">{{ sec.heading }}</h2>
              @for (p of sec.paragraphs; track p) {
                <p class="text-sm text-slate-600 leading-relaxed">{{ p }}</p>
              }
            </section>
          }
        } @else {
          <p class="text-sm text-slate-600">Seçilen politika metni bulunamadı.</p>
        }
      </article>
    </section>
  `,
})
export class Policy {
  readonly catalog = inject(Catalog);
  readonly slug = input.required<string>();
  readonly activePolicy = computed(() => this.catalog.getPolicyBySlug(this.slug()));
}
