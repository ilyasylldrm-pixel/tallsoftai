import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { TALLSOFT_ASSETS } from '../data/tallsoftData';

export type PaymentMethodId = 'kredi-karti' | 'havale-eft' | 'ofiste-odeme';
export type BillingTypeId = 'kurumsal' | 'bireysel';
export type EfaturaKontorId =
  | '100'
  | '250'
  | '500'
  | '750'
  | '1000'
  | '1500'
  | '2000'
  | '2500'
  | '3000'
  | '3500'
  | '5000'
  | '7500'
  | '10000'
  | '15000'
  | '20000'
  | '25000'
  | '35000'
  | '50000';

export const EFATURA_KONTOR_TIERS: {
  id: EfaturaKontorId;
  label: string;
  defaultPrice: number;
}[] = [
  { id: '100', label: '100 Kontör', defaultPrice: 900 },
  { id: '250', label: '250 Kontör', defaultPrice: 1800 },
  { id: '500', label: '500 Kontör', defaultPrice: 3000 },
  { id: '750', label: '750 Kontör', defaultPrice: 3900 },
  { id: '1000', label: '1.000 Kontör', defaultPrice: 4800 },
  { id: '1500', label: '1.500 Kontör', defaultPrice: 6900 },
  { id: '2000', label: '2.000 Kontör', defaultPrice: 8400 },
  { id: '2500', label: '2.500 Kontör', defaultPrice: 9600 },
  { id: '3000', label: '3.000 Kontör', defaultPrice: 10800 },
  { id: '3500', label: '3.500 Kontör', defaultPrice: 12000 },
  { id: '5000', label: '5.000 Kontör', defaultPrice: 15600 },
  { id: '7500', label: '7.500 Kontör', defaultPrice: 21600 },
  { id: '10000', label: '10.000 Kontör', defaultPrice: 27600 },
  { id: '15000', label: '15.000 Kontör', defaultPrice: 39600 },
  { id: '20000', label: '20.000 Kontör', defaultPrice: 50400 },
  { id: '25000', label: '25.000 Kontör', defaultPrice: 57600 },
  { id: '35000', label: '35.000 Kontör', defaultPrice: 76800 },
  { id: '50000', label: '50.000 Kontör', defaultPrice: 90000 },
];

export const getEfaturaKontorPriceKey = (kontorId: EfaturaKontorId): string =>
  `e-fatura:${kontorId}`;

export interface CartItem {
  productId: string;
  productTitle: string;
  imageSrc: string;
  unitPrice: number;
  quantity: number;
  // E-İMZA
  eimzaType: 'yeni';
  eimzaDuration: '3-yil';
  eimzaDelivery: 'ofis' | 'kargo';
  // E-FATURA
  efaturaKontor: EfaturaKontorId;
  efaturaModules: string[];
  efaturaCompanyType: 'sahis' | 'tuzel';
  efaturaIntegration: 'portal' | 'erp';
  // MALİ MÜHÜR
  maliProcessType: 'ilk-basvuru' | 'yenileme';
  maliExtras: string[];
  // KEP
  kepAccountType: 'kurumsal' | 'bireysel';
  kepDuration: '1-yil' | '2-yil' | '3-yil';
  kepPacket: 'alici' | '20-ileti' | '100-ileti';
  kepEimzaStatus: 'var' | 'yok';
}

export interface SubmittedOrderRecord {
  refCode: string;
  createdAt: string;
  items: {
    productId: string;
    productTitle: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    parameterSummary: string;
  }[];
  grandTotal: number;
  paymentMethodLabel: string;
  paymentStatus?: 'odendi' | 'bekliyor' | 'ofiste' | 'iade';
  paycellReference?: string;
  maskedCard?: string;
  billingTypeLabel: string;
  customerName: string;
  phone: string;
  city: string;
  deliveryAddress: string;
}

