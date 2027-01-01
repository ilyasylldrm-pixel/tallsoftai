import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import type { ApiKeyRecord, KolayGelsinConfigResponse, VatanSmsConfigResponse } from '../../models/api.model';
import { AuthSession } from '../../services/auth-session';
import { Seo } from '../../services/seo';
import { TallsoftApi } from '../../services/tallsoft-api';

type OperasyonTab = 'overview' | 'vatansms' | 'kolaygelsin' | 'apikeys';

@Component({
  selector: 'app-operasyon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-[#f8f7ff] text-[#0b0a19] flex flex-col">
      <header class="h-16 bg-[#161433] text-white px-4 sm:px-8 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <mat-icon class="text-[#c4c1ff]">admin_panel_settings</mat-icon>
          <span class="font-display font-bold text-sm sm:text-base">TALLSOFT Operasyon</span>
        </div>
        <a routerLink="/" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold">
          <mat-icon class="text-[16px] w-4 h-4">arrow_back</mat-icon>
          <span>Siteye Dön</span>
        </a>
      </header>

      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div class="flex flex-wrap gap-2">
          <button type="button" (click)="tab.set('overview')" class="px-4 py-2 rounded-lg text-xs font-semibold border" [class]="tab() === 'overview' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'bg-white border-[#d3d0ff]'">Genel Durum</button>
          <button type="button" (click)="tab.set('vatansms')" class="px-4 py-2 rounded-lg text-xs font-semibold border" [class]="tab() === 'vatansms' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'bg-white border-[#d3d0ff]'">VatanSMS Paneli</button>
          <button type="button" (click)="tab.set('kolaygelsin')" class="px-4 py-2 rounded-lg text-xs font-semibold border" [class]="tab() === 'kolaygelsin' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'bg-white border-[#d3d0ff]'">Kolay Gelsin Kargo</button>
          <button type="button" (click)="tab.set('apikeys')" class="px-4 py-2 rounded-lg text-xs font-semibold border" [class]="tab() === 'apikeys' ? 'bg-[#564fcc] text-white border-[#564fcc]' : 'bg-white border-[#d3d0ff]'">API Anahtarları</button>
        </div>

        @switch (tab()) {
          @case ('overview') {
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-2">
                <h2 class="font-display text-lg font-bold text-[#161433]">VatanSMS Entegrasyonu</h2>
                <p class="text-sm text-slate-600">
                  Durum: {{ smsConfig()?.configured ? 'Hazır' : 'Sunucu anahtarları bekleniyor (.env)' }}
                </p>
              </div>
              <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-2">
                <h2 class="font-display text-lg font-bold text-[#161433]">Kolay Gelsin Kargo</h2>
                <p class="text-sm text-slate-600">
                  Durum: {{ cargoConfig()?.configured ? 'Hazır' : 'Sunucu anahtarları bekleniyor (.env)' }}
                </p>
              </div>
            </div>
          }

          @case ('vatansms') {
            <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-3">
              <h2 class="font-display text-lg font-bold text-[#161433]">VatanSMS Sunucu Durumu</h2>
              <p class="text-sm text-slate-600">Gönderici başlığı: {{ smsConfig()?.defaultSender || 'Tanımlı değil' }}</p>
              @if (smsConfig()?.missingKeys?.length) {
                <p class="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Eksik değişkenler: {{ smsConfig()?.missingKeys?.join(', ') }}
                </p>
              }
            </div>
          }

          @case ('kolaygelsin') {
            <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-3">
              <h2 class="font-display text-lg font-bold text-[#161433]">Kolay Gelsin Kargo Durumu</h2>
              <p class="text-sm text-slate-600">Ortam: {{ cargoConfig()?.env || 'test' }}</p>
              @if (cargoConfig()?.missingKeys?.length) {
                <p class="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Eksik değişkenler: {{ cargoConfig()?.missingKeys?.join(', ') }}
                </p>
              }
            </div>
          }

          @case ('apikeys') {
            @if (!session.isAuthenticated()) {
              <form [formGroup]="loginForm" (ngSubmit)="login()" class="max-w-md bg-white border border-[#d3d0ff] rounded-2xl p-6 space-y-4">
                <h2 class="font-display text-lg font-bold text-[#161433]">API Kasası Girişi</h2>
                <input formControlName="password" type="password" placeholder="Sunucu yönetici şifresi" class="w-full px-3.5 py-2.5 rounded-lg border border-[#d3d0ff] text-sm" />
                @if (error()) {
                  <p class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">{{ error() }}</p>
                }
                <button type="submit" [disabled]="loginForm.invalid" class="w-full py-2.5 rounded-xl bg-[#564fcc] text-white text-sm font-semibold">
                  Kasayı Aç
                </button>
              </form>
            } @else {
              <div class="bg-white border border-[#e2e0ff] rounded-2xl p-6 space-y-4">
                <div class="flex items-center justify-between gap-3">
                  <h2 class="font-display text-lg font-bold text-[#161433]">Tanımlı API Anahtarları</h2>
                  <button type="button" (click)="logout()" class="text-xs font-semibold text-rose-600">Kilitle</button>
                </div>
                @for (k of apiKeys(); track k.id) {
                  <div class="p-3 rounded-xl border border-[#e2e0ff] flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p class="font-semibold text-[#161433]">{{ k.name }}</p>
                      <code class="font-mono text-[#564fcc]">{{ k.maskedKey }}</code>
                    </div>
                    <span class="font-semibold">{{ k.status === 'active' ? 'Aktif' : 'İptal' }}</span>
                  </div>
                } @empty {
                  <p class="text-sm text-slate-500">Henüz kayıtlı API anahtarı yok.</p>
                }
              </div>
            }
          }
        }
      </div>
    </div>
  `,
})
export class Operasyon implements OnInit {
  private readonly api = inject(TallsoftApi);
  readonly session = inject(AuthSession);
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(Seo);

  readonly tab = signal<OperasyonTab>('overview');
  readonly smsConfig = signal<VatanSmsConfigResponse | null>(null);
  readonly cargoConfig = signal<KolayGelsinConfigResponse | null>(null);
  readonly apiKeys = signal<ApiKeyRecord[]>([]);
  readonly error = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.seo.update('Operasyon', 'TALLSOFT yönetim ve entegrasyon paneli.', 'noindex, nofollow');
    this.api.getVatanSmsConfig().subscribe({
      next: (cfg) => this.smsConfig.set(cfg),
      error: () => this.smsConfig.set(null),
    });
    this.api.getKolayGelsinConfig().subscribe({
      next: (cfg) => this.cargoConfig.set(cfg),
      error: () => this.cargoConfig.set(null),
    });
  }

  login(): void {
    if (this.loginForm.invalid) return;
    this.error.set('');
    this.api.loginAdmin(this.loginForm.controls.password.value).subscribe({
      next: (res) => {
        if (res.ok && res.token) {
          this.session.setToken(res.token);
          this.loginForm.reset();
          this.loadApiKeys();
        } else {
          this.error.set(res.error || 'Doğrulama başarısız.');
        }
      },
      error: () => this.error.set('Sunucu doğrulaması yapılamadı.'),
    });
  }

  logout(): void {
    this.api.logoutAdmin().subscribe({ error: () => undefined });
    this.session.clear();
    this.apiKeys.set([]);
  }

  private loadApiKeys(): void {
    this.api.listApiKeys().subscribe({
      next: (res) => this.apiKeys.set(res.keys || []),
      error: () => this.error.set('API anahtarları yüklenemedi.'),
    });
  }
}
