import { Injectable, computed, effect, signal } from '@angular/core';
import type { CartItem } from '../models/cart.model';

const CART_STORAGE_KEY = 'tallsoft_angular_cart_v1';

@Injectable({ providedIn: 'root' })
export class Cart {
  private readonly itemsState = signal<CartItem[]>(this.readInitialCart());

  readonly items = this.itemsState.asReadonly();

  readonly totalItemCount = computed(() =>
    this.itemsState().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly grandTotal = computed(() =>
    this.itemsState().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );

  constructor() {
    effect(() => {
      const current = this.itemsState();
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(current));
        } catch {
          // Ignore storage quota errors
        }
      }
    });
  }

  private readInitialCart(): CartItem[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  addItem(item: CartItem): void {
    this.itemsState.update((prev) => {
      const idx = prev.findIndex((x) => x.productId === item.productId);
      if (idx === -1) return [...prev, item];
      return prev.map((x, i) =>
        i === idx
          ? {
              ...x,
              unitPrice: item.unitPrice,
              quantity: x.quantity + item.quantity,
              parameterSummary: item.parameterSummary,
            }
          : x,
      );
    });
  }

  updateQuantity(productId: string, delta: number): void {
    this.itemsState.update((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item,
      ),
    );
  }

  removeItem(productId: string): void {
    this.itemsState.update((prev) => prev.filter((item) => item.productId !== productId));
  }

  clear(): void {
    this.itemsState.set([]);
  }

  formatTL(amount: number): string {
    return `${new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount)} ₺`;
  }
}
