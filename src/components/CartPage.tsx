import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Landmark,
  MapPin,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  ReceiptText,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BANK_TRANSFER_INFO, COMPANY_INFO } from '../data/tallsoftData';
import {
  EFATURA_KONTOR_TIERS,
  formatPriceTL,
  getEfaturaKontorPriceKey,
  PRODUCT_DISPLAY_TITLES,
  supportsQuantity,
  useCart,
  type CartItem,
  type EfaturaKontorId,
  type PaymentMethodId,
} from '../context/CartContext';
import { ResilientImage } from './ResilientImage';
import { TurkishAddressFields, type AddressFieldsValue } from './TurkishAddressFields';
import { normalizeTurkish } from '../utils/trAddressData';
import {
  PaycellCardForm,
  type PaycellCardDraft,
  type PaycellChallengeState,
  type PaycellServerConfig,
} from './PaycellCardForm';

interface CartPageProps {
  onBackHome: () => void;
  onSelectProduct: (productId: string) => void;
  onForwardToContact: (configuredSummary: string) => void;
}

interface PaymentOption {
  id: PaymentMethodId;
  label: string;
  detail: string;
  icon: 'card' | 'bank' | 'store';
}

const KONYA_CENTRAL_DISTRICTS = new Set(['meram', 'selçuklu', 'selcuklu', 'karatay']);
const EIMZA_KONYA_OUTER_DISTRICT_SHIPPING_FEE = 250;

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'kredi-karti',
    label: 'Kredi Kartı (Paycell 3D Secure)',
    detail: 'Paycell güvenli ödeme altyapısı ile tek çekim',
    icon: 'card',
  },
  {
    id: 'havale-eft',
    label: 'Banka Havalesi / EFT',
    detail: 'IBAN ile doğrudan havale / EFT transferi',
    icon: 'bank',
  },
  {
    id: 'ofiste-odeme',
    label: 'Ofiste Ödeme (Konya)',
    detail: 'Selçuklu ofisimizde nakit veya kredi kartı ile',
    icon: 'store',
  },
];

const EIMZA_APPLICATION_TYPES = [{ id: 'yeni', label: 'Yeni Başvuru (USB Dahil)' }] as const;
const EIMZA_DURATIONS = [{ id: '3-yil', label: '3 Yıl', note: 'En Avantajlı' }] as const;
const EIMZA_DELIVERY = [
  { id: 'ofis', label: 'Konya Ofisten Elden Teslim (15 Dk)' },
  { id: 'kargo', label: '81 İle Aynı Gün Kargo' },
] as const;

const EFATURA_MODULES = ['e-Fatura', 'e-Arşiv', 'e-İrsaliye', 'e-SMM / e-Müstahsil'] as const;
const EFATURA_COMPANY_TYPES = [
  { id: 'sahis', label: 'Şahıs Firması (e-İmza ile)' },
  { id: 'tuzel', label: 'Limited / A.Ş. (Mali Mühür ile)' },
] as const;
const EFATURA_INTEGRATION = [
  { id: 'portal', label: 'Web ve Mobil Portal' },
  { id: 'erp', label: 'ERP / Muhasebe Entegrasyonu' },
] as const;

const MALIMUHUR_PROCESS_TYPES = [
  { id: 'ilk-basvuru', label: 'İlk Mali Mühür Başvurusu' },
  { id: 'yenileme', label: 'Süre Yenileme / Yeni Cihaz' },
] as const;
const MALIMUHUR_EXTRAS = [
  'Kamu SM Başvuru Takibi',
  'Uzaktan PIN & Sürücü Kurulumu',
  'GİB & e-Defter Aktivasyonu',
] as const;

const KEP_ACCOUNT_TYPES = [
  { id: 'kurumsal', label: 'Kurumsal KEP (Şirket)' },
  { id: 'bireysel', label: 'Bireysel KEP' },
] as const;
const KEP_DURATIONS = [
  { id: '1-yil', label: '1 Yıl' },
  { id: '2-yil', label: '2 Yıl' },
  { id: '3-yil', label: '3 Yıl' },
] as const;
const KEP_PACKETS = [
  { id: 'alici', label: 'Sadece Alıcı (Tebligat)' },
  { id: '20-ileti', label: '20 İleti Paketi' },
  { id: '100-ileti', label: '100+ Kurumsal İleti' },
] as const;
const KEP_EIMZA_STATUS = [
  { id: 'var', label: 'Aktif e-İmzam Var' },
  { id: 'yok', label: 'e-İmza ile Birlikte Talep Ediyorum' },
] as const;

const ALL_SHOP_PRODUCTS = [
  { id: 'e-imza', label: 'E İMZA', subtitle: '3 Yıllık USB Dahil' },
  { id: 'e-fatura', label: 'E FATURA', subtitle: 'e-Fatura, e-Arşiv & Portal' },
  { id: 'mali-muhur', label: 'MALİ MÜHÜR', subtitle: 'Tüzel Kişi Kurulum' },
  { id: 'kep', label: 'KEP', subtitle: 'Kayıtlı Elektronik Posta' },
] as const;

const REQUIRED_DOCS_BY_PRODUCT: {
  id: string;
  title: string;
  subtitle: string;
  documents: string[];
}[] = [
  {
    id: 'mali-muhur',
    title: 'Mali Mühür',
    subtitle: 'Limited ve Anonim Şirketler (Tüzel Kişi)',
    documents: [
      'Güncel vergi levhası',
      'Şirket yetkilisinin T.C. Kimlik bilgileri',
      'Geçerli imza sirküleri',
      'Aktif kurumsal e-posta adresi',
      'Yetkili cep telefonu numarası',
      'Ticaret sicil bilgileri (MERSİS / VKN)',
    ],
  },
  {
    id: 'e-imza',
    title: 'e-İmza (Elektronik İmza)',
    subtitle: '3 Yıllık Nitelikli Elektronik Sertifika',
    documents: [
      'T.C. Kimlik Kartı veya geçerli kimlik belgesi',
      'e-Devlet şifresi (hızlı online kimlik doğrulama için)',
      'Aktif cep telefonu numarası ve e-posta adresi',
    ],
  },
  {
    id: 'e-fatura',
    title: 'e-Fatura, e-Arşiv & e-İrsaliye',
    subtitle: 'GİB Uyumlu e-Belge Aktivasyonu',
    documents: [
      'Şahıs firmaları için aktif e-İmza, şirketler için Mali Mühür',
      'Güncel vergi levhası bilgileri',
      'Yetkili kişi cep telefonu ve e-posta adresi',
    ],
  },
  {
    id: 'kep',
    title: 'KEP (Kayıtlı Elektronik Posta)',
    subtitle: 'Bireysel ve Kurumsal KEP Başvurusu',
    documents: [
      'Bireysel başvurular için T.C. Kimlik Kartı ve aktif e-İmza',
      'Kurumsal başvurular için vergi levhası, ticaret sicil gazetesi ve imza sirküleri',
      'Yetkili kişi cep telefonu ve e-posta adresi',
    ],
  },
];

