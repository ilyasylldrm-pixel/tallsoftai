import { useMemo, useState, type FormEvent } from 'react';
import {
  Download,
  Eye,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatPriceTL } from '../../context/CartContext';
import {
  formatDateTimeTR,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  useAdminStore,
  type AdminOrder,
  type AdminOrderStatus,
  type AdminPaymentStatus,
  type MessageComposerPrefill,
} from '../../context/AdminStoreContext';

import type { KolayGelsinPrefill } from './KolayGelsinPanel';

interface AdminOrdersTabProps {
  onComposeMessage: (prefill: MessageComposerPrefill) => void;
  onCreateKolayGelsinShipment?: (prefill: KolayGelsinPrefill) => void;
}

const ORDER_STATUS_LIST: AdminOrderStatus[] = [
  'yeni',
  'odeme-bekliyor',
  'hazirlaniyor',
  'kargoda',
  'teslim-edildi',
  'iptal',
];

const PAYMENT_STATUS_LIST: AdminPaymentStatus[] = ['odendi', 'bekliyor', 'ofiste', 'iade'];

export function AdminOrdersTab({
  onComposeMessage,
  onCreateKolayGelsinShipment,
}: AdminOrdersTabProps) {
  const { orders, products, addOrder, updateOrder, deleteOrder } = useAdminStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminOrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Manual order form state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCity, setNewCity] = useState('Konya');
  const [newAddress, setNewAddress] = useState('');
  const [newProductId, setNewProductId] = useState(products[0]?.id ?? 'e-imza');
  const [newQty, setNewQty] = useState(1);
  const [newPaymentMethod, setNewPaymentMethod] = useState('Banka Havalesi / EFT');
  const [newPaymentStatus, setNewPaymentStatus] = useState<AdminPaymentStatus>('bekliyor');
  const [newNote, setNewNote] = useState('');

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.refCode.toLocaleLowerCase('tr-TR').includes(q) ||
        order.customerName.toLocaleLowerCase('tr-TR').includes(q) ||
        order.customerPhone.toLocaleLowerCase('tr-TR').includes(q) ||
        order.city.toLocaleLowerCase('tr-TR').includes(q) ||
        order.items.some((i) => i.productTitle.toLocaleLowerCase('tr-TR').includes(q))
      );
    });
  }, [orders, search, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const st of ORDER_STATUS_LIST) {
      counts[st] = orders.filter((o) => o.status === st).length;
    }
    return counts;
  }, [orders]);

  const handleExportOrdersCsv = () => {
    const headers = [
      'Sipariş Kodu',
      'Tarih',
      'Müşteri',
      'Telefon',
      'Şehir',
      'Ürünler',
      'Ödeme Yöntemi',
      'Ödeme Durumu',
      'Sipariş Durumu',
      'Kargo / Takip',
      'Toplam Tutar (TL)',
    ];
    const escapeCell = (v: string | number) => {
      const s = String(v);
      return s.includes(';') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const lines = [
      headers.map(escapeCell).join(';'),
      ...filteredOrders.map((o) =>
        [
          o.refCode,
          formatDateTimeTR(o.createdAtIso),
          o.customerName,
          o.customerPhone,
          o.city,
          o.items.map((i) => `${i.productTitle} (x${i.quantity})`).join(' + '),
          o.paymentMethodLabel,
          PAYMENT_STATUS_META[o.paymentStatus].label,
          ORDER_STATUS_META[o.status].label,
          [o.cargoCompany, o.trackingCode].filter(Boolean).join(' / ') || '—',
          o.grandTotal,
        ]
          .map(escapeCell)
          .join(';'),
      ),
    ];

    const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tallsoft-siparis-listesi.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) return;
    const prod = products.find((p) => p.id === newProductId) ?? products[0];
    if (!prod) return;

    const qty = Math.max(1, newQty);
    const lineTotal = prod.price * qty;

    const created = addOrder({
      customerName: newCustomerName.trim(),
      customerEmail: newCustomerEmail.trim(),
      customerPhone: newCustomerPhone.trim(),
      city: newCity.trim() || 'Konya',
      deliveryAddress: newAddress.trim(),
      billingTypeLabel: 'Kurumsal',
      paymentMethodLabel: newPaymentMethod,
      paymentStatus: newPaymentStatus,
      status: newPaymentStatus === 'bekliyor' ? 'odeme-bekliyor' : 'hazirlaniyor',
      cargoCompany: '',
      trackingCode: '',
      adminNote: newNote.trim() || 'Admin panelinden manuel oluşturuldu.',
      items: [
        {
          productId: prod.id,
          productTitle: prod.title,
          category: prod.category,
          quantity: qty,
          unitPrice: prod.price,
          lineTotal,
          parameterSummary: `${qty} Adet · ${prod.category}`,
        },
      ],
      grandTotal: lineTotal,
    });

    setCreateOpen(false);
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerEmail('');
    setNewAddress('');
    setNewQty(1);
    setNewNote('');
    setFeedback(`${created.refCode} numaralı yeni sipariş kaydı oluşturuldu.`);
  };

  const triggerOrderMail = (order: AdminOrder) => {
    onComposeMessage({
      channel: 'email',
      recipientName: order.customerName,
      recipientEmail: order.customerEmail,
      recipientPhone: order.customerPhone,
      orderRef: order.refCode,
      subject: `TALLSOFT Sipariş Bilgilendirmesi (${order.refCode})`,
      body: `Sayın ${order.customerName},\n\n${order.refCode} numaralı siparişinizin güncel durumu: ${ORDER_STATUS_META[order.status].label}.${
        order.trackingCode
          ? `\nKargo Firması: ${order.cargoCompany || 'Kargo'} · Takip Kodu: ${order.trackingCode}`
          : ''
      }\n\nHerhangi bir sorunuzda 0538 929 12 37 hattımızdan bize ulaşabilirsiniz.\nSaygılarımızla,\nTALLSOFT Ekibi`,
    });
  };

  const triggerOrderSmsOrWa = (order: AdminOrder) => {
    onComposeMessage({
      channel: 'whatsapp',
      recipientName: order.customerName,
      recipientEmail: order.customerEmail,
      recipientPhone: order.customerPhone,
      orderRef: order.refCode,
      body: `Sayın ${order.customerName}, ${order.refCode} numaralı siparişinizin güncel durumu "${ORDER_STATUS_META[order.status].label}" olarak güncellendi.${
        order.trackingCode ? ` Kargo takip kodunuz: ${order.trackingCode}.` : ''
      } Detaylı bilgi için 0538 929 12 37.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#161433]">
            Sipariş Takibi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Web sitesinden ve ofisten alınan tüm siparişlerin ödeme, hazırlık ve kargo süreçlerini
            yönetin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportOrdersCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-[#161433] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>CSV İndir</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Manuel Sipariş Ekle</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-3"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Bildirimi kapat"
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs + Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl w-fit max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-white text-[#161433] shadow-xs'
                : 'text-slate-600 hover:text-[#161433]'
            }`}
          >
            Tümü ({statusCounts.all})
          </button>
          {ORDER_STATUS_LIST.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-[#161433] shadow-xs'
                  : 'text-slate-600 hover:text-[#161433]'
              }`}
            >
              {ORDER_STATUS_META[st].label} ({statusCounts[st]})
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sipariş kodu, müşteri adı, telefon veya şehir ara..."
            className="w-full pl-9 pr-3.5 py-2 min-h-[40px] text-sm text-[#161433] bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-5">Sipariş Kodu</th>
                <th className="py-3 px-4">Müşteri</th>
                <th className="py-3 px-4">Ürün Özeti</th>
                <th className="py-3 px-4">Ödeme</th>
                <th className="py-3 px-4">Sipariş Durumu</th>
                <th className="py-3 px-4 text-right">Tutar</th>
                <th className="py-3 px-4 sm:px-5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Seçili filtreye uygun sipariş kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
                  const statusMeta = ORDER_STATUS_META[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 sm:px-5 whitespace-nowrap">
                        <p className="font-mono tabular-nums font-bold text-[#161433]">
                          {order.refCode}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-500">
                          {formatDateTimeTR(order.createdAtIso)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#161433] max-w-[220px] truncate">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {order.customerPhone} · {order.city}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-slate-700 font-medium max-w-[230px] truncate">
                          {order.items.map((i) => `${i.productTitle} (x${i.quantity})`).join(', ')}
                        </p>
                        {order.trackingCode && (
                          <p className="mt-0.5 text-[11px] font-mono text-indigo-700 flex items-center gap-1">
                            <Truck className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>
                              {order.cargoCompany} · {order.trackingCode}
                            </span>
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="text-xs text-slate-700">{order.paymentMethodLabel}</p>
                        <p className={`text-[11px] font-semibold ${payMeta.textClass}`}>
                          {payMeta.label}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`${order.refCode} sipariş durumu`}
                          value={order.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as AdminOrderStatus;
                            updateOrder(order.id, {
                              status: nextStatus,
                              ...(nextStatus === 'teslim-edildi' ? { paymentStatus: 'odendi' } : {}),
                            });
                            setFeedback(
                              `${order.refCode} durumu “${ORDER_STATUS_META[nextStatus].label}” olarak güncellendi.`,
                            );
                          }}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border focus:outline-none cursor-pointer ${statusMeta.bgClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                        >
                          {ORDER_STATUS_LIST.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#161433]">
                              {ORDER_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#161433] whitespace-nowrap">
                        {formatPriceTL(order.grandTotal)}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(order.id)}
                            title="Sipariş detayını ve kargo bilgilerini aç"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#564fcc] text-xs font-medium text-[#161433] hover:text-[#564fcc] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Detay</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerOrderMail(order)}
                            title="Müşteriye e-posta gönder"
                            aria-label={`${order.customerName} müşterisine e-posta gönder`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#564fcc] text-slate-600 hover:text-[#564fcc] transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerOrderSmsOrWa(order)}
                            title="Müşteriye WhatsApp / SMS mesajı gönder"
                            aria-label={`${order.customerName} müşterisine mesaj gönder`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-emerald-500 text-slate-600 hover:text-emerald-700 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer / Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
          className="fixed inset-0 z-50 bg-[#0b0a19]/60 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl h-full overflow-y-auto bg-white border-l border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono tabular-nums font-semibold text-[#564fcc]">
                    {selectedOrder.refCode} · {formatDateTimeTR(selectedOrder.createdAtIso)}
                  </p>
                  <h2
                    id="order-detail-title"
                    className="mt-1 font-display text-lg font-bold text-[#161433]"
                  >
                    {selectedOrder.customerName}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedOrder.customerPhone}
                    {selectedOrder.customerEmail ? ` · ${selectedOrder.customerEmail}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  aria-label="Kapat"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#161433]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status & Payment Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="detail-order-status"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Sipariş Durumu
                  </label>
                  <select
                    id="detail-order-status"
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, {
                        status: e.target.value as AdminOrderStatus,
                      })
                    }
                    className="w-full px-3 py-2.5 min-h-[42px] text-sm font-medium text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {ORDER_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="detail-payment-status"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Tahsilat Durumu ({selectedOrder.paymentMethodLabel})
                  </label>
                  <select
                    id="detail-payment-status"
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, {
                        paymentStatus: e.target.value as AdminPaymentStatus,
                      })
                    }
                    className="w-full px-3 py-2.5 min-h-[42px] text-sm font-medium text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {PAYMENT_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {PAYMENT_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cargo Tracking */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <label
                    htmlFor="detail-cargo-company"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Kargo / Teslimat Kanalı
                  </label>
                  <input
                    id="detail-cargo-company"
                    type="text"
                    value={selectedOrder.cargoCompany}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { cargoCompany: e.target.value })
                    }
                    placeholder="Örn. Yurtiçi Kargo / Konya Ofis"
                    className="w-full px-3 py-2 min-h-[40px] text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="detail-tracking-code"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Kargo Takip Kodu
                  </label>
                  <input
                    id="detail-tracking-code"
                    type="text"
                    value={selectedOrder.trackingCode}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { trackingCode: e.target.value })
                    }
                    placeholder="Örn. YK904821773TR"
                    className="w-full px-3 py-2 min-h-[40px] text-sm font-mono text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500">Sipariş Kalemleri</h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="p-3.5 flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#161433]">{item.productTitle}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.parameterSummary}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <p className="text-sm font-bold text-[#161433]">
                          {formatPriceTL(item.lineTotal)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.quantity} × {formatPriceTL(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div className="p-3.5 bg-slate-50 flex items-center justify-between text-sm font-bold text-[#161433]">
                    <span>Genel Toplam (KDV Dahil)</span>
                    <span className="font-mono tabular-nums text-[#564fcc]">
                      {formatPriceTL(selectedOrder.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery Address & Admin Note */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Teslimat Adresi</p>
                  <p className="mt-1 text-sm text-[#161433]">
                    {selectedOrder.deliveryAddress || `${selectedOrder.city} (Adres belirtilmedi)`}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="detail-admin-note"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Yönetici / Teknik Kurulum Notu
                  </label>
                  <textarea
                    id="detail-admin-note"
                    rows={3}
                    value={selectedOrder.adminNote}
                    onChange={(e) => updateOrder(selectedOrder.id, { adminNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerOrderMail(selectedOrder);
                    setSelectedOrderId(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>E-Posta Gönder</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerOrderSmsOrWa(selectedOrder);
                    setSelectedOrderId(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mesaj Gönder</span>
                </button>
                {onCreateKolayGelsinShipment && selectedOrder.status !== 'iptal' && (
                  <button
                    type="button"
                    onClick={() => {
                      onCreateKolayGelsinShipment({
                        orderId: selectedOrder.id,
                        orderRef: selectedOrder.refCode,
                        recipientName: selectedOrder.customerName,
                        recipientPhone: selectedOrder.customerPhone,
                        recipientEmail: selectedOrder.customerEmail,
                        city: selectedOrder.city,
                        address: selectedOrder.deliveryAddress,
                        description: selectedOrder.items
                          .map((i) => i.productTitle)
                          .join(', ')
                          .slice(0, 140),
                      });
                      setSelectedOrderId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#c4c1ff] bg-[#f8f7ff] hover:bg-[#f0efff] text-[#4c45b3] text-xs font-semibold transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kolay Gelsin ile Gönder</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const ref = selectedOrder.refCode;
                  deleteOrder(selectedOrder.id);
                  setSelectedOrderId(null);
                  setFeedback(`${ref} numaralı sipariş kaydı silindi.`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kaydı Sil</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Create Order Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-order-modal-title"
          className="fixed inset-0 z-50 bg-[#0b0a19]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h2
                id="create-order-modal-title"
                className="font-display text-lg font-bold text-[#161433]"
              >
                Manuel Sipariş Oluştur
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Kapat"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-ord-name"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Müşteri Ad Soyad / Firma Unvanı *
                  </label>
                  <input
                    id="new-ord-name"
                    type="text"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder="Örn. Selçuklu İnşaat Ltd. Şti."
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-ord-phone"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Telefon *
                  </label>
                  <input
                    id="new-ord-phone"
                    type="tel"
                    required
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-ord-email"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    E-Posta
                  </label>
                  <input
                    id="new-ord-email"
                    type="email"
                    value={newCustomerEmail}
                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                    placeholder="ornek@firma.com.tr"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-ord-prod"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Ürün
                  </label>
                  <select
                    id="new-ord-prod"
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({formatPriceTL(p.price)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-ord-qty"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Adet
                  </label>
                  <input
                    id="new-ord-qty"
                    type="number"
                    min={1}
                    max={100}
                    value={newQty}
                    onChange={(e) => setNewQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-ord-pay-method"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Ödeme Yöntemi
                  </label>
                  <select
                    id="new-ord-pay-method"
                    value={newPaymentMethod}
                    onChange={(e) => setNewPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    <option value="Banka Havalesi / EFT">Banka Havalesi / EFT</option>
                    <option value="Kredi Kartı (Paycell 3D Secure)">
                      Kredi Kartı (Paycell 3D Secure)
                    </option>
                    <option value="Ofiste Ödeme (Konya)">Ofiste Ödeme (Konya)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-ord-pay-status"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Tahsilat Durumu
                  </label>
                  <select
                    id="new-ord-pay-status"
                    value={newPaymentStatus}
                    onChange={(e) => setNewPaymentStatus(e.target.value as AdminPaymentStatus)}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {PAYMENT_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {PAYMENT_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-ord-city"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Şehir
                  </label>
                  <input
                    id="new-ord-city"
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-ord-address"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Açık Adres
                  </label>
                  <input
                    id="new-ord-address"
                    type="text"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="Mahalle, cadde, no..."
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-ord-note"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Sipariş Notu
                  </label>
                  <input
                    id="new-ord-note"
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Örn. Ofisten elden teslim alınacak"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg"
                >
                  Siparişi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
