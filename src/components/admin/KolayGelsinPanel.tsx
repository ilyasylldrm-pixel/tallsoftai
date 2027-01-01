import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MapPin,
  PackagePlus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatDateTimeTR, useAdminStore, type AdminOrder } from '../../context/AdminStoreContext';
import { TURKEY_PROVINCES } from '../../data/turkiyeLocationsData';

export interface KolayGelsinPrefill {
  orderId: string;
  orderRef: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string;
  city: string;
  address: string;
  description: string;
}

interface KolayGelsinPanelProps {
  prefill: KolayGelsinPrefill | null;
  onClearPrefill: () => void;
}

interface KolayGelsinConfigState {
  loaded: boolean;
  env: 'test' | 'production';
  configured: boolean;
  missingKeys: string[];
  baseUrl: string;
  senderAddress: string;
  senderName: string;
  senderPhone: string;
}

interface ShipmentLogItem {
  id: string;
  orderRef: string;
  shipmentId: string;
  trackingNumber: string;
  barcode: string;
  recipientName: string;
  maskedPhone: string;
  city: string;
  district: string;
  desi: number;
  weightKg: number;
  packageCount: number;
  paymentType: 'gonderici-oder' | 'alici-oder';
  labelUrl?: string;
  createdAtIso: string;
  updatedAtIso: string;
  status: 'olusturuldu' | 'kargoda' | 'teslim-edildi' | 'iptal' | 'hatali';
  statusText: string;
}

const STATUS_META: Record<ShipmentLogItem['status'], { label: string; textClass: string }> = {
  olusturuldu: { label: 'Oluşturuldu', textClass: 'text-[#4c45b3]' },
  kargoda: { label: 'Kargoda', textClass: 'text-sky-700' },
  'teslim-edildi': { label: 'Teslim Edildi', textClass: 'text-emerald-700' },
  iptal: { label: 'İptal Edildi', textClass: 'text-slate-500' },
  hatali: { label: 'Hatalı', textClass: 'text-red-700' },
};

function findProvinceMatch(rawCity: string) {
  const norm = rawCity.trim().toLocaleLowerCase('tr-TR');
  if (!norm) return null;
  return (
    TURKEY_PROVINCES.find(
      (p) => p.name.toLocaleLowerCase('tr-TR') === norm || norm.includes(p.name.toLocaleLowerCase('tr-TR')),
    ) ?? null
  );
}

function guessDistrictFromAddress(provinceName: string, address: string): string {
  const prov = findProvinceMatch(provinceName);
  if (!prov) return '';
  const addrLower = address.toLocaleLowerCase('tr-TR');
  const match = prov.districts.find(([name]) =>
    addrLower.includes(name.toLocaleLowerCase('tr-TR')),
  );
  return match ? match[0] : prov.districts[0]?.[0] ?? '';
}