function buildItemParameterSummary(item: CartItem): string {
  if (item.productId === 'e-imza') {
    const deliveryLabel =
      item.eimzaDelivery === 'ofis' ? 'Konya Ofis Elden Teslim' : '81 İle Aynı Gün Kargo';
    return `Yeni Başvuru (USB Dahil) · 3 Yıl · ${deliveryLabel} · ${item.quantity} Adet`;
  }
  if (item.productId === 'e-fatura') {
    const kontor =
      EFATURA_KONTOR_TIERS.find((p) => p.id === item.efaturaKontor)?.label ?? '100 Kontör';
    const company =
      EFATURA_COMPANY_TYPES.find((c) => c.id === item.efaturaCompanyType)?.label ?? 'Limited / A.Ş.';
    const integration =
      EFATURA_INTEGRATION.find((i) => i.id === item.efaturaIntegration)?.label ?? 'Web Portal';
    return `${kontor} (2 Yıl Kullanım Süresi) · ${item.efaturaModules.join(', ')} · ${company} · ${integration}`;
  }
  if (item.productId === 'mali-muhur') {
    const process =
      MALIMUHUR_PROCESS_TYPES.find((p) => p.id === item.maliProcessType)?.label ??
      'İlk Mali Mühür Başvurusu';
    return `${process} · 3 Yıl · ${item.quantity} Adet · ${item.maliExtras.join(', ')}`;
  }
  if (item.productId === 'kep') {
    const account =
      KEP_ACCOUNT_TYPES.find((a) => a.id === item.kepAccountType)?.label ?? 'Kurumsal KEP';
    const duration = KEP_DURATIONS.find((d) => d.id === item.kepDuration)?.label ?? '1 Yıl';
    const packet = KEP_PACKETS.find((p) => p.id === item.kepPacket)?.label ?? '20 İleti Paketi';
    return `${account} · ${duration} · ${packet}`;
  }
  return `${item.quantity} Adet`;
}

