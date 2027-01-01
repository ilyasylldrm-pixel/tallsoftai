import { useMemo, useState, type FormEvent } from 'react';
import { Mail, MessageSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { formatPriceTL } from '../../context/CartContext';
import {
  formatDateTimeTR,
  USER_ROLE_LABELS,
  USER_STATUS_META,
  useAdminStore,
  type AdminUser,
  type AdminUserRole,
  type AdminUserStatus,
  type MessageComposerPrefill,
} from '../../context/AdminStoreContext';

interface AdminUsersTabProps {
  onComposeMessage: (prefill: MessageComposerPrefill) => void;
}

const ROLE_OPTIONS: AdminUserRole[] = [
  'kurumsal-musteri',
  'bireysel-musteri',
  'destek',
  'yonetici',
];

interface UserFormState {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  taxOrTcNo: string;
  city: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  notes: string;
}

const EMPTY_USER_FORM: UserFormState = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  taxOrTcNo: '',
  city: 'Konya',
  role: 'kurumsal-musteri',
  status: 'aktif',
  notes: '',
};

export function AdminUsersTab({ onComposeMessage }: AdminUsersTabProps) {
  const { users, orders, addUser, updateUser, deleteUser } = useAdminStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | AdminUserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUserStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_USER_FORM);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Compute order count and spend per user by matching email or normalized phone
  const userOrderStats = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const u of users) {
      const cleanPhone = u.phone.replace(/\D/g, '');
      const cleanEmail = u.email.trim().toLowerCase();
      let count = 0;
      let total = 0;
      for (const o of orders) {
        if (o.status === 'iptal') continue;
        const oPhone = o.customerPhone.replace(/\D/g, '');
        const oEmail = o.customerEmail.trim().toLowerCase();
        const matched =
          (cleanEmail && oEmail && cleanEmail === oEmail) ||
          (cleanPhone && oPhone && cleanPhone === oPhone);
        if (matched) {
          count += 1;
          total += o.grandTotal;
        }
      }
      map.set(u.id, { count, total });
    }
    return map;
  }, [orders, users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLocaleLowerCase('tr-TR').includes(q) ||
        u.companyName.toLocaleLowerCase('tr-TR').includes(q) ||
        u.email.toLocaleLowerCase('tr-TR').includes(q) ||
        u.phone.toLocaleLowerCase('tr-TR').includes(q) ||
        u.city.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [roleFilter, search, statusFilter, users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(EMPTY_USER_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setForm({
      fullName: user.fullName,
      companyName: user.companyName,
      email: user.email,
      phone: user.phone,
      taxOrTcNo: user.taxOrTcNo,
      city: user.city,
      role: user.role,
      status: user.status,
      notes: user.notes,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.fullName.trim().length < 2) {
      setFormError('Lütfen geçerli bir ad soyad girin.');
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      setFormError('En az bir telefon numarası veya e-posta adresi girmelisiniz.');
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      companyName: form.companyName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      taxOrTcNo: form.taxOrTcNo.trim(),
      city: form.city.trim() || 'Konya',
      role: form.role,
      status: form.status,
      notes: form.notes.trim(),
    };

    if (editingUser) {
      updateUser(editingUser.id, payload);
      setFeedback(`“${payload.fullName}” kullanıcı bilgileri güncellendi.`);
    } else {
      addUser(payload);
      setFeedback(`“${payload.fullName}” sisteme yeni kullanıcı olarak eklendi.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#161433]">
            Kullanıcı Yönetimi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kurumsal ve bireysel müşteriler ile yetkili personellerin rol, durum ve iletişim
            kayıtlarını yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Yeni Kullanıcı Ekle</span>
        </button>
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
            placeholder="Ad soyad, firma unvanı, e-posta, telefon veya şehir ara..."
            className="w-full pl-9 pr-3.5 py-2 min-h-[40px] text-sm text-[#161433] bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Rol filtresi"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | AdminUserRole)}
            className="px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#161433] bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          >
            <option value="all">Tüm Roller</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {USER_ROLE_LABELS[r]}
              </option>
            ))}
          </select>

          <select
            aria-label="Durum filtresi"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | AdminUserStatus)}
            className="px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#161433] bg-white border border-slate-200 focus:border-[#564fcc] focus:outline-none rounded-lg"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="aktif">Aktif</option>
            <option value="pasif">Pasif</option>
            <option value="askida">Askıda</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-5">Kullanıcı / Firma</th>
                <th className="py-3 px-4">İletişim</th>
                <th className="py-3 px-4">Rol</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4 text-right">Sipariş / Harcama</th>
                <th className="py-3 px-4">Son İşlem</th>
                <th className="py-3 px-4 sm:px-5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Arama kriterlerine uygun kullanıcı bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const statusMeta = USER_STATUS_META[user.status];
                  const stats = userOrderStats.get(user.id) ?? { count: 0, total: 0 };
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 sm:px-5">
                        <p className="font-semibold text-[#161433]">{user.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {user.companyName || 'Bireysel Hesap'} · {user.city}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-xs font-mono tabular-nums text-[#161433]">
                          {user.phone || '—'}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[210px]">
                          {user.email || 'E-posta kayıtlı değil'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-700 whitespace-nowrap">
                        {USER_ROLE_LABELS[user.role]}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`${user.fullName} hesap durumu`}
                          value={user.status}
                          onChange={(e) =>
                            updateUser(user.id, { status: e.target.value as AdminUserStatus })
                          }
                          className={`text-xs font-semibold bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-[#564fcc] cursor-pointer ${statusMeta.textClass}`}
                        >
                          <option value="aktif" className="text-[#161433]">
                            Aktif
                          </option>
                          <option value="pasif" className="text-[#161433]">
                            Pasif
                          </option>
                          <option value="askida" className="text-[#161433]">
                            Askıda
                          </option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {stats.count > 0 ? (
                          <div>
                            <p className="font-semibold text-[#161433]">
                              {formatPriceTL(stats.total)}
                            </p>
                            <p className="text-[11px] text-slate-500">{stats.count} sipariş</p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTimeTR(user.lastActivityIso)}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onComposeMessage({
                                channel: 'email',
                                recipientName: user.fullName,
                                recipientEmail: user.email,
                                recipientPhone: user.phone,
                                subject: 'TALLSOFT Bilgilendirme',
                                body: `Sayın ${user.fullName},\n\n`,
                              })
                            }
                            title="E-posta gönder"
                            aria-label={`${user.fullName} kullanıcısına e-posta gönder`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#564fcc] text-slate-600 hover:text-[#564fcc] transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onComposeMessage({
                                channel: 'whatsapp',
                                recipientName: user.fullName,
                                recipientEmail: user.email,
                                recipientPhone: user.phone,
                                body: `Sayın ${user.fullName}, `,
                              })
                            }
                            title="WhatsApp / SMS mesajı gönder"
                            aria-label={`${user.fullName} kullanıcısına mesaj gönder`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-emerald-500 text-slate-600 hover:text-emerald-700 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            title="Kullanıcıyı düzenle"
                            aria-label={`${user.fullName} kullanıcısını düzenle`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#564fcc] text-slate-600 hover:text-[#564fcc] transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          {user.role !== 'yonetici' && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteUser(user.id);
                                setFeedback(`“${user.fullName}” silindi.`);
                              }}
                              title="Kullanıcıyı sil"
                              aria-label={`${user.fullName} kullanıcısını sil`}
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

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          className="fixed inset-0 z-50 bg-[#0b0a19]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h2 id="user-modal-title" className="font-display text-lg font-bold text-[#161433]">
                {editingUser ? 'Kullanıcı Bilgilerini Düzenle' : 'Yeni Kullanıcı Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Kapat"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="usr-fullname"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Ad Soyad *
                  </label>
                  <input
                    id="usr-fullname"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Örn. Mehmet Demir"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-company"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Firma Unvanı (Opsiyonel)
                  </label>
                  <input
                    id="usr-company"
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm((prev) => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Örn. Demir Yapı Ltd. Şti."
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-phone"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Telefon
                  </label>
                  <input
                    id="usr-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="05XX XXX XX XX"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-email"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    E-Posta
                  </label>
                  <input
                    id="usr-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="ornek@firma.com.tr"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-vkn"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    VKN / T.C. Kimlik No
                  </label>
                  <input
                    id="usr-vkn"
                    type="text"
                    value={form.taxOrTcNo}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, taxOrTcNo: e.target.value.replace(/\D/g, '') }))
                    }
                    maxLength={11}
                    placeholder="10 veya 11 hane"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm font-mono text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-city"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Şehir
                  </label>
                  <input
                    id="usr-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="usr-role"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Rol
                  </label>
                  <select
                    id="usr-role"
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value as AdminUserRole }))
                    }
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {USER_ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="usr-status"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Hesap Durumu
                  </label>
                  <select
                    id="usr-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value as AdminUserStatus }))
                    }
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="pasif">Pasif</option>
                    <option value="askida">Askıda</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="usr-notes"
                    className="block text-xs font-semibold text-[#161433] mb-1.5"
                  >
                    Müşteri / Yetkili Notu
                  </label>
                  <textarea
                    id="usr-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Sertifika bitiş tarihi, özel indirim veya teknik kurulum notları..."
                    className="w-full px-3.5 py-2.5 text-sm text-[#161433] border border-slate-300 focus:border-[#564fcc] focus:outline-none rounded-lg resize-none"
                  />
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
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg"
                >
                  {editingUser ? 'Değişiklikleri Kaydet' : 'Kullanıcıyı Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
