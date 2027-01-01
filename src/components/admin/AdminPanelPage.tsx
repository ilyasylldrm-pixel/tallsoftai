import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Edit3,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useAdminCms } from '../../context/AdminCmsContext';
import { useAdminStore, type MessageComposerPrefill } from '../../context/AdminStoreContext';
import { AdminCommunicationTab } from './AdminCommunicationTab';
import { AdminDashboardStats } from './AdminDashboardStats';
import { AdminOrdersTab } from './AdminOrdersTab';
import { AdminProductsTab } from './AdminProductsTab';
import { AdminUsersTab } from './AdminUsersTab';
import { VatanSMSPanel } from './VatanSMSPanel';
import { KolayGelsinPanel, type KolayGelsinPrefill } from './KolayGelsinPanel';
import { ApiKeysPanel } from './ApiKeysPanel';

type AdminTabId =
  | 'stats'
  | 'products'
  | 'orders'
  | 'users'
  | 'messages'
  | 'vatansms'
  | 'kolaygelsin'
  | 'apikeys';

interface AdminPanelPageProps {
  onExitToSite: () => void;
}

const NAV_ITEMS: { id: AdminTabId; label: string; shortLabel: string }[] = [
  { id: 'stats', label: 'İstatistikler & Raporlar', shortLabel: 'İstatistikler' },
  { id: 'products', label: 'Ürün Yönetimi', shortLabel: 'Ürünler' },
  { id: 'orders', label: 'Sipariş Takibi', shortLabel: 'Siparişler' },
  { id: 'users', label: 'Kullanıcı Yönetimi', shortLabel: 'Kullanıcılar' },
  { id: 'messages', label: 'Mail & Mesaj', shortLabel: 'Mail & Mesaj' },
  { id: 'vatansms', label: 'VatanSMS Paneli', shortLabel: 'VatanSMS' },
  { id: 'kolaygelsin', label: 'Kolay Gelsin Kargo', shortLabel: 'Kargo' },
  { id: 'apikeys', label: 'API Anahtarları', shortLabel: 'API' },
];

