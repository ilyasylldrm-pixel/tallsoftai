import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Catalog } from '../../services/catalog';
import { Seo } from '../../services/seo';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <section class="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div class="lg:col-span-5 space-y-5">
        <p class="text-xs font-semibold text-[#564fcc] uppercase tracking-wider">İletişim</p>
        <h1 class="font-display text-3xl font-bold text-[#161433]">Başvuru ve İletişim</h1>
        <p class="text-sm text-slate-600 leading-relaxed">
          e-İmza, e-Fatura, Mali Mühür ve KEP talepleriniz için doğrudan uzman ekibimize ulaşın.
        </p>
        <div class="space-y-3 text-sm text-slate-700 pt-2">
          <p class="flex items-start gap-2.5">
            <mat-icon class="text-[#564fcc] shrink-0">location_on</mat-icon>
            <span>{{ catalog.company().addressLine1 }} {{ catalog.company().addressLine2 }}, {{ catalog.company().districtCity }}</span>
          </p>
          <p class="flex items-center gap-2.5">
            <mat-icon class="text-[#564fcc] shrink-0">call</mat-icon>
            <a [href]="catalog.company().phoneHref" class="font-mono font-semibold text-[#161433]">{{ catalog.company().phoneDisplay }}</a>
          </p>
          <p class="flex items-center gap-2.5">
            <mat-icon class="text-[#564fcc] shrink-0">mail</mat-icon>
            <a [href]="'mailto:' + catalog.company().email" class="hover:text-[#564fcc]">{{ catalog.company().email }}</a>
          </p>
        </div>
      </div>

      <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="lg:col-span-7 bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input formControlName="name" type="text" placeholder="Adınız Soyadınız" class="px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
          <input formControlName="phone" type="tel" placeholder="Telefon Numaranız" class="px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
        </div>
        <input formControlName="email" type="email" placeholder="E-Posta Adresiniz" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
        <select formControlName="topic" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] bg-white text-sm">
          <option value="e-imza">e-İmza Başvurusu / Yenileme</option>
          <option value="e-fatura">e-Fatura / e-Arşiv Kontör</option>
          <option value="mali-muhur">Mali Mühür Desteği</option>
          <option value="kep">KEP Başvurusu</option>
        </select>
        <textarea formControlName="message" rows="4" placeholder="Talebiniz veya sorunuz..." class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm"></textarea>

        <button
          type="submit"
          [disabled]="contactForm.invalid"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-50 text-white text-sm font-semibold"
        >
          <mat-icon class="text-[18px] w-[18px] h-[18px]">send</mat-icon>
          <span>Talebi Gönder</span>
        </button>

        @if (submitted()) {
          <p class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            Talebiniz kaydedildi. En kısa sürede dönüş yapılacaktır.
          </p>
        }
      </form>
    </section>
  `,
})
export class Contact implements OnInit {
  readonly catalog = inject(Catalog);
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(Seo);

  readonly submitted = signal(false);

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    email: ['', [Validators.required, Validators.email]],
    topic: ['e-imza', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(5)]],
  });

  ngOnInit(): void {
    this.seo.update('İletişim ve Başvuru', 'Konya Selçuklu TALLSOFT ofis iletişim bilgileri ve hızlı başvuru formu.');
  }

  onSubmit(): void {
    if (this.contactForm.invalid) return;
    this.submitted.set(true);
    this.contactForm.reset({ topic: 'e-imza' });
  }
}
