import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthSession {
  // Server-verified Bearer token kept strictly in JS memory (never localStorage/sessionStorage)
  private readonly tokenState = signal<string>('');

  readonly token = this.tokenState.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenState().length > 0);

  setToken(token: string): void {
    this.tokenState.set(token);
  }

  clear(): void {
    this.tokenState.set('');
  }
}