export const DEFAULT_PRODUCT_PRICES: Record<string, number> = {
  'e-imza': 2500,
  'e-fatura': 900,
  'e-fatura:100': 900,
  'e-fatura:250': 1800,
  'e-fatura:500': 3000,
  'e-fatura:750': 3900,
  'e-fatura:1000': 4800,
  'e-fatura:1500': 6900,
  'e-fatura:2000': 8400,
  'e-fatura:2500': 9600,
  'e-fatura:3000': 10800,
  'e-fatura:3500': 12000,
  'e-fatura:5000': 15600,
  'e-fatura:7500': 21600,
  'e-fatura:10000': 27600,
  'e-fatura:15000': 39600,
  'e-fatura:20000': 50400,
  'e-fatura:25000': 57600,
  'e-fatura:35000': 76800,
  'e-fatura:50000': 90000,
  'mali-muhur': 2950,
  kep: 1450,
};

export const PRODUCT_PRIMARY_IMAGES: Record<string, string> = {
  'e-imza': '/assets/aistudio/1_c4eca886.png',
  'e-fatura': TALLSOFT_ASSETS.efaturaBelge,
  'mali-muhur': TALLSOFT_ASSETS.maliMuhurToken,
  kep: TALLSOFT_ASSETS.kepLogo,
};

export const PRODUCT_DISPLAY_TITLES: Record<string, string> = {
  'e-imza': 'e-İmza (Elektronik İmza)',
  'e-fatura': 'e-Fatura, e-Arşiv & e-İrsaliye',
  'mali-muhur': 'Mali Mühür Başvuru & Kurulum Desteği',
  kep: 'KEP (Kayıtlı Elektronik Posta)',
};

export const formatPriceTL = (amount: number): string =>
  `${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)} ₺`;

export const supportsQuantity = (productId: string): boolean =>
  productId === 'e-imza' || productId === 'mali-muhur';

const LEGACY_PRICE_STORAGE_KEY = 'tallsoft_product_prices_v1';
const PRICE_STORAGE_KEY = 'tallsoft_product_prices_v2';
const CART_STORAGE_KEY = 'tallsoft_cart_items_v1';
const ORDERS_STORAGE_KEY = 'tallsoft_submitted_orders_v1';

const readStoredPrices = (): Record<string, number> => {
  try {
    const rawV2 = window.localStorage.getItem(PRICE_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Record<string, unknown>;
      const merged: Record<string, number> = { ...DEFAULT_PRODUCT_PRICES };
      for (const key of Object.keys(DEFAULT_PRODUCT_PRICES)) {
        const val = Number(parsed[key]);
        if (Number.isFinite(val) && val >= 0) {
          merged[key] = val;
        }
      }
      return merged;
    }

    // Migrate non-e-fatura custom prices from v1 while adopting the updated e-fatura barem price list
    const merged: Record<string, number> = { ...DEFAULT_PRODUCT_PRICES };
    const rawV1 = window.localStorage.getItem(LEGACY_PRICE_STORAGE_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as Record<string, unknown>;
      for (const key of Object.keys(DEFAULT_PRODUCT_PRICES)) {
        if (key === 'e-fatura' || key.startsWith('e-fatura:')) continue;
        const val = Number(parsedV1[key]);
        if (Number.isFinite(val) && val >= 0) {
          merged[key] = val;
        }
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_PRODUCT_PRICES };
  }
};

const readStoredCart = (initialPrices: Record<string, number>): CartItem[] => {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const needsEfaturaPriceSync = !window.localStorage.getItem(PRICE_STORAGE_KEY);
    return (parsed as CartItem[]).map((item) => {
      if (item.productId === 'e-fatura') {
        const validTier = EFATURA_KONTOR_TIERS.some((t) => t.id === item.efaturaKontor);
        const kontorId: EfaturaKontorId = validTier ? item.efaturaKontor : '100';
        if (needsEfaturaPriceSync || !validTier) {
          const syncedPrice =
            initialPrices[getEfaturaKontorPriceKey(kontorId)] ??
            DEFAULT_PRODUCT_PRICES[getEfaturaKontorPriceKey(kontorId)] ??
            900;
          return { ...item, efaturaKontor: kontorId, unitPrice: syncedPrice };
        }
      }
      return item;
    });
  } catch {
    return [];
  }
};

const readStoredOrders = (): SubmittedOrderRecord[] => {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmittedOrderRecord[]) : [];
  } catch {
    return [];
  }
};