export function CartPage({ onBackHome, onSelectProduct, onForwardToContact }: CartPageProps) {
  const {
    items,
    submittedOrders,
    grandTotal,
    totalItemCount,
    getProductPrice,
    setProductPrice,
    addToCart,
    updateCartItem,
    removeFromCart,
    recordSubmittedOrder,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('kredi-karti');
  // Fatura Bilgileri
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [taxOrTcNo, setTaxOrTcNo] = useState('');
  const [taxOffice, setTaxOffice] = useState('');
  const [billingAddress, setBillingAddress] = useState<AddressFieldsValue>({
    city: 'Konya',
    district: '',
    neighborhood: '',
    street: '',
    doorNo: '',
    detail: '',
  });
  // Adres Bilgileri
  const [sameAddress, setSameAddress] = useState(true);
  const [deliveryName, setDeliveryName] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryTaxOrTcNo, setDeliveryTaxOrTcNo] = useState('');
  const [deliveryTaxOffice, setDeliveryTaxOffice] = useState('');
  const [deliveryEmail, setDeliveryEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState<AddressFieldsValue>({
    city: 'Konya',
    district: '',
    neighborhood: '',
    street: '',
    doorNo: '',
    detail: '',
  });
  const [orderNote, setOrderNote] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedPaycellInfo, setSubmittedPaycellInfo] = useState<{
    referenceNumber: string;
    maskedCard: string;
    approvalCode?: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<'iban' | 'holder' | null>(null);

  // Paycell 3D Secure state (kept strictly in memory, never persisted to localStorage)
  const [paycellConfig, setPaycellConfig] = useState<PaycellServerConfig | null>(null);
  const [paycellCard, setPaycellCard] = useState<PaycellCardDraft>({
    cardHolderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [paycellError, setPaycellError] = useState('');
  const [paycellLoading, setPaycellLoading] = useState(false);
  const [paycellCompleting, setPaycellCompleting] = useState(false);
  const [paycellChallenge, setPaycellChallenge] = useState<PaycellChallengeState | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/paycell/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setPaycellConfig({
          configured: Boolean(data.configured),
          env: data.env === 'production' ? 'production' : 'test',
          missingKeys: Array.isArray(data.missingKeys) ? data.missingKeys : [],
        });
      })
      .catch(() => {
        // Leave config null if backend endpoint is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyBankField = async (field: 'iban' | 'holder', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  // Inline price editor per item inside cart
  const [editingPriceProductId, setEditingPriceProductId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');

  const selectedPayment =
    PAYMENT_OPTIONS.find((item) => item.id === paymentMethod) ?? PAYMENT_OPTIONS[0];

  const startPriceEdit = (productId: string, currentPrice: number) => {
    setEditingPriceProductId(productId);
    setPriceDraft(String(currentPrice).replace('.', ','));
  };

  const savePriceEdit = (productId: string) => {
    const normalized = priceDraft.trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setProductPrice(productId, parsed);
    }
    setEditingPriceProductId(null);
  };

  const toggleItemListOption = (
    productId: string,
    field: 'efaturaModules' | 'maliExtras',
    value: string,
    currentList: string[],
  ) => {
    if (currentList.includes(value)) {
      if (currentList.length > 1) {
        updateCartItem(productId, { [field]: currentList.filter((entry) => entry !== value) });
      }
    } else {
      updateCartItem(productId, { [field]: [...currentList, value] });
    }
  };

  const formatFullAddress = (addr: AddressFieldsValue) => {
    const parts: string[] = [];
    const trimmedNeighborhood = addr.neighborhood.trim();
    if (trimmedNeighborhood) {
      const hasMahSuffix = /\b(mahallesi|mah\.?)$/i.test(trimmedNeighborhood);
      parts.push(hasMahSuffix ? trimmedNeighborhood : `${trimmedNeighborhood} Mah.`);
    }
    if (addr.street.trim()) parts.push(addr.street.trim());
    if (addr.doorNo.trim()) parts.push(`No: ${addr.doorNo.trim()}`);
    if (addr.detail.trim()) parts.push(addr.detail.trim());
    const region = [addr.district.trim(), addr.city.trim()].filter(Boolean).join(' / ');
    if (region) parts.push(region);
    return parts.join(', ');
  };

  const formattedBillingAddress = formatFullAddress(billingAddress);
  const formattedDeliveryAddress = formatFullAddress(deliveryAddress);

  const effectiveCity = (sameAddress ? billingAddress.city : deliveryAddress.city).trim();
  const effectiveDistrict = (
    sameAddress ? billingAddress.district : deliveryAddress.district
  ).trim();
  const effectiveDeliveryAddress = sameAddress ? formattedBillingAddress : formattedDeliveryAddress;

  const hasEImzaInCart = items.some((item) => item.productId === 'e-imza');
  const normalizedCity = normalizeTurkish(effectiveCity);
  const normalizedDistrict = normalizeTurkish(effectiveDistrict);
  const isKonyaOuterDistrict =
    normalizedCity === 'konya' &&
    normalizedDistrict.length > 0 &&
    !KONYA_CENTRAL_DISTRICTS.has(normalizedDistrict);
  const eimzaShippingFee =
    hasEImzaInCart && isKonyaOuterDistrict ? EIMZA_KONYA_OUTER_DISTRICT_SHIPPING_FEE : 0;
  const payableTotal = grandTotal + eimzaShippingFee;

  const buildOrderText = () => {
    const lines = [
      'Merhaba TALLSOFT, sepetimdeki ürünler için sipariş ve ödeme talebi oluşturmak istiyorum:',
      ...items.map((item) => {
        const qty = supportsQuantity(item.productId) ? item.quantity : 1;
        return `- ${item.productTitle}: ${buildItemParameterSummary(item)} — ${formatPriceTL(
          item.unitPrice * qty,
        )}`;
      }),
      ...(eimzaShippingFee > 0
        ? [
            `- e-İmza Kargo Ücreti (Konya / ${effectiveDistrict}): ${formatPriceTL(
              eimzaShippingFee,
            )}`,
          ]
        : []),
      `- Genel Toplam: ${formatPriceTL(payableTotal)} (KDV Dahil)`,
      `- Ödeme Yöntemi: ${selectedPayment.label}`,
      ...(paymentMethod === 'havale-eft'
        ? [
            `- Havale Alıcı: ${BANK_TRANSFER_INFO.accountHolder}`,
            `- Havale IBAN: ${BANK_TRANSFER_INFO.ibanRaw}`,
          ]
        : []),
      'Fatura Bilgileri:',
    ];
    if (fullName.trim()) lines.push(`- Ad Soyad / Unvan: ${fullName.trim()}`);
    if (phone.trim()) lines.push(`- Telefon: ${phone.trim()}`);
    if (taxOrTcNo.trim()) lines.push(`- T.C. / Vergi No: ${taxOrTcNo.trim()}`);
    if (taxOffice.trim()) lines.push(`- Vergi Dairesi: ${taxOffice.trim()}`);
    if (email.trim()) lines.push(`- E-Posta: ${email.trim()}`);
    if (formattedBillingAddress) lines.push(`- Fatura Adresi: ${formattedBillingAddress}`);

    if (sameAddress) {
      lines.push('- Adres Bilgileri: Fatura ve Adres Bilgileri Aynı');
    } else {
      lines.push('Adres Bilgileri (Teslimat):');
      if (deliveryName.trim()) lines.push(`- Ad Soyad / Unvan: ${deliveryName.trim()}`);
      if (deliveryPhone.trim()) lines.push(`- Telefon: ${deliveryPhone.trim()}`);
      if (deliveryTaxOrTcNo.trim()) lines.push(`- T.C. / Vergi No: ${deliveryTaxOrTcNo.trim()}`);
      if (deliveryTaxOffice.trim()) lines.push(`- Vergi Dairesi: ${deliveryTaxOffice.trim()}`);
      if (deliveryEmail.trim()) lines.push(`- E-Posta: ${deliveryEmail.trim()}`);
      if (formattedDeliveryAddress) lines.push(`- Teslimat Adresi: ${formattedDeliveryAddress}`);
    }

    if (orderNote.trim()) lines.push(`- Not: ${orderNote.trim()}`);
    return lines.join('\n');
  };

  const whatsappOrderUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    buildOrderText(),
  )}`;

  const buildCurrentOrderItems = useCallback(
    () => [
      ...items.map((item) => {
        const qty = supportsQuantity(item.productId) ? item.quantity : 1;
        return {
          productId: item.productId,
          productTitle: item.productTitle,
          quantity: qty,
          unitPrice: item.unitPrice,
          lineTotal: item.unitPrice * qty,
          parameterSummary: buildItemParameterSummary(item),
        };
      }),
      ...(eimzaShippingFee > 0
        ? [
            {
              productId: 'kargo-e-imza',
              productTitle: 'e-İmza Kargo Ücreti',
              quantity: 1,
              unitPrice: eimzaShippingFee,
              lineTotal: eimzaShippingFee,
              parameterSummary: `Konya / ${effectiveDistrict} (Merkez dışı ilçe teslimatı)`,
            },
          ]
        : []),
    ],
    [effectiveDistrict, eimzaShippingFee, items],
  );

  const finalizeOrderRecord = useCallback(
    (options: {
      refCode: string;
      paymentStatus: 'odendi' | 'bekliyor' | 'ofiste';
      paycellReference?: string;
      maskedCard?: string;
      approvalCode?: string;
      verifiedTotal?: number;
    }) => {
      const formattedDate = new Intl.DateTimeFormat('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

      recordSubmittedOrder({
        refCode: options.refCode,
        createdAt: formattedDate,
        items: buildCurrentOrderItems(),
        grandTotal: options.verifiedTotal ?? payableTotal,
        paymentMethodLabel: selectedPayment.label,
        paymentStatus: options.paymentStatus,
        paycellReference: options.paycellReference,
        maskedCard: options.maskedCard,
        billingTypeLabel: sameAddress
          ? 'Fatura ve Adres Bilgileri Aynı'
          : 'Farklı Teslimat Adresi',
        customerName: fullName.trim(),
        phone: phone.trim(),
        city: effectiveCity || 'Konya',
        deliveryAddress: effectiveDeliveryAddress,
      });

      setSubmittedRef(options.refCode);
      setSubmittedPaycellInfo(
        options.paycellReference && options.maskedCard
          ? {
              referenceNumber: options.paycellReference,
              maskedCard: options.maskedCard,
              approvalCode: options.approvalCode,
            }
          : null,
      );
    },
    [
      buildCurrentOrderItems,
      effectiveCity,
      effectiveDeliveryAddress,
      fullName,
      payableTotal,
      phone,
      recordSubmittedOrder,
      sameAddress,
      selectedPayment.label,
    ],
  );

  const handleCompletePaycellChallenge = useCallback(
    async (referenceNumber: string) => {
      setPaycellCompleting(true);
      setPaycellError('');
      try {
        const res = await fetch('/api/payments/paycell/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ referenceNumber }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          orderRef?: string;
          referenceNumber?: string;
          amountTL?: number;
          maskedCard?: string;
          approvalCode?: string;
          message?: string;
        };

        if (!res.ok || !data.ok) {
          setPaycellError(data.message || 'Paycell ödemesi doğrulanamadı.');
          setPaycellChallenge(null);
          return;
        }

        finalizeOrderRecord({
          refCode: data.orderRef || `TS-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
          paymentStatus: 'odendi',
          paycellReference: data.referenceNumber || referenceNumber,
          maskedCard: data.maskedCard,
          approvalCode: data.approvalCode,
          verifiedTotal: data.amountTL,
        });
        setPaycellChallenge(null);
        setPaycellCard({ cardHolderName: '', cardNumber: '', expiry: '', cvv: '' });
      } catch {
        setPaycellError('Paycell doğrulama bağlantısı kurulamadı. Lütfen tekrar deneyin.');
        setPaycellChallenge(null);
      } finally {
        setPaycellCompleting(false);
      }
    },
    [finalizeOrderRecord],
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPaycellError('');

    if (items.length === 0) {
      setErrorMessage('Ödeme talebi oluşturmak için sepetinize en az bir ürün ekleyin.');
      return;
    }
    if (!fullName.trim() || !phone.trim()) {
      setErrorMessage(
        'Sipariş talebini oluşturmak için ad soyad / unvan ve telefon numarası zorunludur.',
      );
      return;
    }
    if (
      !sameAddress &&
      !deliveryAddress.neighborhood.trim() &&
      !deliveryAddress.street.trim() &&
      !deliveryAddress.district.trim()
    ) {
      setErrorMessage(
        'Farklı teslimat adresi seçildiğinde ilçe, mahalle veya sokak bilgisini girmeniz ya da "Fatura ve Adres Bilgilerim aynı" kutucuğunu işaretlemeniz gerekir.',
      );
      return;
    }

    setErrorMessage('');

    if (paymentMethod === 'kredi-karti') {
      const [expMonth = '', expYear = ''] = paycellCard.expiry.split('/');
      const cardDigits = paycellCard.cardNumber.replace(/\D/g, '');
      if (!paycellCard.cardHolderName.trim() || cardDigits.length < 13 || !expMonth || !expYear || paycellCard.cvv.length < 3) {
        setPaycellError('Lütfen kart sahibi, kart numarası, son kullanma tarihi (AA/YY) ve CVV bilgilerini eksiksiz girin.');
        return;
      }

      setPaycellLoading(true);
      try {
        const res = await fetch('/api/payments/paycell/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: fullName.trim(),
            customerPhone: phone.trim(),
            customerEmail: email.trim(),
            city: effectiveCity || 'Konya',
            district: effectiveDistrict,
            cardHolderName: paycellCard.cardHolderName.trim(),
            cardNumber: cardDigits,
            expireMonth: expMonth,
            expireYear: expYear,
            cvv: paycellCard.cvv,
            items: items.map((item) => ({
              productId: item.productId,
              quantity: supportsQuantity(item.productId) ? item.quantity : 1,
              efaturaKontor: item.productId === 'e-fatura' ? item.efaturaKontor : undefined,
            })),
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          referenceNumber?: string;
          orderRef?: string;
          amountTL?: number;
          maskedCard?: string;
          cardBrand?: string;
          redirectUrl?: string;
          htmlContent?: string;
          message?: string;
        };

        if (!res.ok || !data.ok || !data.referenceNumber) {
          setPaycellError(
            data.message || 'Paycell 3D Secure ödeme oturumu başlatılamadı.',
          );
          return;
        }

        setPaycellChallenge({
          referenceNumber: data.referenceNumber,
          orderRef: data.orderRef || '',
          amountTL: data.amountTL ?? payableTotal,
          maskedCard: data.maskedCard || '',
          cardBrand: data.cardBrand || 'Kredi Kartı',
          redirectUrl: data.redirectUrl,
          htmlContent: data.htmlContent,
        });
      } catch {
        setPaycellError('Paycell ödeme servisine şu an ulaşılamıyor. Lütfen tekrar deneyin.');
      } finally {
        setPaycellLoading(false);
      }
      return;
    }

    const code = `TS-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    finalizeOrderRecord({
      refCode: code,
      paymentStatus: paymentMethod === 'ofiste-odeme' ? 'ofiste' : 'bekliyor',
    });
  };

  const missingProducts = ALL_SHOP_PRODUCTS.filter(
    (prod) => !items.some((item) => item.productId === prod.id),
  );

  return (
    <div className="bg-white min-h-[70vh]">
      {/* Header Band */}
      <section className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/75 via-[#f0efff]/35 to-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-4 sm:py-5">
          <nav
            aria-label="Sayfa konumu"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-medium text-[#161433] hover:text-[#564fcc] transition-colors py-1"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ana Sayfa</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-600">Sepetim ve Ödeme</span>
          </nav>
        </div>
      </section>

      {/* Main Cart & Checkout Body */}
      <section className="py-10 sm:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
          {items.length === 0 ? (
            <div className="bg-[#f0efff]/65 border border-[#d3d0ff] rounded-2xl p-8 sm:p-12 text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-white border border-[#d3d0ff] flex items-center justify-center text-[#564fcc]">
                <ShoppingCart className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Sepetinizde henüz ürün bulunmuyor
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto">
                e-İmza, e-Fatura, Mali Mühür veya KEP ürünlerimizden dilediklerinizi sepete
                ekleyerek sipariş ve ödeme sürecini tek ekranda tamamlayabilirsiniz.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
                {ALL_SHOP_PRODUCTS.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white border border-[#d3d0ff] rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#161433]">{prod.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{prod.subtitle}</p>
                      <p className="mt-2 font-display text-base font-bold tabular-nums text-[#564fcc]">
                        {formatPriceTL(getProductPrice(prod.id))}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(prod.id, PRODUCT_DISPLAY_TITLES[prod.id])}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sepete Ekle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(prod.id)}
                        className="px-3 py-2 min-h-[40px] rounded-lg bg-[#f0efff] hover:bg-[#e2e0ff] text-[#4c45b3] text-xs font-semibold transition-colors"
                      >
                        İncele
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-7 sm:space-y-8">
              {/* Ürün, Sipariş, Adres ve Ödeme Yöntemi (Birleştirilmiş Tek Bölüm) */}
              <div className="bg-[#f0efff]/65 border border-[#d3d0ff] rounded-2xl p-5 sm:p-7 space-y-7">
                {/* Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#d3d0ff]">
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
                      Ürün, Sipariş ve Ödeme Yöntemi
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Sepetinizdeki ürünleri, adres ve fatura bilgilerinizi ve ödeme tercihinizi
                      tek ekrandan tamamlayın.
                    </p>
                  </div>
                  <ReceiptText className="w-5 h-5 text-[#564fcc] shrink-0" aria-hidden="true" />
                </div>

                {/* Individual Cart Item Configurator Cards */}
                <div className="space-y-5">
                  {items.map((item) => {
                    const hasQty = supportsQuantity(item.productId);
                    const qty = hasQty ? item.quantity : 1;
                    const lineTotal = item.unitPrice * qty;
                    const isEditingThisPrice = editingPriceProductId === item.productId;

                    return (
                      <div
                        key={item.productId}
                        className="bg-white border border-[#d3d0ff] rounded-2xl p-4 sm:p-6 space-y-5"
                      >
                        {/* Item Top Header: Thumbnail, Title, Editable Unit Price, Line Total, Remove */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e2e0ff]">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-16 h-16 rounded-xl border border-[#e2e0ff] bg-[#f8f7ff] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                              <ResilientImage
                                src={item.imageSrc}
                                alt={item.productTitle}
                                fallbackTitle={item.productTitle}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(item.productId)}
                                className="font-display text-base sm:text-lg font-bold text-[#161433] hover:text-[#564fcc] transition-colors text-left truncate block max-w-full"
                              >
                                {item.productTitle}
                              </button>
                              <p className="mt-0.5 text-xs text-slate-500">
                                KDV Dahil · Birim Fiyat:{' '}
                                <span className="font-semibold text-[#161433]">
                                  {formatPriceTL(item.unitPrice)}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
                            {isEditingThisPrice ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={priceDraft}
                                  onChange={(e) =>
                                    setPriceDraft(e.target.value.replace(/[^0-9.,]/g, ''))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      savePriceEdit(item.productId);
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      setEditingPriceProductId(null);
                                    }
                                  }}
                                  aria-label={`${item.productTitle} birim fiyatı`}
                                  className="w-28 px-2.5 py-1.5 min-h-[38px] text-sm font-bold tabular-nums bg-white border border-[#564fcc] rounded-lg focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => savePriceEdit(item.productId)}
                                  aria-label="Fiyatı kaydet"
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#564fcc] text-white hover:bg-[#4c45b3]"
                                >
                                  <Check className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPriceProductId(null)}
                                  aria-label="İptal"
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#c4c1ff] bg-white text-[#161433]"
                                >
                                  <X className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-display text-lg sm:text-xl font-bold tabular-nums text-[#4c45b3]">
                                  {formatPriceTL(lineTotal)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => startPriceEdit(item.productId, item.unitPrice)}
                                  title="Fiyatı düzenle"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-[#d3d0ff] bg-[#f8f7ff] hover:bg-[#e2e0ff] text-[11px] font-semibold text-[#4c45b3] transition-colors"
                                >
                                  <Pencil className="w-3 h-3" aria-hidden="true" />
                                  <span>Fiyat</span>
                                </button>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId)}
                              aria-label={`${item.productTitle} ürününü sepetten çıkar`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#e2e0ff] hover:border-rose-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* E-İMZA Parameters */}
                        {item.productId === 'e-imza' && (
                          <div>
                            <label className="block text-xs font-semibold text-[#161433] mb-2">
                              Başvuru, Süre ve Teslimat Seçenekleri
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-stretch">
                              {EIMZA_APPLICATION_TYPES.map((option) => {
                                const active = item.eimzaType === option.id;
                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() =>
                                      updateCartItem(item.productId, { eimzaType: option.id })
                                    }
                                    className={`p-3 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 h-full ${
                                      active
                                        ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                        : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className={`text-[10px] font-semibold uppercase tracking-wide ${
                                          active ? 'text-[#e2e0ff]' : 'text-[#564fcc]'
                                        }`}
                                      >
                                        Başvuru
                                      </span>
                                      {active && (
                                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      )}
                                    </div>
                                    <div>
                                      <span className="block text-xs sm:text-[13px] font-bold leading-snug">
                                        Yeni Başvuru
                                      </span>
                                      <span
                                        className={`block text-[11px] mt-0.5 leading-snug ${
                                          active ? 'text-[#e2e0ff]' : 'text-slate-500'
                                        }`}
                                      >
                                        USB Dahil
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}

                              {EIMZA_DURATIONS.map((option) => {
                                const active = item.eimzaDuration === option.id;
                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() =>
                                      updateCartItem(item.productId, { eimzaDuration: option.id })
                                    }
                                    className={`p-3 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 h-full ${
                                      active
                                        ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                        : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className={`text-[10px] font-semibold uppercase tracking-wide ${
                                          active ? 'text-[#e2e0ff]' : 'text-[#564fcc]'
                                        }`}
                                      >
                                        Süre
                                      </span>
                                      {active && (
                                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      )}
                                    </div>
                                    <div>
                                      <span className="block font-display text-sm sm:text-[15px] font-bold leading-snug">
                                        {option.label}
                                      </span>
                                      <span
                                        className={`block text-[11px] mt-0.5 leading-snug ${
                                          active ? 'text-[#e2e0ff]' : 'text-slate-500'
                                        }`}
                                      >
                                        {option.note}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}

                              {EIMZA_DELIVERY.map((option) => {
                                const active = item.eimzaDelivery === option.id;
                                const isOffice = option.id === 'ofis';
                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() =>
                                      updateCartItem(item.productId, { eimzaDelivery: option.id })
                                    }
                                    className={`p-3 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 h-full ${
                                      active
                                        ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                        : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide ${
                                          active ? 'text-[#e2e0ff]' : 'text-[#564fcc]'
                                        }`}
                                      >
                                        <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                        <span>Teslimat</span>
                                      </span>
                                      {active && (
                                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      )}
                                    </div>
                                    <div>
                                      <span className="block text-xs sm:text-[13px] font-bold leading-snug">
                                        {isOffice ? 'Konya Ofis' : '81 İle Kargo'}
                                      </span>
                                      <span
                                        className={`block text-[11px] mt-0.5 leading-snug ${
                                          active ? 'text-[#e2e0ff]' : 'text-slate-500'
                                        }`}
                                      >
                                        {isOffice ? 'Elden Teslim (15 Dk)' : 'Aynı Gün Kargo'}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                            <div
                              className={`mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                                eimzaShippingFee > 0
                                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                                  : 'bg-[#f8f7ff] border-[#e2e0ff] text-slate-600'
                              }`}
                            >
                              <Truck
                                className={`w-4 h-4 mt-0.5 shrink-0 ${
                                  eimzaShippingFee > 0 ? 'text-amber-700' : 'text-[#564fcc]'
                                }`}
                                aria-hidden="true"
                              />
                              <p>
                                {eimzaShippingFee > 0 ? (
                                  <>
                                    <strong className="font-semibold">
                                      Konya / {effectiveDistrict}
                                    </strong>{' '}
                                    teslimat adresi için e-İmza kargo ücreti{' '}
                                    <strong className="font-mono tabular-nums font-bold">
                                      +{formatPriceTL(eimzaShippingFee)}
                                    </strong>{' '}
                                    toplam tutara eklendi. (Meram, Selçuklu ve Karatay ilçelerinde
                                    kargo ücreti alınmaz.)
                                  </>
                                ) : (
                                  <>
                                    Konya ilinde Meram, Selçuklu ve Karatay dışındaki ilçelere
                                    yapılan e-İmza teslimatlarında{' '}
                                    <strong className="font-mono tabular-nums font-semibold text-[#161433]">
                                      {formatPriceTL(EIMZA_KONYA_OUTER_DISTRICT_SHIPPING_FEE)}
                                    </strong>{' '}
                                    kargo ücreti eklenir.
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* E-FATURA Parameters */}
                        {item.productId === 'e-fatura' && (
                          <div className="space-y-4">
                            <div>
                              <label
                                htmlFor={`cart-kontor-${item.productId}`}
                                className="block text-xs font-semibold text-[#161433] mb-2"
                              >
                                Kontör Paketi (Barem) Seçimi
                              </label>
                              <select
                                id={`cart-kontor-${item.productId}`}
                                value={item.efaturaKontor}
                                onChange={(e) => {
                                  const nextKontor = e.target.value as EfaturaKontorId;
                                  updateCartItem(item.productId, {
                                    efaturaKontor: nextKontor,
                                    unitPrice: getProductPrice(
                                      getEfaturaKontorPriceKey(nextKontor),
                                    ),
                                  });
                                }}
                                className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm font-semibold text-[#161433]"
                              >
                                {EFATURA_KONTOR_TIERS.map((option) => (
                                  <option key={option.id} value={option.id}>
                                    {option.label} —{' '}
                                    {formatPriceTL(
                                      getProductPrice(getEfaturaKontorPriceKey(option.id)),
                                    )}
                                  </option>
                                ))}
                              </select>
                              <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#f0efff]/80 border border-[#c4c1ff] px-3 py-2 text-xs text-[#161433]">
                                <CalendarClock
                                  className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <div className="space-y-1">
                                  <p>
                                    <strong className="font-semibold text-[#4c45b3]">
                                      2 Yıl Kullanım Süresi:{' '}
                                    </strong>
                                    e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontör
                                    paketlerinin kullanım süresi 2 yıldır.
                                  </p>
                                  <p>
                                    <strong className="font-semibold text-[#4c45b3]">
                                      Kombinasyon Kullanımı:{' '}
                                    </strong>
                                    Paketiniz{' '}
                                    <strong className="font-semibold">
                                      e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu
                                    </strong>{' '}
                                    şeklinde birlikte kullanılabilir.
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#161433] mb-2">
                                Talep Edilen Belge Modülleri
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {EFATURA_MODULES.map((mod) => {
                                  const active = item.efaturaModules.includes(mod);
                                  return (
                                    <button
                                      key={mod}
                                      type="button"
                                      onClick={() =>
                                        toggleItemListOption(
                                          item.productId,
                                          'efaturaModules',
                                          mod,
                                          item.efaturaModules,
                                        )
                                      }
                                      className={`px-3 py-2 min-h-[42px] rounded-xl border text-left text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                                        active
                                          ? 'bg-[#f0efff] text-[#4c45b3] border-[#564fcc]'
                                          : 'bg-white text-slate-600 border-[#d3d0ff] hover:border-[#6c63ff]'
                                      }`}
                                    >
                                      <span>{mod}</span>
                                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  Mükellef / Şirket Yapısı
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {EFATURA_COMPANY_TYPES.map((option) => {
                                    const active = item.efaturaCompanyType === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, {
                                            efaturaCompanyType: option.id,
                                          })
                                        }
                                        className={`px-3 py-2 min-h-[42px] rounded-xl border text-left text-xs font-medium transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  Kullanım / Entegrasyon Tercihi
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {EFATURA_INTEGRATION.map((option) => {
                                    const active = item.efaturaIntegration === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, {
                                            efaturaIntegration: option.id,
                                          })
                                        }
                                        className={`px-3 py-2 min-h-[42px] rounded-xl border text-left text-xs font-medium transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* MALİ MÜHÜR Parameters */}
                        {item.productId === 'mali-muhur' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-[#161433] mb-2">
                                İşlem Türü
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {MALIMUHUR_PROCESS_TYPES.map((option) => {
                                  const active = item.maliProcessType === option.id;
                                  return (
                                    <button
                                      key={option.id}
                                      type="button"
                                      onClick={() =>
                                        updateCartItem(item.productId, {
                                          maliProcessType: option.id,
                                        })
                                      }
                                      className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-left text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                                        active
                                          ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                          : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                      }`}
                                    >
                                      <span>{option.label}</span>
                                      {active && <Check className="w-4 h-4 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#161433] mb-2">
                                Dahil Edilecek Kurulum ve Danışmanlık Adımları
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {MALIMUHUR_EXTRAS.map((extra) => {
                                  const active = item.maliExtras.includes(extra);
                                  return (
                                    <button
                                      key={extra}
                                      type="button"
                                      onClick={() =>
                                        toggleItemListOption(
                                          item.productId,
                                          'maliExtras',
                                          extra,
                                          item.maliExtras,
                                        )
                                      }
                                      className={`px-3.5 py-2.5 min-h-[42px] rounded-xl border text-left text-xs font-medium transition-colors flex items-center justify-between gap-2 ${
                                        active
                                          ? 'bg-[#f0efff] text-[#4c45b3] border-[#564fcc]'
                                          : 'bg-white text-slate-600 border-[#d3d0ff] hover:border-[#6c63ff]'
                                      }`}
                                    >
                                      <span>{extra}</span>
                                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* KEP Parameters */}
                        {item.productId === 'kep' && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  KEP Hesap Türü
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                  {KEP_ACCOUNT_TYPES.map((option) => {
                                    const active = item.kepAccountType === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, {
                                            kepAccountType: option.id,
                                          })
                                        }
                                        className={`px-3 py-2 min-h-[42px] rounded-xl border text-left text-xs sm:text-sm font-medium transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  e-İmza Durumunuz
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {KEP_EIMZA_STATUS.map((option) => {
                                    const active = item.kepEimzaStatus === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, {
                                            kepEimzaStatus: option.id,
                                          })
                                        }
                                        className={`px-3 py-2 min-h-[42px] rounded-xl border text-left text-xs font-medium transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  Abonelik Süresi
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                  {KEP_DURATIONS.map((option) => {
                                    const active = item.kepDuration === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, {
                                            kepDuration: option.id,
                                          })
                                        }
                                        className={`px-3 py-2 min-h-[42px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#161433] mb-2">
                                  İleti Paketi Seçimi
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                  {KEP_PACKETS.map((option) => {
                                    const active = item.kepPacket === option.id;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                          updateCartItem(item.productId, { kepPacket: option.id })
                                        }
                                        className={`px-2.5 py-2 min-h-[42px] rounded-xl border text-xs font-medium transition-colors ${
                                          active
                                            ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                                        }`}
                                      >
                                        {option.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Quantity Stepper for hardware token products */}
                        {hasQty && (
                          <div className="pt-3 border-t border-[#e2e0ff] flex items-center justify-end gap-3">
                            <div className="inline-flex items-center bg-white border border-[#c4c1ff] rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartItem(item.productId, {
                                    quantity: Math.max(1, item.quantity - 1),
                                  })
                                }
                                aria-label="Adedi azalt"
                                className="w-10 h-10 inline-flex items-center justify-center text-[#161433] hover:bg-[#f0efff] transition-colors"
                              >
                                <Minus className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <span className="w-12 text-center font-mono tabular-nums text-sm font-bold text-[#161433]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartItem(item.productId, {
                                    quantity: Math.min(50, item.quantity + 1),
                                  })
                                }
                                aria-label="Adedi artır"
                                className="w-10 h-10 inline-flex items-center justify-center text-[#161433] hover:bg-[#f0efff] transition-colors"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Quick Add Other Site Products Strip */}
                {missingProducts.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-[#4c45b3] mb-2.5">
                      Sepetinize Diğer Ürünlerden de Ekleyin
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {missingProducts.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => addToCart(prod.id, PRODUCT_DISPLAY_TITLES[prod.id])}
                          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#564fcc] text-[#161433] hover:text-white border border-[#c4c1ff] hover:border-[#4c45b3] text-xs font-semibold transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{prod.label}</span>
                          <span className="font-mono opacity-80">
                            ({formatPriceTL(getProductPrice(prod.id))})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fatura Bilgileri ve Adres Bilgileri (Yan Yana Aynı Formda) */}
                <div className="pt-6 border-t border-[#d3d0ff]">
                  <div className="bg-white border border-[#d3d0ff] rounded-xl p-5 sm:p-6 space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x lg:divide-[#e2e0ff]">
                      {/* Sol Sütun: Fatura Bilgileri */}
                      <div className="lg:pr-7 space-y-4">
                        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e2e0ff]">
                          <div>
                            <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                              Fatura Bilgileri
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-600">
                              Fatura kesimi ve iletişim için bilgilerinizi doldurun.
                            </p>
                          </div>
                          <ReceiptText
                            className="w-5 h-5 text-[#564fcc] shrink-0"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label
                              htmlFor="cart-order-name"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Ad Soyad / Firma Unvanı *
                            </label>
                            <input
                              id="cart-order-name"
                              type="text"
                              required
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Örn. Ahmet Yılmaz / Ltd. Şti."
                              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-order-phone"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Telefon Numarası *
                            </label>
                            <input
                              id="cart-order-phone"
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="05XX XXX XX XX"
                              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-order-tax"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              T.C. Kimlik No / Vergi No (VKN)
                            </label>
                            <input
                              id="cart-order-tax"
                              type="text"
                              inputMode="numeric"
                              maxLength={11}
                              value={taxOrTcNo}
                              onChange={(e) => setTaxOrTcNo(e.target.value.replace(/\D/g, ''))}
                              placeholder="10 haneli VKN veya 11 haneli T.C."
                              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-order-tax-office"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Vergi Dairesi (Opsiyonel)
                            </label>
                            <input
                              id="cart-order-tax-office"
                              type="text"
                              value={taxOffice}
                              onChange={(e) => setTaxOffice(e.target.value)}
                              placeholder="Örn. Selçuk Vergi Dairesi"
                              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label
                              htmlFor="cart-order-email"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              E-Posta Adresi
                            </label>
                            <input
                              id="cart-order-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="ornek@firma.com.tr"
                              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg"
                            />
                          </div>
                        </div>

                        <TurkishAddressFields
                          idPrefix="cart-billing"
                          value={billingAddress}
                          onChange={setBillingAddress}
                        />
                      </div>

                      {/* Sağ Sütun: Adres Bilgileri (Fatura Bilgileri ile birebir aynı form yapısı) */}
                      <div className="pt-6 border-t border-[#e2e0ff] lg:pt-0 lg:border-t-0 lg:pl-7 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#e2e0ff]">
                          <div className="flex items-center gap-2">
                            <MapPin
                              className="w-5 h-5 text-[#564fcc] shrink-0"
                              aria-hidden="true"
                            />
                            <div>
                              <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                                Adres Bilgileri
                              </h3>
                              <p className="mt-0.5 text-xs text-slate-600">
                                Kargo ve cihaz teslimat bilgilerini belirleyin.
                              </p>
                            </div>
                          </div>

                          <label
                            htmlFor="cart-same-address"
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                              sameAddress
                                ? 'bg-[#f0efff] border-[#564fcc] text-[#161433]'
                                : 'bg-[#f8f7ff] border-[#d3d0ff] text-[#161433] hover:border-[#6c63ff]'
                            }`}
                          >
                            <input
                              id="cart-same-address"
                              type="checkbox"
                              checked={sameAddress}
                              onChange={(e) => setSameAddress(e.target.checked)}
                              className="w-4 h-4 rounded border-[#c4c1ff] text-[#564fcc] focus:ring-[#6c63ff] accent-[#564fcc] cursor-pointer shrink-0"
                            />
                            <span className="text-xs font-semibold text-[#161433] whitespace-nowrap">
                              Fatura ve Adres Bilgilerim aynı
                            </span>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label
                              htmlFor="cart-delivery-name"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Ad Soyad / Firma Unvanı *
                            </label>
                            <input
                              id="cart-delivery-name"
                              type="text"
                              disabled={sameAddress}
                              value={sameAddress ? fullName : deliveryName}
                              onChange={(e) => setDeliveryName(e.target.value)}
                              placeholder="Örn. Ahmet Yılmaz / Ltd. Şti."
                              className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${
                                sameAddress
                                  ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
                                  : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]'
                              }`}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-delivery-phone"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Telefon Numarası *
                            </label>
                            <input
                              id="cart-delivery-phone"
                              type="tel"
                              disabled={sameAddress}
                              value={sameAddress ? phone : deliveryPhone}
                              onChange={(e) => setDeliveryPhone(e.target.value)}
                              placeholder="05XX XXX XX XX"
                              className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${
                                sameAddress
                                  ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
                                  : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]'
                              }`}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-delivery-tax"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              T.C. Kimlik No / Vergi No (VKN)
                            </label>
                            <input
                              id="cart-delivery-tax"
                              type="text"
                              inputMode="numeric"
                              maxLength={11}
                              disabled={sameAddress}
                              value={sameAddress ? taxOrTcNo : deliveryTaxOrTcNo}
                              onChange={(e) =>
                                setDeliveryTaxOrTcNo(e.target.value.replace(/\D/g, ''))
                              }
                              placeholder="10 haneli VKN veya 11 haneli T.C."
                              className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums border rounded-lg focus:outline-none ${
                                sameAddress
                                  ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
                                  : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]'
                              }`}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cart-delivery-tax-office"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              Vergi Dairesi (Opsiyonel)
                            </label>
                            <input
                              id="cart-delivery-tax-office"
                              type="text"
                              disabled={sameAddress}
                              value={sameAddress ? taxOffice : deliveryTaxOffice}
                              onChange={(e) => setDeliveryTaxOffice(e.target.value)}
                              placeholder="Örn. Selçuk Vergi Dairesi"
                              className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${
                                sameAddress
                                  ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
                                  : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]'
                              }`}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label
                              htmlFor="cart-delivery-email"
                              className="block text-xs font-semibold text-[#161433] mb-1.5"
                            >
                              E-Posta Adresi
                            </label>
                            <input
                              id="cart-delivery-email"
                              type="email"
                              disabled={sameAddress}
                              value={sameAddress ? email : deliveryEmail}
                              onChange={(e) => setDeliveryEmail(e.target.value)}
                              placeholder="ornek@firma.com.tr"
                              className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${
                                sameAddress
                                  ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
                                  : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]'
                              }`}
                            />
                          </div>
                        </div>

                        <TurkishAddressFields
                          idPrefix="cart-delivery"
                          value={sameAddress ? billingAddress : deliveryAddress}
                          onChange={setDeliveryAddress}
                          disabled={sameAddress}
                        />

                        {eimzaShippingFee > 0 && (
                          <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                            <Truck
                              className="w-4 h-4 text-amber-700 mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <p>
                              Teslimat adresi{' '}
                              <strong className="font-semibold">
                                Konya / {effectiveDistrict}
                              </strong>{' '}
                              olarak seçildiği için e-İmza siparişine{' '}
                              <strong className="font-mono tabular-nums font-bold">
                                {formatPriceTL(eimzaShippingFee)}
                              </strong>{' '}
                              kargo ücreti eklendi.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#e2e0ff]">
                      <label
                        htmlFor="cart-order-note"
                        className="block text-xs font-semibold text-[#161433] mb-1.5"
                      >
                        Sipariş / Kurulum Notu (Opsiyonel)
                      </label>
                      <textarea
                        id="cart-order-note"
                        rows={2}
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        placeholder="Tercih edilen arama saati veya ek teknik talepleriniz..."
                        className="w-full px-3.5 py-2.5 text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg resize-none"
                      />
                    </div>
                  </div>
                </div>
                {/* Ödeme Yöntemi (Ürün ve Sipariş ile birleştirilmiş) */}
                <div className="pt-6 border-t border-[#d3d0ff] space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                        Ödeme Yöntemi
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Size uygun ödeme yöntemini seçin ve sipariş talebinizi oluşturun.
                      </p>
                    </div>
                    <CreditCard className="w-5 h-5 text-[#564fcc] shrink-0" aria-hidden="true" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PAYMENT_OPTIONS.map((option) => {
                      const active = paymentMethod === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPaymentMethod(option.id)}
                          className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 ${
                            active
                              ? 'bg-[#564fcc] text-white border-[#4c45b3]'
                              : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {option.icon === 'card' ? (
                              <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                            ) : option.icon === 'bank' ? (
                              <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                            {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm font-bold leading-snug">
                              {option.label}
                            </p>
                            <p
                              className={`mt-1 text-[11px] leading-snug ${
                                active ? 'text-[#e2e0ff]' : 'text-slate-500'
                              }`}
                            >
                              {option.detail}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'kredi-karti' && (
                    <PaycellCardForm
                      card={paycellCard}
                      onChange={(patch) => {
                        setPaycellCard((prev) => ({ ...prev, ...patch }));
                        if (paycellError) setPaycellError('');
                      }}
                      config={paycellConfig}
                      payableTotal={payableTotal}
                      disabled={paycellLoading || paycellCompleting}
                      error={paycellError}
                      challenge={paycellChallenge}
                      completing={paycellCompleting}
                      onCloseChallenge={() => setPaycellChallenge(null)}
                      onCompleteChallenge={handleCompletePaycellChallenge}
                    />
                  )}

                  {/* Banka Havalesi / EFT Hesap Bilgileri */}
                  <div
                    className={`rounded-xl border p-4 sm:p-5 space-y-3.5 transition-colors ${
                      paymentMethod === 'havale-eft'
                        ? 'bg-white border-[#564fcc] shadow-xs'
                        : 'bg-white/90 border-[#d3d0ff]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e2e0ff]">
                      <div className="flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                        <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                          Banka Havalesi / EFT Hesap Bilgileri
                        </h4>
                      </div>
                      {paymentMethod !== 'havale-eft' && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('havale-eft')}
                          className="text-xs font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2 transition-colors"
                        >
                          Bu Yöntemi Seç
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] px-3.5 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-500">
                            Alıcı Ad Soyad / Hesap Sahibi
                          </p>
                          <p className="mt-0.5 font-display text-sm sm:text-[15px] font-bold text-[#161433] tracking-tight">
                            {BANK_TRANSFER_INFO.accountHolder}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyBankField('holder', BANK_TRANSFER_INFO.accountHolder)
                          }
                          aria-label="Alıcı adını kopyala"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#f0efff] border border-[#d3d0ff] text-[11px] font-semibold text-[#4c45b3] transition-colors whitespace-nowrap shrink-0"
                        >
                          {copiedField === 'holder' ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Kopyala</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] px-3.5 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-500">IBAN (TL)</p>
                          <p className="mt-0.5 font-mono tabular-nums text-xs sm:text-sm font-bold text-[#161433] break-all">
                            {BANK_TRANSFER_INFO.ibanFormatted}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyBankField('iban', BANK_TRANSFER_INFO.ibanRaw)}
                          aria-label="IBAN numarasını kopyala"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#f0efff] border border-[#d3d0ff] text-[11px] font-semibold text-[#4c45b3] transition-colors whitespace-nowrap shrink-0"
                        >
                          {copiedField === 'iban' ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>IBAN Kopyala</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600">
                      Havale / EFT açıklamasına ad soyad veya firma unvanınızı yazarak transferinizi
                      tamamlayabilir, dekontunuzu{' '}
                      <span className="font-mono tabular-nums font-medium text-[#161433]">
                        {COMPANY_INFO.phoneDisplay}
                      </span>{' '}
                      WhatsApp hattımızdan paylaşarak aynı gün aktivasyon başlatabilirsiniz.
                    </p>
                  </div>

                  {/* Toplam Ödeme & Sipariş Onay Alanı */}
                  <div className="bg-white border border-[#d3d0ff] rounded-xl p-5 sm:p-6 space-y-4">
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-4 text-slate-600">
                        <span>Ürünler Toplamı ({totalItemCount} Ürün)</span>
                        <span className="font-mono tabular-nums font-semibold text-[#161433]">
                          {formatPriceTL(grandTotal)}
                        </span>
                      </div>

                      {hasEImzaInCart && (
                        <div className="flex items-center justify-between gap-4 text-slate-600">
                          <span>
                            e-İmza Kargo Ücreti
                            {eimzaShippingFee > 0 && effectiveDistrict
                              ? ` (Konya / ${effectiveDistrict})`
                              : ''}
                          </span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              eimzaShippingFee > 0 ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            {eimzaShippingFee > 0 ? `+${formatPriceTL(eimzaShippingFee)}` : 'Ücretsiz'}
                          </span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#e2e0ff] flex flex-wrap items-baseline justify-between gap-3">
                        <div>
                          <span className="font-display text-base sm:text-lg font-bold text-[#161433]">
                            Toplam Ödeme
                          </span>
                          <span className="ml-2 text-xs text-slate-500">
                            (KDV Dahil · {selectedPayment.label})
                          </span>
                        </div>
                        <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#4c45b3]">
                          {formatPriceTL(payableTotal)}
                        </span>
                      </div>
                    </div>

                    {errorMessage && (
                      <p
                        role="alert"
                        className="px-4 py-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold border border-red-200"
                      >
                        {errorMessage}
                      </p>
                    )}

                    {submittedRef && (
                      <div
                        role="status"
                        className="p-4 rounded-xl bg-[#f8f7ff] text-[#161433] border border-[#c4c1ff] space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="flex items-center gap-2 text-[#4c45b3] font-bold text-sm">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Sipariş ve Ödeme Talebiniz Kaydedildi</span>
                          </div>
                          <p className="text-xs text-slate-600">
                            Referans Kodu:{' '}
                            <span className="font-mono font-bold text-[#161433]">
                              {submittedRef}
                            </span>{' '}
                            · Hızlı onay için WhatsApp üzerinden doğrudan iletebilirsiniz.
                          </p>
                        </div>
                        {submittedPaycellInfo && (
                          <p className="pt-2 border-t border-[#e2e0ff] text-xs text-slate-700">
                            Paycell 3D Secure Onayı:{' '}
                            <span className="font-mono font-semibold text-[#4c45b3]">
                              {submittedPaycellInfo.referenceNumber}
                            </span>{' '}
                            · <span className="font-mono">{submittedPaycellInfo.maskedCard}</span>
                            {submittedPaycellInfo.approvalCode
                              ? ` · Onay Kodu: ${submittedPaycellInfo.approvalCode}`
                              : ''}
                          </p>
                        )}
                        {paymentMethod === 'havale-eft' && (
                          <p className="pt-2 border-t border-[#e2e0ff] text-xs text-slate-700">
                            Havale / EFT Hesap Bilgileri:{' '}
                            <strong className="font-semibold text-[#161433]">
                              {BANK_TRANSFER_INFO.accountHolder}
                            </strong>{' '}
                            ·{' '}
                            <span className="font-mono tabular-nums font-semibold text-[#4c45b3]">
                              {BANK_TRANSFER_INFO.ibanFormatted}
                            </span>
                          </p>
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#e2e0ff] flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3">
                      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                        <button
                          type="submit"
                          disabled={paycellLoading || paycellCompleting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                        >
                          <span>
                            {paycellLoading
                              ? 'Paycell 3D Secure Başlatılıyor...'
                              : paymentMethod === 'kredi-karti'
                                ? `Paycell ile Öde (${formatPriceTL(payableTotal)})`
                                : 'Sipariş ve Ödeme Talebi Oluştur'}
                          </span>
                          <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                        </button>

                        <a
                          href={whatsappOrderUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-medium text-white bg-[#161433] hover:bg-[#0b0a19] rounded-lg transition-colors whitespace-nowrap"
                        >
                          <MessageCircle
                            className="w-4 h-4 shrink-0 text-[#c4c1ff]"
                            aria-hidden="true"
                          />
                          <span>WhatsApp ile Siparişi Gönder</span>
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onForwardToContact(
                            items.map((item) => item.productTitle).join(' + ') +
                              ` (${formatPriceTL(payableTotal)})`,
                          )
                        }
                        className="inline-flex items-center justify-center sm:justify-end gap-1.5 px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium text-[#564fcc] hover:text-[#161433] transition-colors whitespace-nowrap"
                      >
                        <span>İletişim ve Ofis Konumu Sayfasına Geç</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Recorded Site Orders & Payments List inside Sepetim */}
          {submittedOrders.length > 0 && (
            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e2e0ff]">
                <div>
                  <p className="text-xs font-semibold text-[#564fcc]">Sipariş Geçmişi</p>
                  <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#161433]">
                    Oluşturulan Sipariş ve Ödeme Kayıtlarınız
                  </h2>
                </div>
                <CheckCircle2 className="w-5 h-5 text-[#564fcc] shrink-0" aria-hidden="true" />
              </div>

              <div className="space-y-3.5">
                {submittedOrders.map((order) => (
                  <div
                    key={order.refCode}
                    className="rounded-xl border border-[#e2e0ff] bg-[#f8f7ff] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e2e0ff]">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="font-mono font-bold text-[#161433] bg-white px-2.5 py-1 rounded-md border border-[#d3d0ff]">
                          {order.refCode}
                        </span>
                        <span className="text-slate-500">{order.createdAt}</span>
                        <span className="text-[#4c45b3] font-semibold">
                          {order.paymentMethodLabel}
                        </span>
                      </div>
                      <span className="font-display text-base sm:text-lg font-bold tabular-nums text-[#564fcc]">
                        {formatPriceTL(order.grandTotal)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {order.items.map((item) => (
                        <div
                          key={`${order.refCode}-${item.productId}`}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm"
                        >
                          <div className="text-[#161433]">
                            <span className="font-semibold">{item.productTitle}</span>
                            <span className="text-slate-500"> · {item.parameterSummary}</span>
                          </div>
                          <span className="font-mono font-semibold text-[#161433]">
                            {formatPriceTL(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-[#161433]">{order.customerName}</span> ·{' '}
                      {order.phone} · {order.city}
                      {order.deliveryAddress ? ` — ${order.deliveryAddress}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Başvuru İçin Gerekli Evraklar (Bottom of Cart Page) */}
          {(() => {
            const relevantDocGroups =
              items.length > 0
                ? REQUIRED_DOCS_BY_PRODUCT.filter((group) =>
                    items.some((item) => item.productId === group.id),
                  )
                : REQUIRED_DOCS_BY_PRODUCT;
            const docGroupsToRender =
              relevantDocGroups.length > 0 ? relevantDocGroups : REQUIRED_DOCS_BY_PRODUCT;

            return (
              <section
                id="basvuru-gerekli-evraklar"
                aria-labelledby="cart-required-docs-heading"
                className="bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-7 space-y-5"
              >
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e2e0ff]">
                  <div>
                    <p className="text-xs font-semibold text-[#564fcc]">
                      Hızlı İşlem ve Aynı Gün Aktivasyon
                    </p>
                    <h2
                      id="cart-required-docs-heading"
                      className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#161433]"
                    >
                      Başvuru İçin Gerekli Evraklar
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      Sipariş sonrasında başvurunuzun bekletilmeden tamamlanması için aşağıdaki
                      bilgi ve evrakları hazır bulundurmanız yeterlidir.
                    </p>
                  </div>
                  <FileText className="w-5 h-5 text-[#564fcc] shrink-0" aria-hidden="true" />
                </div>

                {docGroupsToRender.length === 1 ? (
                  <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#e2e0ff]">
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                        {docGroupsToRender[0].title}
                      </h3>
                      <span className="text-xs font-medium text-[#564fcc]">
                        {docGroupsToRender[0].subtitle}
                      </span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {docGroupsToRender[0].documents.map((doc) => (
                        <li
                          key={doc}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                        >
                          <Check
                            className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {docGroupsToRender.map((group) => (
                      <div
                        key={group.id}
                        className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-3"
                      >
                        <div className="pb-2.5 border-b border-[#e2e0ff]">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                            {group.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">{group.subtitle}</p>
                        </div>
                        <ul className="space-y-2">
                          {group.documents.map((doc) => (
                            <li
                              key={doc}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                            >
                              <Check
                                className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })()}
        </div>
      </section>
    </div>
  );
}