export function KolayGelsinPanel({ prefill, onClearPrefill }: KolayGelsinPanelProps) {
  const { orders, updateOrder } = useAdminStore();

  const [config, setConfig] = useState<KolayGelsinConfigState>({
    loaded: false,
    env: 'test',
    configured: false,
    missingKeys: [],
    baseUrl: 'https://apiintg.kolaygelsin.com',
    senderAddress:
      'Nişantaş Mh. Dr. M. Hulusi Baybal Cd. Hazım Uluşahin İş Merkezi A Blok No: 3E, Selçuklu / Konya',
    senderName: 'TALLSOFT — Abdurrahman Şimşek',
    senderPhone: '0538 929 12 37',
  });

  const [shipments, setShipments] = useState<ShipmentLogItem[]>([]);

  // Create shipment form state
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [city, setCity] = useState('Konya');
  const [district, setDistrict] = useState('Selçuklu');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('e-İmza / USB Token Paketi');
  const [desi, setDesi] = useState('1');
  const [weightKg, setWeightKg] = useState('0.5');
  const [packageCount, setPackageCount] = useState('1');
  const [paymentType, setPaymentType] = useState<'gonderici-oder' | 'alici-oder'>('gonderici-oder');

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createFeedback, setCreateFeedback] = useState('');

  // Tracking lookup
  const [trackInput, setTrackInput] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackResult, setTrackResult] = useState<{
    trackingNumber: string;
    data: Record<string, unknown>;
  } | null>(null);

  // Two-click cancel confirm (no window.confirm)
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const selectedProvince = useMemo(() => findProvinceMatch(city), [city]);

  const shippableOrders = useMemo(
    () => orders.filter((o) => o.status !== 'iptal'),
    [orders],
  );

  const fetchShipments = useCallback(async () => {
    try {
      const res = await fetch('/api/shipping/kolaygelsin/shipments');
      const data = await res.json();
      if (data.ok && Array.isArray(data.shipments)) {
        setShipments(data.shipments);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/shipping/kolaygelsin/config');
        const data = await res.json();
        if (!active || !data.ok) return;
        setConfig({
          loaded: true,
          env: data.env === 'production' ? 'production' : 'test',
          configured: Boolean(data.configured),
          missingKeys: Array.isArray(data.missingKeys) ? data.missingKeys : [],
          baseUrl: data.baseUrl || 'https://apiintg.kolaygelsin.com',
          senderAddress: data.sender?.address || config.senderAddress,
          senderName: data.sender?.name || config.senderName,
          senderPhone: '0538 929 12 37',
        });
      } catch {
        if (active) setConfig((prev) => ({ ...prev, loaded: true }));
      }
    })();
    fetchShipments();
    return () => {
      active = false;
    };
  }, [fetchShipments]);

  const applyOrderToForm = useCallback((order: AdminOrder) => {
    setSelectedOrderId(order.id);
    setOrderRef(order.refCode);
    setRecipientName(order.customerName);
    setRecipientPhone(order.customerPhone);
    setRecipientEmail(order.customerEmail);
    const matchedProv = findProvinceMatch(order.city);
    const resolvedCity = matchedProv?.name ?? 'Konya';
    setCity(resolvedCity);
    setDistrict(guessDistrictFromAddress(resolvedCity, order.deliveryAddress || ''));
    setAddress(order.deliveryAddress || '');
    setDescription(
      order.items.map((i) => i.productTitle).join(', ').slice(0, 140) || 'e-İmza / USB Token Paketi',
    );
    setCreateError('');
    setCreateFeedback('');
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setSelectedOrderId(prefill.orderId);
    setOrderRef(prefill.orderRef);
    setRecipientName(prefill.recipientName);
    setRecipientPhone(prefill.recipientPhone);
    setRecipientEmail(prefill.recipientEmail);
    const matchedProv = findProvinceMatch(prefill.city);
    const resolvedCity = matchedProv?.name ?? 'Konya';
    setCity(resolvedCity);
    setDistrict(guessDistrictFromAddress(resolvedCity, prefill.address));
    setAddress(prefill.address);
    setDescription(prefill.description || 'e-İmza / USB Token Paketi');
    setCreateError('');
    setCreateFeedback('');
    onClearPrefill();
  }, [onClearPrefill, prefill]);

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateFeedback('');

    if (!config.configured) {
      setCreateError(
        'Kolay Gelsin API bilgileri sunucu ortamında henüz tanımlı değil. Settings → Secrets bölümünden anahtarları ekleyin.',
      );
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/shipping/kolaygelsin/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: orderRef.trim(),
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          recipientEmail: recipientEmail.trim(),
          city: city.trim(),
          district: district.trim(),
          address: address.trim(),
          description: description.trim(),
          desi: Number(desi),
          weightKg: Number(weightKg),
          packageCount: Number(packageCount),
          paymentType,
        }),
      });
      const data = await res.json();

      if (!data.ok) {
        setCreateError(data.error || 'Kolay Gelsin gönderisi oluşturulamadı.');
        await fetchShipments();
        return;
      }

      const created: ShipmentLogItem = data.shipment;
      // Sync tracking info back into the matching admin order automatically
      const matchingOrder = orders.find(
        (o) => o.id === selectedOrderId || o.refCode === orderRef.trim(),
      );
      if (matchingOrder) {
        updateOrder(matchingOrder.id, {
          cargoCompany: 'Kolay Gelsin',
          trackingCode: created.trackingNumber !== '—' ? created.trackingNumber : created.barcode,
          status: matchingOrder.status === 'yeni' || matchingOrder.status === 'hazirlaniyor'
            ? 'kargoda'
            : matchingOrder.status,
        });
      }

      setCreateFeedback(
        `Gönderi oluşturuldu! Sipariş: ${created.orderRef} · Takip No: ${created.trackingNumber || created.barcode}`,
      );
      if (created.trackingNumber && created.trackingNumber !== '—') {
        setTrackInput(created.trackingNumber);
      }
      await fetchShipments();
    } catch {
      setCreateError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setCreating(false);
    }
  };

  const handleTrack = async (queryOverride?: string) => {
    const q = (queryOverride ?? trackInput).trim();
    setTrackError('');
    setTrackResult(null);
    if (!q) {
      setTrackError('Takip numarası veya sipariş referans kodu girin.');
      return;
    }
    setTrackInput(q);
    setTrackingLoading(true);
    try {
      const res = await fetch('/api/shipping/kolaygelsin/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber: q }),
      });
      const data = await res.json();
      if (!data.ok) {
        setTrackError(data.error || 'Gönderi durumu sorgulanamadı.');
        return;
      }
      setTrackResult({
        trackingNumber: q,
        data: data.status && typeof data.status === 'object' ? data.status : { durum: data.status },
      });
    } catch {
      setTrackError('Sorgulama sırasında bağlantı hatası oluştu.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleCancelShipment = async (item: ShipmentLogItem) => {
    setCancelingId(item.id);
    setCreateError('');
    try {
      const res = await fetch('/api/shipping/kolaygelsin/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shipmentId: item.shipmentId !== '—' ? item.shipmentId : '',
          orderRef: item.orderRef,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setCreateError(data.error || 'Gönderi iptal edilemedi.');
      } else {
        setCreateFeedback(`${item.orderRef} gönderisi iptal edildi.`);
        await fetchShipments();
      }
    } catch {
      setCreateError('İptal işlemi sırasında bağlantı hatası oluştu.');
    } finally {
      setCancelingId(null);
      setCancelConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            Kolay Gelsin Kargo Entegrasyonu
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Siparişleriniz için Kolay Gelsin gönderisi oluşturun, barkod/etiket bağlantısını alın,
            anlık takip ve iptal işlemlerini tek ekrandan yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchShipments}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
          <span>Listeyi Yenile</span>
        </button>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">API Bağlantı Durumu</p>
          <p className="mt-1.5 text-sm font-bold flex items-center gap-1.5">
            {config.configured ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="text-emerald-700">Sunucu Bağlı</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span className="text-amber-700">Ayar Bekleniyor</span>
              </>
            )}
          </p>
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Çalışma Ortamı</p>
          <p className="mt-1.5 text-sm font-bold text-[#161433]">
            {config.env === 'production' ? 'Canlı (Production)' : 'Test (Integration)'}
          </p>
          <p className="mt-0.5 text-[11px] font-mono text-slate-500 truncate">{config.baseUrl}</p>
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Oluşturulan Gönderi</p>
          <p className="mt-1.5 font-mono tabular-nums text-lg font-bold text-[#161433]">
            {shipments.filter((s) => s.status !== 'hatali').length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Bu oturumdaki toplam kayıt</p>
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Çıkış Adresi</p>
          <p className="mt-1.5 text-sm font-bold text-[#161433]">Selçuklu / Konya</p>
          <p className="mt-0.5 text-[11px] text-slate-500 truncate">Hazım Uluşahin İş Merkezi</p>
        </div>
      </div>

      {/* Secure Setup Notice when env vars missing */}
      {config.loaded && !config.configured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 sm:p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-amber-950 space-y-1">
            <p className="font-bold">Kolay Gelsin sunucu bilgileri henüz tanımlanmadı</p>
            <p className="leading-relaxed">
              Güvenlik gereği kargo API şifre ve anahtarları tarayıcıdan girilmez. AI Studio{' '}
              <strong>Settings → Secrets</strong> bölümünden aşağıdaki ortam değişkenlerini
              tanımladığınızda canlı gönderi oluşturma ve takip aktif olur:
            </p>
            <p className="font-mono text-xs pt-1 text-amber-900">
              {config.missingKeys.join(', ')} (isteğe bağlı: KOLAYGELSIN_ENV, KOLAYGELSIN_API_KEY,
              KOLAYGELSIN_SENDER_ADDRESS_ID)
            </p>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreateSubmit}
          className="lg:col-span-7 bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#e2e0ff]">
            <PackagePlus className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#161433]">
              Yeni Kolay Gelsin Gönderisi Oluştur
            </h2>
          </div>

          {/* Quick Order Picker */}
          <div>
            <label className="block text-xs font-semibold text-[#161433] mb-1">
              Mevcut Siparişten Hızlı Doldur
            </label>
            <select
              value={selectedOrderId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedOrderId(id);
                const found = orders.find((o) => o.id === id);
                if (found) applyOrderToForm(found);
              }}
              className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
            >
              <option value="">— Sipariş seçin veya manuel doldurun —</option>
              {shippableOrders.map((ord) => (
                <option key={ord.id} value={ord.id}>
                  {ord.refCode} · {ord.customerName} ({ord.city})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Sipariş / Referans Kodu *
              </label>
              <input
                type="text"
                required
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="Örn: TS-2026-8412"
                className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Ödeme Tipi
              </label>
              <select
                value={paymentType}
                onChange={(e) =>
                  setPaymentType(e.target.value as 'gonderici-oder' | 'alici-oder')
                }
                className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              >
                <option value="gonderici-oder">Gönderici Öder (TALLSOFT)</option>
                <option value="alici-oder">Alıcı Öder</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Alıcı Ad Soyad / Firma *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Örn: Ahmet Kaya"
                className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Alıcı Telefon (GSM) *
              </label>
              <input
                type="tel"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono tabular-nums text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">İl *</label>
              <select
                value={city}
                onChange={(e) => {
                  const nextCity = e.target.value;
                  setCity(nextCity);
                  const prov = findProvinceMatch(nextCity);
                  setDistrict(prov?.districts[0]?.[0] ?? '');
                }}
                className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              >
                {TURKEY_PROVINCES.map((p) => (
                  <option key={p.plate} value={p.name}>
                    {String(p.plate).padStart(2, '0')} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">İlçe *</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              >
                {(selectedProvince?.districts ?? []).map(([distName]) => (
                  <option key={distName} value={distName}>
                    {distName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161433] mb-1">
              Açık Teslimat Adresi *
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Mahalle, cadde, sokak, bina ve daire numarası..."
              className="w-full px-3.5 py-2.5 border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">Desi</label>
              <input
                type="number"
                min={0.1}
                max={500}
                step={0.1}
                value={desi}
                onChange={(e) => setDesi(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-sm font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Ağırlık (kg)
              </label>
              <input
                type="number"
                min={0.1}
                max={500}
                step={0.1}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-sm font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Parça Sayısı
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={packageCount}
                onChange={(e) => setPackageCount(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-sm font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">E-Posta</label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="opsiyonel"
                className="w-full px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161433] mb-1">
              Gönderi İçeriği / Not
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={180}
              className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
            />
          </div>

          {createError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {createError}
            </div>
          )}

          {createFeedback && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{createFeedback}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f0efff]">
            <button
              type="button"
              onClick={() => {
                setSelectedOrderId('');
                setOrderRef('');
                setRecipientName('');
                setRecipientPhone('');
                setRecipientEmail('');
                setAddress('');
                setCreateError('');
                setCreateFeedback('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-slate-600 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Formu Temizle</span>
            </button>

            <button
              type="submit"
              disabled={creating || !config.configured}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>{creating ? 'Gönderi Oluşturuluyor...' : 'Kolay Gelsin Gönderisi Oluştur'}</span>
            </button>
          </div>
        </form>

        {/* Right Column: Track Lookup + Sender Address */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-[#161433] flex items-center gap-2">
                <Search className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>Kargo Durum &amp; Takip Sorgula</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Takip numarası veya sipariş kodu ile Kolay Gelsin hareketlerini sorgulayın.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Örn: KG123456789"
                className="flex-1 min-w-0 px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-xs font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
              <button
                type="button"
                onClick={() => handleTrack()}
                disabled={trackingLoading || !config.configured}
                className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold disabled:opacity-50 transition-colors shrink-0"
              >
                {trackingLoading ? 'Sorgulanıyor...' : 'Sorgula'}
              </button>
            </div>

            {trackError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {trackError}
              </p>
            )}

            {trackResult && (
              <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3 text-xs space-y-1.5">
                <p className="font-semibold text-[#161433]">
                  Takip No:{' '}
                  <span className="font-mono text-[#564fcc]">{trackResult.trackingNumber}</span>
                </p>
                <div className="space-y-1 pt-1">
                  {Object.entries(trackResult.data)
                    .slice(0, 10)
                    .map(([k, v]) => (
                      <div key={k} className="truncate">
                        <span className="text-slate-500">{k}: </span>
                        <span className="font-mono text-[#161433]">
                          {typeof v === 'object' ? JSON.stringify(v) : String(v ?? '—')}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </section>

          <aside className="bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-2.5">
            <h2 className="font-display text-base font-bold text-[#161433] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
              <span>Varsayılan Gönderici (Çıkış) Adresi</span>
            </h2>
            <p className="text-xs font-semibold text-[#161433]">{config.senderName}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{config.senderAddress}</p>
            <p className="text-xs font-mono tabular-nums text-[#564fcc]">{config.senderPhone}</p>
            <p className="text-[11px] text-slate-500 pt-1 border-t border-[#f0efff]">
              Sipariş üzerinden gönderi oluşturulduğunda takip numarası ve kargo firması
              (&ldquo;Kolay Gelsin&rdquo;) ilgili siparişe otomatik olarak işlenir.
            </p>
          </aside>
        </div>
      </div>

      {/* Shipment History Table */}
      <section className="bg-white border border-[#e2e0ff] rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e2e0ff]">
          <h2 className="font-display text-base font-bold text-[#161433]">
            Kolay Gelsin Gönderi Kayıtları
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Oluşturulan kargo kayıtları, barkod/takip numaraları ve durum yönetimi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#e2e0ff] bg-[#f8f7ff] text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">Sipariş / Takip No</th>
                <th className="py-3 px-4">Alıcı</th>
                <th className="py-3 px-4">Varış</th>
                <th className="py-3 px-4">Paket</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efff] text-xs sm:text-sm">
              {shipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-sm text-slate-500">
                    Henüz Kolay Gelsin üzerinden oluşturulmuş gönderi kaydı bulunmuyor.
                  </td>
                </tr>
              ) : (
                shipments.map((item) => {
                  const meta = STATUS_META[item.status];
                  const isConfirming = cancelConfirmId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-[#f8f7ff]/70 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {formatDateTimeTR(item.createdAtIso)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-mono font-semibold text-[#161433] block">
                          {item.orderRef}
                        </span>
                        <span className="font-mono text-[11px] text-[#564fcc]">
                          {item.trackingNumber !== '—' ? item.trackingNumber : item.barcode}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#161433] block">
                          {item.recipientName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {item.maskedPhone}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-700">
                        {item.district} / {item.city}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-xs text-slate-600">
                        {item.packageCount} koli · {item.desi} desi
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${meta.textClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {item.labelUrl && (
                            <a
                              href={item.labelUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#564fcc] transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              <span>Etiket</span>
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={!config.configured}
                            onClick={() =>
                              handleTrack(
                                item.trackingNumber !== '—' ? item.trackingNumber : item.orderRef,
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] disabled:opacity-40 transition-colors"
                          >
                            Takip Et
                          </button>
                          {item.status !== 'iptal' && item.status !== 'hatali' && (
                            isConfirming ? (
                              <button
                                type="button"
                                disabled={cancelingId === item.id}
                                onClick={() => handleCancelShipment(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                              >
                                <XCircle className="w-3 h-3" aria-hidden="true" />
                                <span>{cancelingId === item.id ? 'İptal...' : 'Onayla'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!config.configured}
                                onClick={() => setCancelConfirmId(item.id)}
                                className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 disabled:opacity-40 transition-colors"
                              >
                                İptal
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
