import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { formatPriceTL } from '../../context/CartContext';
import { useAdminStore, type AdminProductCategory } from '../../context/AdminStoreContext';

type DateRangeDays = 1 | 7 | 14 | 30;

const RANGE_OPTIONS: { days: DateRangeDays; label: string }[] = [
  { days: 1, label: 'Bugün' },
  { days: 7, label: 'Son 7 Gün' },
  { days: 14, label: 'Son 14 Gün' },
  { days: 30, label: 'Son 30 Gün' },
];

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(';') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function AdminDashboardStats() {
  const { orders, users, products, getDailyReports } = useAdminStore();
  const [rangeDays, setRangeDays] = useState<DateRangeDays>(14);
  const [onlyActiveDays, setOnlyActiveDays] = useState(false);

  const dailyRows = useMemo(() => getDailyReports(rangeDays), [getDailyReports, rangeDays]);

  const filteredOrders = useMemo(() => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (rangeDays - 1));
    const cutoffMs = cutoff.getTime();
    return orders.filter((o) => {
      const t = new Date(o.createdAtIso).getTime();
      return !Number.isNaN(t) && t >= cutoffMs;
    });
  }, [orders, rangeDays]);

  const kpis = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.status !== 'iptal');
    const grossRevenue = nonCancelled.reduce((sum, o) => sum + o.grandTotal, 0);
    const collectedRevenue = nonCancelled
      .filter((o) => o.paymentStatus === 'odendi')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const completedOrders = filteredOrders.filter((o) => o.status === 'teslim-edildi').length;
    const pendingOrders = filteredOrders.filter(
      (o) => o.status !== 'teslim-edildi' && o.status !== 'iptal',
    ).length;
    const avgBasket =
      nonCancelled.length > 0 ? Math.round(grossRevenue / nonCancelled.length) : 0;
    const collectionRate =
      grossRevenue > 0 ? Math.round((collectedRevenue / grossRevenue) * 100) : 0;

    return {
      grossRevenue,
      collectedRevenue,
      totalOrders: filteredOrders.length,
      completedOrders,
      pendingOrders,
      avgBasket,
      collectionRate,
    };
  }, [filteredOrders]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<
      AdminProductCategory,
      { category: AdminProductCategory; revenue: number; units: number }
    >();

    for (const order of filteredOrders) {
      if (order.status === 'iptal') continue;
      for (const item of order.items) {
        const existing = map.get(item.category) ?? {
          category: item.category,
          revenue: 0,
          units: 0,
        };
        existing.revenue += item.lineTotal;
        existing.units += item.quantity;
        map.set(item.category, existing);
      }
    }

    const list = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
    const total = list.reduce((sum, r) => sum + r.revenue, 0);
    return list.map((row) => ({
      ...row,
      share: total > 0 ? Math.round((row.revenue / total) * 100) : 0,
    }));
  }, [filteredOrders]);

  const paymentBreakdown = useMemo(() => {
    const map = new Map<string, { label: string; count: number; total: number }>();
    for (const order of filteredOrders) {
      if (order.status === 'iptal') continue;
      const key = order.paymentMethodLabel || 'Diğer';
      const existing = map.get(key) ?? { label: key, count: 0, total: 0 };
      existing.count += 1;
      existing.total += order.grandTotal;
      map.set(key, existing);
    }
    const list = Array.from(map.values()).sort((a, b) => b.total - a.total);
    const grand = list.reduce((sum, item) => sum + item.total, 0);
    return list.map((item) => ({
      ...item,
      share: grand > 0 ? Math.round((item.total / grand) * 100) : 0,
    }));
  }, [filteredOrders]);

  const tableRows = useMemo(() => {
    const reversed = [...dailyRows].reverse();
    return onlyActiveDays ? reversed.filter((r) => r.orderCount > 0) : reversed;
  }, [dailyRows, onlyActiveDays]);

  const handleDownloadDailyCsv = () => {
    const headers = [
      'Tarih',
      'Toplam Sipariş',
      'Tamamlanan',
      'İşlemde / Bekleyen',
      'İptal',
      'Brüt Ciro (TL)',
      'Tahsil Edilen (TL)',
      'Ortalama Sepet (TL)',
      'En Çok Satan Ürün',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(';'),
      ...tableRows.map((row) =>
        [
          row.fullDateLabel,
          row.orderCount,
          row.completedCount,
          row.pendingCount,
          row.cancelledCount,
          row.grossRevenue,
          row.collectedRevenue,
          row.avgBasket,
          row.topProduct,
        ]
          .map(escapeCsvCell)
          .join(';'),
      ),
    ];

    const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tallsoft-gunluk-satis-raporu-${rangeDays}-gun.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Title + Date Range Segmented Control + Export */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#161433]">
            Satış İstatistikleri ve Günlük Raporlar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sipariş hacmi, tahsilat performansı, kategori kırılımı ve günlük ciro hareketleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Rapor zaman aralığı"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = rangeDays === opt.days;
              return (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setRangeDays(opt.days)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#161433] shadow-xs'
                      : 'text-slate-600 hover:text-[#161433]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleDownloadDailyCsv}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Günlük Rapor İndir (CSV)</span>
          </button>
        </div>
      </div>

      {/* 4-Column Flat KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Toplam Satış Cirosu</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#161433]">
            {formatPriceTL(kpis.grossRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Tahsil edilen:{' '}
            <span className="font-mono tabular-nums font-semibold text-emerald-700">
              {formatPriceTL(kpis.collectedRevenue)}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Toplam Sipariş</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#161433]">
            {kpis.totalOrders} Adet
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            <span className="text-emerald-700 font-medium">{kpis.completedOrders} teslim</span>
            <span aria-hidden="true"> · </span>
            <span className="text-[#b45309] font-medium">{kpis.pendingOrders} işlemde</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Ortalama Sepet Tutarı</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#161433]">
            {formatPriceTL(kpis.avgBasket)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Tahsilat oranı:{' '}
            <span className="font-mono tabular-nums font-semibold text-[#4c45b3]">
              %{kpis.collectionRate}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Kayıtlı Müşteri & Ürün</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-[#161433]">
            {users.length} / {products.length}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {users.filter((u) => u.status === 'aktif').length} aktif kullanıcı ·{' '}
            {products.filter((p) => p.status === 'aktif').length} satışta ürün
          </p>
        </div>
      </div>

      {/* Primary Charts Grid: Daily Revenue Area Chart + Category Bar Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-base font-bold text-[#161433]">
                Günlük Satış Cirosu Grafiği
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Seçili dönem boyunca günlük brüt satış (TL) ve tahsilat eğilimi
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#564fcc]" aria-hidden="true" />
                Brüt Ciro
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#16a34a]" aria-hidden="true" />
                Tahsil Edilen
              </span>
            </div>
          </div>

          <div className="mt-5 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyRows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="tsRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#564fcc" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#564fcc" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="tsCollectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `${Math.round(v / 1000)}B ₺` : `${v} ₺`
                  }
                  width={56}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatPriceTL(Number(value) || 0),
                    name === 'grossRevenue' ? 'Brüt Ciro' : 'Tahsil Edilen',
                  ]}
                  labelFormatter={(label) => `Tarih: ${String(label)}`}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="grossRevenue"
                  stroke="#564fcc"
                  strokeWidth={2.2}
                  fill="url(#tsRevenueGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="collectedRevenue"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fill="url(#tsCollectedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Daily Order Count Bar Chart */}
        <section className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-[#161433]">
              Günlük Sipariş Adedi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Gün bazında açılan sipariş sayıları
            </p>
          </div>

          <div className="mt-5 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyRows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [`${Number(value) || 0} Sipariş`, 'Adet']}
                  labelFormatter={(label) => `Tarih: ${String(label)}`}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="orderCount" fill="#564fcc" radius={[5, 5, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Category Distribution & Payment Method Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="pb-3.5 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-[#161433]">
              Kategori Bazlı Satış Performansı
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ürün gruplarına göre ciro payı ve satış adedi
            </p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="py-8 text-sm text-slate-500 text-center">
              Seçili tarih aralığında kategori satış verisi bulunamadı.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-semibold text-[#161433]">{item.category}</span>
                    <div className="flex items-center gap-3 font-mono tabular-nums text-xs">
                      <span className="text-slate-500">{item.units} adet</span>
                      <span className="font-bold text-[#161433]">
                        {formatPriceTL(item.revenue)}
                      </span>
                      <span className="text-[#564fcc] font-semibold w-9 text-right">
                        %{item.share}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#564fcc] transition-all duration-300"
                      style={{ width: `${Math.max(item.share, 3)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="pb-3.5 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-[#161433]">
              Ödeme Yöntemi Dağılımı
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Banka Havalesi / EFT, Kredi Kartı ve Ofiste Ödeme tercihleri
            </p>
          </div>

          {paymentBreakdown.length === 0 ? (
            <p className="py-8 text-sm text-slate-500 text-center">
              Seçili tarih aralığında ödeme verisi bulunamadı.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {paymentBreakdown.map((row) => (
                <div
                  key={row.label}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#161433] truncate">{row.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {row.count} sipariş · Toplam cironun %{row.share}’i
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-bold text-[#161433] shrink-0">
                    {formatPriceTL(row.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Detailed Daily Sales Report Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 sm:px-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#161433]">
              Detaylı Günlük Satış Raporu
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Her güne ait sipariş sayısı, tamamlanma durumu, brüt ciro ve tahsilat özeti
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyActiveDays}
              onChange={(e) => setOnlyActiveDays(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-[#564fcc]"
            />
            <span>Yalnızca satış olan günleri göster</span>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-5">Tarih</th>
                <th className="py-3 px-4 text-right">Sipariş</th>
                <th className="py-3 px-4 text-right">Teslim</th>
                <th className="py-3 px-4 text-right">İşlemde</th>
                <th className="py-3 px-4 text-right">İptal</th>
                <th className="py-3 px-4 text-right">Brüt Ciro</th>
                <th className="py-3 px-4 text-right">Tahsilat</th>
                <th className="py-3 px-4 text-right">Ort. Sepet</th>
                <th className="py-3 px-4 sm:px-5">En Çok Satan Ürün</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    Seçili filtreye uygun günlük rapor kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                tableRows.map((row) => (
                  <tr key={row.dateKey} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 sm:px-5 font-mono tabular-nums font-semibold text-[#161433] whitespace-nowrap">
                      {row.fullDateLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#161433]">
                      {row.orderCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                      {row.completedCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#b45309]">
                      {row.pendingCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700">
                      {row.cancelledCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#161433] whitespace-nowrap">
                      {formatPriceTL(row.grossRevenue)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                      {formatPriceTL(row.collectedRevenue)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {row.avgBasket > 0 ? formatPriceTL(row.avgBasket) : '—'}
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-slate-700 max-w-[240px] truncate">
                      {row.topProduct}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