export function AdminPanelPage({ onExitToSite }: AdminPanelPageProps) {
  const {
    isAdmin,
    hasPassword,
    unlockWithoutPassword,
    setupAdminPassword,
    verifyAdminPassword,
    logoutAdmin,
    setEditMode,
    setDrawerOpen,
  } = useAdminCms();
  const { products, orders, users, messages } = useAdminStore();

  const [activeTab, setActiveTab] = useState<AdminTabId>('stats');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [messagePrefill, setMessagePrefill] = useState<MessageComposerPrefill | null>(null);
  const [cargoPrefill, setCargoPrefill] = useState<KolayGelsinPrefill | null>(null);

  // Login gate state
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loginError, setLoginError] = useState('');

  const activeOrderCount = useMemo(
    () => orders.filter((o) => o.status !== 'teslim-edildi' && o.status !== 'iptal').length,
    [orders],
  );

  const handleComposeMessage = useCallback((prefill: MessageComposerPrefill) => {
    setMessagePrefill(prefill);
    setActiveTab('messages');
    setMobileNavOpen(false);
  }, []);

  const handleClearPrefill = useCallback(() => {
    setMessagePrefill(null);
  }, []);

  const handleCreateCargo = useCallback((prefill: KolayGelsinPrefill) => {
    setCargoPrefill(prefill);
    setActiveTab('kolaygelsin');
    setMobileNavOpen(false);
  }, []);

  const handleClearCargoPrefill = useCallback(() => {
    setCargoPrefill(null);
  }, []);

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError('');

    if (!hasPassword) {
      if (password.trim().length < 4) {
        setLoginError('Şifre en az 4 karakter olmalıdır.');
        return;
      }
      if (password !== passwordConfirm) {
        setLoginError('Girilen şifreler birbiriyle eşleşmiyor.');
        return;
      }
      await setupAdminPassword(password);
      setPassword('');
      setPasswordConfirm('');
      return;
    }

    const ok = await verifyAdminPassword(password);
    if (!ok) {
      setLoginError('Yönetici şifresi hatalı. Lütfen tekrar deneyin.');
      return;
    }
    setPassword('');
  };

  const handleOpenLiveCms = () => {
    setEditMode(true);
    setDrawerOpen(true);
    onExitToSite();
  };

  // Unauthenticated Gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f8f7ff] text-[#0b0a19] flex flex-col">
        <header className="bg-white border-b border-[#e2e0ff] px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#161433] text-white">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#161433] leading-tight">
                TALLSOFT Operasyon
              </p>
              <p className="text-[11px] text-slate-500">Yönetim Paneli</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToSite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Siteye Dön</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden shadow-[0_14px_36px_rgba(22,20,51,0.08)]">
            <div className="px-6 py-5 bg-[#161433] text-white flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#564fcc] shrink-0">
                <Lock className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
              <div>
                  <p className="font-display text-lg font-bold leading-tight">Operasyon Girişi</p>
                <p className="text-xs text-[#c4c1ff] mt-0.5">
                  Ürün, sipariş, kullanıcı ve satış raporlarına erişin
                </p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              {!hasPassword ? (
                <>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    Yönetim paneline ilk kez giriş yapıyorsunuz. Hemen tek tıkla paneli
                    açabilir veya isteğe bağlı olarak kendi yönetici şifrenizi belirleyebilirsiniz.
                  </p>

                  <button
                    type="button"
                    onClick={unlockWithoutPassword}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Operasyon Panelini Aç</span>
                  </button>

                  <div className="relative py-1 flex items-center">
                    <div className="flex-1 border-t border-[#e2e0ff]" />
                    <span className="px-3 text-[11px] font-medium text-slate-400">
                      veya şifre tanımlayın
                    </span>
                    <div className="flex-1 border-t border-[#e2e0ff]" />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#161433] mb-1">
                        Yeni Yönetici Şifresi
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="En az 4 karakter"
                        className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#161433] mb-1">
                        Şifre Tekrar
                      </label>
                      <input
                        type="password"
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                        placeholder="Şifreyi tekrar girin"
                        className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    Devam etmek için belirlediğiniz yönetici şifresini girin.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-[#161433] mb-1">
                      Yönetici Şifresi
                    </label>
                    <input
                      type="password"
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Şifreniz"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                    />
                  </div>
                </div>
              )}

              {loginError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                  hasPassword
                    ? 'bg-[#564fcc] hover:bg-[#4c45b3] text-white'
                    : 'bg-[#f0efff] hover:bg-[#e2e0ff] text-[#4c45b3] border border-[#c4c1ff]'
                }`}
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{hasPassword ? 'Panele Giriş Yap' : 'Şifre Oluştur ve Giriş Yap'}</span>
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const getTabIcon = (id: AdminTabId) => {
    switch (id) {
      case 'stats':
        return BarChart3;
      case 'products':
        return Package;
      case 'orders':
        return ShoppingBag;
      case 'users':
        return Users;
      case 'messages':
        return Mail;
      case 'vatansms':
        return Smartphone;
      case 'kolaygelsin':
        return Truck;
      case 'apikeys':
        return KeyRound;
    }
  };

  const getTabCount = (id: AdminTabId): number | null => {
    switch (id) {
      case 'products':
        return products.length;
      case 'orders':
        return activeOrderCount;
      case 'users':
        return users.length;
      case 'messages':
        return messages.length;
      default:
        return null;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#161433] text-white">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#2b2866] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#564fcc] text-white shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold tracking-tight text-white truncate">
              TALLSOFT
            </p>
            <p className="text-[11px] text-[#c4c1ff] truncate">Operasyon</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Menüyü kapat"
          className="lg:hidden w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Yönetim paneli menüsü" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = getTabIcon(item.id);
          const count = getTabCount(item.id);
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#564fcc] text-white font-semibold'
                  : 'text-[#d3d0ff] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#a7a1ff]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`font-mono tabular-nums text-xs ${
                    active ? 'text-white/90 font-semibold' : 'text-[#a7a1ff]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Utility Actions */}
      <div className="p-3 border-t border-[#2b2866] space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={handleOpenLiveCms}
          className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium text-[#d3d0ff] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
        >
          <Edit3 className="w-4 h-4 text-[#a7a1ff] shrink-0" aria-hidden="true" />
          <span className="truncate">Canlı İçerik Düzenleyici</span>
        </button>
        <button
          type="button"
          onClick={onExitToSite}
          className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium text-[#d3d0ff] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4 text-[#a7a1ff] shrink-0" aria-hidden="true" />
          <span className="truncate">Mağazaya Dön</span>
        </button>
        <button
          type="button"
          onClick={logoutAdmin}
          className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/20 hover:text-white transition-colors whitespace-nowrap"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f7ff] text-[#0b0a19] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-[#2b2866]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-[#0b0a19]/60 flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#e2e0ff] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Yönetim menüsünü aç"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] text-[#161433] hover:bg-[#f0efff]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">TALLSOFT Operasyon</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#161433] truncate">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeTab !== 'messages' && (
              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
                <span>Mesaj Gönder</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#c4c1ff]" aria-hidden="true" />
              <span>Siteyi Gör</span>
            </button>
          </div>
        </header>

        {/* Active Tab Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'stats' && <AdminDashboardStats />}
          {activeTab === 'products' && <AdminProductsTab />}
          {activeTab === 'orders' && (
            <AdminOrdersTab
              onComposeMessage={handleComposeMessage}
              onCreateKolayGelsinShipment={handleCreateCargo}
            />
          )}
          {activeTab === 'users' && (
            <AdminUsersTab onComposeMessage={handleComposeMessage} />
          )}
          {activeTab === 'messages' && (
            <AdminCommunicationTab
              prefill={messagePrefill}
              onClearPrefill={handleClearPrefill}
              onOpenVatanSms={() => setActiveTab('vatansms')}
            />
          )}
          {activeTab === 'vatansms' && <VatanSMSPanel />}
          {activeTab === 'kolaygelsin' && (
            <KolayGelsinPanel
              prefill={cargoPrefill}
              onClearPrefill={handleClearCargoPrefill}
            />
          )}
          {activeTab === 'apikeys' && <ApiKeysPanel />}
        </main>
      </div>
    </div>
  );
}
