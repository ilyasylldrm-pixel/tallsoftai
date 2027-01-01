import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { compressImageFile } from '../../context/AdminCmsContext';
import { formatPriceTL } from '../../context/CartContext';
import {
  PRODUCT_STATUS_META,
  useAdminStore,
  type AdminProduct,
  type AdminProductCategory,
  type AdminProductStatus,
} from '../../context/AdminStoreContext';
import { TALLSOFT_ASSETS } from '../../data/tallsoftData';
import { ResilientImage } from '../ResilientImage';

const PRODUCT_CATEGORIES: AdminProductCategory[] = [
  'e-İmza',
  'e-Fatura & e-Belge',
  'Mali Mühür',
  'KEP',
  'ERP & Yazılım',
  'Donanım & Aksesuar',
];

const PRESET_PRODUCT_IMAGES: { label: string; src: string }[] = [
  { label: 'Arkİmza Kutu', src: '/assets/aistudio/1_c4eca886.png' },
  { label: 'e-Belge', src: TALLSOFT_ASSETS.efaturaBelge },
  { label: 'Mali Mühür', src: TALLSOFT_ASSETS.maliMuhurToken },
  { label: 'KEP', src: TALLSOFT_ASSETS.kepLogo },
];

interface ProductFormState {
  title: string;
  sku: string;
  category: AdminProductCategory;
  price: string;
  unlimitedStock: boolean;
  stock: string;
  status: AdminProductStatus;
  deliveryNote: string;
  summary: string;
  imageSrc: string;
}

const EMPTY_FORM: ProductFormState = {
  title: '',
  sku: '',
  category: 'e-İmza',
  price: '',
  unlimitedStock: false,
  stock: '25',
  status: 'aktif',
  deliveryNote: 'Aynı gün kargo veya Konya ofisimizden teslim',
  summary: '',
  imageSrc: '/assets/aistudio/1_c4eca886.png',
};

