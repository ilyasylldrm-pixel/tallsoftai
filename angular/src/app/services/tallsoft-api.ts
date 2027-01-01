import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type {
  AdminAuthStatusResponse,
  AdminAuthTokenResponse,
  ApiKeyCreateResponse,
  ApiKeyListResponse,
  KolayGelsinConfigResponse,
  QuoteItemInput,
  VatanSmsConfigResponse,
} from '../models/api.model';
import { AuthSession } from './auth-session';

@Injectable({ providedIn: 'root' })
export class TallsoftApi {
  private readonly http = inject(HttpClient);
  private readonly session = inject(AuthSession);

  private adminHeaders(): HttpHeaders {
    const token = this.session.token();
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  getVatanSmsConfig(): Observable<VatanSmsConfigResponse> {
    return this.http.get<VatanSmsConfigResponse>('/api/sms/vatansms/config');
  }

  getKolayGelsinConfig(): Observable<KolayGelsinConfigResponse> {
    return this.http.get<KolayGelsinConfigResponse>('/api/shipping/kolaygelsin/config');
  }

  getAdminAuthStatus(): Observable<AdminAuthStatusResponse> {
    return this.http.get<AdminAuthStatusResponse>('/api/admin/auth/status', {
      headers: this.adminHeaders(),
    });
  }

  setupAdminPassword(password: string): Observable<AdminAuthTokenResponse> {
    return this.http.post<AdminAuthTokenResponse>('/api/admin/auth/setup', { password });
  }

  loginAdmin(password: string): Observable<AdminAuthTokenResponse> {
    return this.http.post<AdminAuthTokenResponse>('/api/admin/auth/login', { password });
  }

  logoutAdmin(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      '/api/admin/auth/logout',
      {},
      { headers: this.adminHeaders() },
    );
  }

  listApiKeys(): Observable<ApiKeyListResponse> {
    return this.http.get<ApiKeyListResponse>('/api/admin/api-keys', {
      headers: this.adminHeaders(),
    });
  }

  createApiKey(payload: {
    name: string;
    environment: 'live' | 'test';
    scopes: string[];
    rateLimitPerMin: number;
    expiresInDays: number;
    notes?: string;
  }): Observable<ApiKeyCreateResponse> {
    return this.http.post<ApiKeyCreateResponse>('/api/admin/api-keys', payload, {
      headers: this.adminHeaders(),
    });
  }

  revokeApiKey(id: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `/api/admin/api-keys/${encodeURIComponent(id)}/revoke`,
      {},
      { headers: this.adminHeaders() },
    );
  }

  calculateQuote(apiKey: string, items: QuoteItemInput[]): Observable<unknown> {
    return this.http.post(
      '/api/v1/orders/quote',
      { items },
      { headers: new HttpHeaders({ 'X-API-Key': apiKey }) },
    );
  }
}