export const createDefaultCartItem = (
  productId: string,
  unitPrice: number,
  productTitle?: string,
): CartItem => ({
  productId,
  productTitle: productTitle || PRODUCT_DISPLAY_TITLES[productId] || productId,
  imageSrc: PRODUCT_PRIMARY_IMAGES[productId] || PRODUCT_PRIMARY_IMAGES['e-imza'],
  unitPrice,
  quantity: 1,
  eimzaType: 'yeni',
  eimzaDuration: '3-yil',
  eimzaDelivery: 'ofis',
  efaturaKontor: '100',
  efaturaModules: ['e-Fatura', 'e-Arşiv'],
  efaturaCompanyType: 'tuzel',
  efaturaIntegration: 'portal',
  maliProcessType: 'ilk-basvuru',
  maliExtras: ['Kamu SM Başvuru Takibi', 'Uzaktan PIN & Sürücü Kurulumu'],
  kepAccountType: 'kurumsal',
  kepDuration: '1-yil',
  kepPacket: '20-ileti',
  kepEimzaStatus: 'var',
});

interface CartContextValue {
  items: CartItem[];
  prices: Record<string, number>;
  submittedOrders: SubmittedOrderRecord[];
  totalItemCount: number;
  grandTotal: number;
  getProductPrice: (productId: string) => number;
  setProductPrice: (productId: string, price: number) => void;
  addToCart: (productId: string, productTitle?: string, patch?: Partial<CartItem>) => void;
  updateCartItem: (productId: string, patch: Partial<CartItem>) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  recordSubmittedOrder: (order: SubmittedOrderRecord) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [prices, setPrices] = useState<Record<string, number>>(() => readStoredPrices());
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart(prices));
  const [submittedOrders, setSubmittedOrders] = useState<SubmittedOrderRecord[]>(() =>
    readStoredOrders(),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(prices));
    } catch {
      // Ignore storage errors
    }
  }, [prices]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(submittedOrders));
    } catch {
      // Ignore storage errors
    }
  }, [submittedOrders]);

  const getProductPrice = (productId: string): number =>
    prices[productId] ?? DEFAULT_PRODUCT_PRICES[productId] ?? 2450;

  const setProductPrice = (productId: string, price: number) => {
    const rounded = Math.max(0, Math.round(price * 100) / 100);
    setPrices((prev) => ({ ...prev, [productId]: rounded }));
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          return { ...item, unitPrice: rounded };
        }
        if (
          item.productId === 'e-fatura' &&
          productId === getEfaturaKontorPriceKey(item.efaturaKontor)
        ) {
          return { ...item, unitPrice: rounded };
        }
        return item;
      }),
    );
  };

  const addToCart = (productId: string, productTitle?: string, patch?: Partial<CartItem>) => {
    const effectivePriceKey =
      productId === 'e-fatura' && patch?.efaturaKontor
        ? getEfaturaKontorPriceKey(patch.efaturaKontor)
        : productId;
    const currentPrice = patch?.unitPrice ?? getProductPrice(effectivePriceKey);
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? {
                ...item,
                ...patch,
                unitPrice: currentPrice,
                quantity: supportsQuantity(productId) ? (patch?.quantity ?? item.quantity) : 1,
              }
            : item,
        );
      }
      return [
        ...prev,
        {
          ...createDefaultCartItem(productId, currentPrice, productTitle),
          ...patch,
          unitPrice: currentPrice,
        },
      ];
    });
  };

  const updateCartItem = (productId: string, patch: Partial<CartItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, ...patch } : item)),
    );
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (productId: string) => items.some((item) => item.productId === productId);

  const recordSubmittedOrder = (order: SubmittedOrderRecord) => {
    setSubmittedOrders((prev) => [order, ...prev].slice(0, 20));
  };

  const totalItemCount = items.reduce(
    (sum, item) => sum + (supportsQuantity(item.productId) ? item.quantity : 1),
    0,
  );

  const grandTotal = items.reduce(
    (sum, item) => sum + item.unitPrice * (supportsQuantity(item.productId) ? item.quantity : 1),
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        prices,
        submittedOrders,
        totalItemCount,
        grandTotal,
        getProductPrice,
        setProductPrice,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        isInCart,
        recordSubmittedOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
