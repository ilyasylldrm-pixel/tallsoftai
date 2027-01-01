export type PaymentMethodId = 'kredi-karti' | 'havale-eft' | 'ofiste-odeme';
export type BillingTypeId = 'kurumsal' | 'bireysel';

export interface CartItem {
  productId: string;
  productTitle: string;
  imageSrc: string;
  unitPrice: number;
  quantity: number;
  parameterSummary: string;
}

export interface SubmittedOrder {
  refCode: string;
  createdAt: string;
  grandTotal: number;
  paymentMethod: PaymentMethodId;
  billingType: BillingTypeId;
  customerName: string;
  phone: string;
  city: string;
  deliveryAddress: string;
  items: CartItem[];
}