export function AdminProductsTab() {
  const { products, addProduct, updateProduct, deleteProduct } = useAdminStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | AdminProductCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminProductStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [statusFeedback, setStatusFeedback] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.sku.toLocaleLowerCase('tr-TR').includes(q) ||
        p.category.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [categoryFilter, products, search, statusFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      sku: `TS-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      unlimitedStock: product.stock === null,
      stock: product.stock === null ? '' : String(product.stock),
      status: product.status,
      deliveryNote: product.deliveryNote,
      summary: product.summary,
      imageSrc: product.imageSrc,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imageSrc: compressed }));
    } catch {
      setFormError('Görsel yüklenemedi. Lütfen farklı bir dosya deneyin.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    const parsedPrice = Number(form.price.replace(',', '.'));
    if (trimmedTitle.length < 3) {
      setFormError('Lütfen en az 3 karakterlik bir ürün adı girin.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError('Lütfen geçerli bir satış fiyatı (TL) girin.');
      return;
    }

    const parsedStock = form.unlimitedStock
      ? null
      : Math.max(0, Number.parseInt(form.stock || '0', 10) || 0);

    const payload = {
      title: trimmedTitle,
      sku: form.sku.trim() || `TS-${Date.now().toString().slice(-4)}`,
      category: form.category,
      price: Math.round(parsedPrice * 100) / 100,
      stock: parsedStock,
      status: form.status,
      deliveryNote: form.deliveryNote.trim() || 'Aynı gün işleme alınır',
      summary:
        form.summary.trim() ||
        'TALLSOFT güvencesiyle kurulum ve satış sonrası teknik destek dahildir.',
      imageSrc: form.imageSrc.trim() || '/assets/aistudio/1_c4eca886.png',
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
      setStatusFeedback(`“${payload.title}” güncellendi.`);
    } else {
      addProduct(payload);
      setStatusFeedback(`“${payload.title}” ürün kataloğuna eklendi ve sitede yayına alındı.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#161433]">
            Ürün Yönetimi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Yeni ürün ekleyin, fiyatları ve stok durumunu güncelleyin. Yapılan fiyat değişiklikleri
            mağaza sepetiyle anlık senkronize olur.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Yeni Ürün Ekle</span>
        </button>
      </div>

      {statusFeedback && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-3"
        >
          <span>{statusFeedback}</span>
          <button
            type="button"
            onClick={() => setStatusFeedback('')}
            aria-label="Bildirimi kapat"
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün adı, stok kodu (SKU) veya kategori ara..."
            className="w-full pl-9 pr-3.5 py-2 min-h-[40px] text-sm text-[#161433] bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Kategori filtresi"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | AdminProductCategory)}
            className="px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#161433] bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          >
            <option value="all">Tüm Kategoriler</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Durum filtresi"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | AdminProductStatus)}
            className="px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#161433] bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="aktif">Satışta</option>
            <option value="taslak">Taslak</option>
            <option value="tukendi">Stok Tükendi</option>
          </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-5">Ürün</th>
                <th className="py-3 px-4">Stok Kodu</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Satış Fiyatı</th>
                <th className="py-3 px-4 text-right">Stok</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4 sm:px-5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <p className="text-sm font-medium text-slate-600">
                      Arama kriterlerinize uygun ürün bulunamadı.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#564fcc] hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Yeni ürün ekle</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const statusMeta = PRODUCT_STATUS_META[product.status];
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 sm:px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-lg bg-[#f8f7ff] border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                            <ResilientImage
                              src={product.imageSrc}
                              alt={product.title}
                              fallbackTitle={product.title}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#161433] truncate max-w-[290px]">
                              {product.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate max-w-[290px]">
                              {product.deliveryNote}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-700 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#161433] whitespace-nowrap">
                        {formatPriceTL(product.price)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs sm:text-sm text-slate-700 whitespace-nowrap">
                        {product.stock === null ? 'Dijital / Sınırsız' : `${product.stock} adet`}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${statusMeta.textClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#564fcc] text-xs font-medium text-[#161433] hover:text-[#564fcc] transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Düzenle</span>
                          </button>
                          {!product.isCore && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(product.id);
                                setStatusFeedback(`“${product.title}” silindi.`);
                              }}
                              aria-label={`${product.title} ürününü sil`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-red-300 text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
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
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-product-modal-title"
          className="fixed inset-0 z-50 bg-[#0b0a19]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2
                  id="admin-product-modal-title"
                  className="font-display text-lg font-bold text-[#161433]"
                >
                  {editingProduct ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ürün bilgileri kaydedildiğinde katalog ve fiyatlar otomatik güncellenir.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Kapat"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#161433]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-title"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Ürün Adı *
                  </label>
                  <input
                    id="prod-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Örn. 3 Yıllık Kurumsal e-Mühür Paketi"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Kategori
                  </label>
                  <select
                    id="prod-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as AdminProductCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-sku"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Stok Kodu (SKU)
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
                    placeholder="Örn. TS-EMUHUR-3Y"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Satış Fiyatı (KDV Dahil ₺) *
                  </label>
                  <input
                    id="prod-price"
                    type="text"
                    inputMode="decimal"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        price: e.target.value.replace(/[^0-9.,]/g, ''),
                      }))
                    }
                    placeholder="Örn. 2950"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono tabular-nums text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-status"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Yayın Durumu
                  </label>
                  <select
                    id="prod-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as AdminProductStatus,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    <option value="aktif">Satışta (Yayında)</option>
                    <option value="taslak">Taslak (Gizli)</option>
                    <option value="tukendi">Stok Tükendi</option>
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="flex-1">
                    <label
                      htmlFor="prod-stock"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      Stok Adedi
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      min={0}
                      disabled={form.unlimitedStock}
                      value={form.unlimitedStock ? '' : form.stock}
                      onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                      placeholder={form.unlimitedStock ? 'Dijital / Sınırsız' : 'Örn. 50'}
                      className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono tabular-nums text-[#161433] bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 min-h-[42px] text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.unlimitedStock}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, unlimitedStock: e.target.checked }))
                      }
                      className="w-4 h-4 rounded border-slate-300 accent-[#564fcc]"
                    />
                    <span>Dijital hizmet / sınırsız stok</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-delivery"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Teslimat / Aktivasyon Notu
                  </label>
                  <input
                    id="prod-delivery"
                    type="text"
                    value={form.deliveryNote}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, deliveryNote: e.target.value }))
                    }
                    placeholder="Örn. 15 dakikada ofisten teslim · 81 ile aynı gün kargo"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-summary"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Kısa Ürün Açıklaması
                  </label>
                  <textarea
                    id="prod-summary"
                    rows={3}
                    value={form.summary}
                    onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                    placeholder="Ürünün kapsamı, dahil hizmetler ve kullanım alanlarını özetleyin..."
                    className="w-full px-3.5 py-2.5 text-sm text-[#161433] bg-white border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg resize-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2.5">
                  <label className="block text-xs font-semibold text-[#161433]">
                    Ürün Görseli (Hazır Seçin veya Yükleyin)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_PRODUCT_IMAGES.map((preset) => (
                      <button
                        key={preset.src}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, imageSrc: preset.src }))}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          form.imageSrc === preset.src
                            ? 'bg-[#f0efff] border-[#564fcc] text-[#4c45b3]'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#4c45b3] bg-[#f0efff] hover:bg-[#e2e0ff] border border-[#c4c1ff] rounded-lg cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{uploadingImg ? 'Yükleniyor...' : 'Dosya Yükle'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {formError}
                </p>
              )}

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors"
                >
                  {editingProduct ? 'Değişiklikleri Kaydet' : 'Ürünü Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
