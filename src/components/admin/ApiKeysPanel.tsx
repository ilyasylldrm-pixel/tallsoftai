import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { formatDateTimeTR } from '../../context/AdminStoreContext';

type ApiKeyEnvironment = 'live' | 'test';
type ApiKeyStatus = 'active' | 'revoked';

interface ScopeOption {
  id: string;
  label: string;
  description: string;
}

interface ApiKeyItem {
  id: string;
  name: string;
  environment: ApiKeyEnvironment;
  keyPrefix: string;
  keyLast4: string;
  maskedKey: string;
  scopes: string[];
  rateLimitPerMin: number;
  status: ApiKeyStatus;
  isExpired: boolean;
  createdAtIso: string;
  updatedAtIso: string;
  rotatedAtIso?: string;
  revokedAtIso?: string;
  expiresAtIso: string | null;
  lastUsedAtIso: string | null;
  usageCount: number;
  notes: string;
}

interface ExternalIntegrationStatus {
  id: string;
  name: string;
  configured: boolean;
  environment: string;
  missingKeys: string[];
}

interface AuditLogItem {
  id: string;
  timestampIso: string;
  keyId: string;
  keyName: string;
  keyPrefix: string;
  method: string;
  endpoint: string;
  statusCode: number;
  maskedIp: string;
}

interface AuthStatusState {
  loaded: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  requiresSetup: boolean;
}

type TestEndpointId = 'me' | 'catalog' | 'services' | 'integrations' | 'quote';

const TEST_ENDPOINTS: {
  id: TestEndpointId;
  method: 'GET' | 'POST';
  path: string;
  label: string;
  requiredScope: string;
}[] = [
  {
    id: 'me',
    method: 'GET',
    path: '/api/v1/me',
    label: 'Anahtar Doğrulama (/me)',
    requiredScope: 'Herhangi aktif anahtar',
  },
  {
    id: 'catalog',
    method: 'GET',
    path: '/api/v1/catalog',
    label: 'Ürün & Paket Kataloğu',
    requiredScope: 'catalog:read',
  },
  {
    id: 'services',
    method: 'GET',
    path: '/api/v1/services',
    label: 'Kurumsal Hizmet Listesi',
    requiredScope: 'services:read',
  },
  {
    id: 'integrations',
    method: 'GET',
    path: '/api/v1/integrations/status',
    label: 'Entegrasyon Hazırlık Durumu',
    requiredScope: 'integrations:status',
  },
  {
    id: 'quote',
    method: 'POST',
    path: '/api/v1/orders/quote',
    label: 'KDV Dahil Teklif Hesapla',
    requiredScope: 'orders:write',
  },
];

const DEFAULT_SCOPES: ScopeOption[] = [
  {
    id: 'catalog:read',
    label: 'Katalog Okuma',
    description: 'e-İmza, e-Fatura, KEP ve Mali Mühür paket listesini okuma (/api/v1/catalog)',
  },
  {
    id: 'services:read',
    label: 'Hizmet Bilgileri',
    description: 'Kurumsal hizmet detayları ve SLA bilgilerine erişim (/api/v1/services)',
  },
  {
    id: 'orders:read',
    label: 'Sipariş Sorgulama',
    description: 'Sipariş ve fiyat teklifi kayıtlarını okuma',
  },
  {
    id: 'orders:write',
    label: 'Teklif / Sipariş Oluşturma',
    description: 'ERP ve dış sistemlerden KDV dahil teklif hesaplama (/api/v1/orders/quote)',
  },
  {
    id: 'integrations:status',
    label: 'Entegrasyon Durumu',
    description: 'Paycell, VatanSMS ve Kolay Gelsin sağlık/hazırlık kontrolü',
  },
];

export function ApiKeysPanel() {
  // Server-verified Bearer token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AuthStatusState>({
    loaded: false,
    mode: 'unclaimed',
    requiresSetup: false,
  });

  // Auth form state
  const [authPassword, setAuthPassword] = useState('');
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // API keys workspace state
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [availableScopes, setAvailableScopes] = useState<ScopeOption[]>(DEFAULT_SCOPES);
  const [externalIntegrations, setExternalIntegrations] = useState<ExternalIntegrationStatus[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Create key form state
  const [keyName, setKeyName] = useState('');
  const [environment, setEnvironment] = useState<ApiKeyEnvironment>('live');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'catalog:read',
    'services:read',
    'orders:write',
  ]);
  const [rateLimitPerMin, setRateLimitPerMin] = useState<number>(120);
  const [expiresInDays, setExpiresInDays] = useState<number>(365);
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  // One-time revealed key (shown only right after create/rotate)
  const [revealedSecret, setRevealedSecret] = useState<{
    keyName: string;
    environment: ApiKeyEnvironment;
    secret: string;
    isRotated: boolean;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Confirm delete/revoke state (no window.confirm)
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    type: 'revoke' | 'rotate' | 'delete';
  } | null>(null);
  const [mutatingKeyId, setMutatingKeyId] = useState<string | null>(null);

  // Live API tester state (ephemeral, never persisted)
  const [testerKey, setTesterKey] = useState('');
  const [testerEndpoint, setTesterEndpoint] = useState<TestEndpointId>('catalog');
  const [testerRunning, setTesterRunning] = useState(false);
  const [testerResult, setTesterResult] = useState<{
    status: number;
    ok: boolean;
    rateLimitRemaining: string | null;
    body: string;
  } | null>(null);

  const loadAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: 'env' | 'claimed' | 'unclaimed';
        requiresSetup?: boolean;
        authenticated?: boolean;
      };
      setAuthStatus({
        loaded: true,
        mode: data.mode ?? 'unclaimed',
        requiresSetup: Boolean(data.requiresSetup),
      });
      if (adminToken && !data.authenticated) {
        setAdminToken('');
      }
    } catch {
      setAuthStatus({ loaded: true, mode: 'unclaimed', requiresSetup: true });
    }
  }, [adminToken]);

  const fetchKeysData = useCallback(async (token: string) => {
    if (!token) return;
    setLoadingList(true);
    setActionError('');
    try {
      const res = await fetch('/api/admin/api-keys', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken('');
        setAuthError('Sunucu oturumunuzun süresi doldu. Lütfen tekrar doğrulayın.');
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        keys?: ApiKeyItem[];
        availableScopes?: ScopeOption[];
        externalIntegrations?: ExternalIntegrationStatus[];
        auditLogs?: AuditLogItem[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setActionError(data.error || 'API anahtarları yüklenemedi.');
        return;
      }
      setKeys(Array.isArray(data.keys) ? data.keys : []);
      if (Array.isArray(data.availableScopes) && data.availableScopes.length > 0) {
        setAvailableScopes(data.availableScopes);
      }
      setExternalIntegrations(
        Array.isArray(data.externalIntegrations) ? data.externalIntegrations : [],
      );
      setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
    } catch {
      setActionError('Sunucuya bağlanılamadı. Lütfen bağlantıyı kontrol edin.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  useEffect(() => {
    if (adminToken) {
      void fetchKeysData(adminToken);
    }
  }, [adminToken, fetchKeysData]);

  const handleServerAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');

    const trimmed = authPassword.trim();
    if (authStatus.requiresSetup) {
      if (trimmed.length < 8) {
        setAuthError('Sunucu yönetici şifresi en az 8 karakter olmalıdır.');
        return;
      }
      if (trimmed !== authPasswordConfirm.trim()) {
        setAuthError('Girilen şifreler eşleşmiyor.');
        return;
      }
    } else if (!trimmed) {
      setAuthError('Lütfen sunucu yönetici şifresini girin.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.requiresSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        mode?: 'env' | 'claimed';
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Doğrulama başarısız oldu.');
        return;
      }
      setAdminToken(data.token);
      setAuthPassword('');
      setAuthPasswordConfirm('');
      setAuthStatus({
        loaded: true,
        mode: data.mode ?? 'claimed',
        requiresSetup: false,
      });
    } catch {
      setAuthError('Sunucu doğrulama isteği tamamlanamadı.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleServerLogout = async () => {
    const tokenToRevoke = adminToken;
    setAdminToken('');
    setRevealedSecret(null);
    setTesterKey('');
    setTesterResult(null);
    if (!tokenToRevoke) return;
    try {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenToRevoke}` },
      });
    } catch {
      // ignore network failure on logout
    }
  };

  const toggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((item) => item !== scopeId) : [...prev, scopeId],
    );
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2200);
    } catch {
      setActionError('Panoya kopyalama tarayıcı tarafından engellendi.');
    }
  };

  const handleCreateKey = async (event: FormEvent) => {
    event.preventDefault();
    setActionError('');
    setActionSuccess('');

    const cleanName = keyName.trim();
    if (cleanName.length < 2) {
      setActionError('Anahtar adı en az 2 karakter olmalıdır (örn. ERP Entegrasyonu).');
      return;
    }
    if (selectedScopes.length === 0) {
      setActionError('En az bir API erişim yetkisi seçmelisiniz.');
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/admin/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: cleanName,
          environment,
          scopes: selectedScopes,
          rateLimitPerMin,
          expiresInDays,
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        key?: ApiKeyItem;
        secretOnce?: string;
        error?: string;
      };
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (!res.ok || !data.ok || !data.key || !data.secretOnce) {
        setActionError(data.error || 'API anahtarı oluşturulamadı.');
        return;
      }

      setKeys((prev) => [data.key!, ...prev]);
      setRevealedSecret({
        keyName: data.key.name,
        environment: data.key.environment,
        secret: data.secretOnce,
        isRotated: false,
      });
      setTesterKey(data.secretOnce);
      setKeyName('');
      setNotes('');
      setActionSuccess(`"${data.key.name}" için yeni API anahtarı oluşturuldu.`);
    } catch {
      setActionError('API anahtarı oluşturulurken sunucu hatası oluştu.');
    } finally {
      setCreating(false);
    }
  };

  const executeKeyAction = async (id: string, type: 'revoke' | 'rotate' | 'delete') => {
    setMutatingKeyId(id);
    setActionError('');
    setActionSuccess('');
    try {
      const url =
        type === 'delete'
          ? `/api/admin/api-keys/${encodeURIComponent(id)}`
          : `/api/admin/api-keys/${encodeURIComponent(id)}/${type}`;
      const res = await fetch(url, {
        method: type === 'delete' ? 'DELETE' : 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        key?: ApiKeyItem;
        secretOnce?: string;
        deletedId?: string;
        error?: string;
      };
      if (res.status === 401) {
        setAdminToken('');
        return;
      }
      if (!res.ok || !data.ok) {
        setActionError(data.error || 'İşlem tamamlanamadı.');
        return;
      }

      if (type === 'delete') {
        setKeys((prev) => prev.filter((item) => item.id !== id));
        setActionSuccess('API anahtarı kalıcı olarak silindi.');
      } else if (data.key) {
        setKeys((prev) => prev.map((item) => (item.id === id ? data.key! : item)));
        if (type === 'rotate' && data.secretOnce) {
          setRevealedSecret({
            keyName: data.key.name,
            environment: data.key.environment,
            secret: data.secretOnce,
            isRotated: true,
          });
          setTesterKey(data.secretOnce);
          setActionSuccess(`"${data.key.name}" anahtarı yenilendi. Eski anahtar geçersiz kılındı.`);
        } else {
          setActionSuccess(`"${data.key.name}" anahtarı iptal edildi.`);
        }
      }
      setPendingAction(null);
    } catch {
      setActionError('Sunucu isteği sırasında hata oluştu.');
    } finally {
      setMutatingKeyId(null);
    }
  };

  const handleRunLiveTest = async (event: FormEvent) => {
    event.preventDefault();
    const keyVal = testerKey.trim();
    if (!keyVal) {
      setActionError('Canlı test için önce bir API anahtarı oluşturun veya yapıştırın.');
      return;
    }

    const endpointMeta = TEST_ENDPOINTS.find((e) => e.id === testerEndpoint) ?? TEST_ENDPOINTS[0];
    setTesterRunning(true);
    setTesterResult(null);
    try {
      const fetchOpts: RequestInit = {
        method: endpointMeta.method,
        headers: {
          'X-API-Key': keyVal,
          Accept: 'application/json',
          ...(endpointMeta.method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(endpointMeta.method === 'POST'
          ? {
              body: JSON.stringify({
                items: [
                  { sku: 'EIMZA-3Y-YENI', quantity: 2 },
                  { sku: 'EFATURA-2500', quantity: 1 },
                ],
              }),
            }
          : {}),
      };

      const res = await fetch(endpointMeta.path, fetchOpts);
      const rawText = await res.text();
      let formatted = rawText;
      try {
        formatted = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // keep raw text
      }

      setTesterResult({
        status: res.status,
        ok: res.ok,
        rateLimitRemaining: res.headers.get('X-RateLimit-Remaining'),
        body: formatted,
      });

      // Refresh key usage counters & audit logs
      void fetchKeysData(adminToken);
    } catch {
      setTesterResult({
        status: 0,
        ok: false,
        rateLimitRemaining: null,
        body: JSON.stringify({ ok: false, error: 'İstek gönderilemedi.' }, null, 2),
      });
    } finally {
      setTesterRunning(false);
    }
  };

  const activeKeyCount = useMemo(
    () => keys.filter((k) => k.status === 'active' && !k.isExpired).length,
    [keys],
  );
  const totalRequests = useMemo(() => keys.reduce((acc, k) => acc + k.usageCount, 0), [keys]);
  const readyIntegrationsCount = useMemo(
    () => externalIntegrations.filter((item) => item.configured).length,
    [externalIntegrations],
  );

  const appOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://www.tallsoft.com.tr';

  // Server-verified auth gate before viewing/creating API keys
  if (!adminToken) {
    return (
      <div className="max-w-xl mx-auto py-4">
        <div className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden shadow-[0_12px_32px_rgba(22,20,51,0.06)]">
          <div className="px-6 py-5 bg-[#161433] text-white flex items-center gap-3.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#564fcc] shrink-0">
              <Lock className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold leading-tight">
                API Anahtarı Kasası Doğrulaması
              </h1>
              <p className="text-xs text-[#c4c1ff] mt-0.5">
                API anahtarlarını oluşturmak ve yönetmek için sunucu yönetici oturumu gereklidir
              </p>
            </div>
          </div>

          <form onSubmit={handleServerAuthSubmit} className="p-6 space-y-4">
            {!authStatus.loaded ? (
              <p className="text-sm text-slate-600">Sunucu güvenlik durumu kontrol ediliyor...</p>
            ) : authStatus.requiresSetup ? (
              <>
                <div className="p-3.5 rounded-xl bg-[#f8f7ff] border border-[#d3d0ff] text-xs leading-relaxed text-[#161433]">
                  <p className="font-semibold mb-1">İlk Kurulum — Yönetici Şifresi Tanımla</p>
                  <p className="text-slate-600">
                    Henüz sunucu yönetici şifresi belirlenmemiş. Şimdi en az 8 karakterli bir şifre
                    belirleyerek API anahtarı kasasını kilitleyebilirsiniz. Üretim ortamında{' '}
                    <code className="font-mono text-[#4c45b3]">ADMIN_PASSCODE</code> ortam
                    değişkeni tanımlandığında otomatik olarak öncelik kazanır.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Sunucu Yönetici Şifresi (En az 8 karakter)
                  </label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Güçlü bir şifre girin"
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Şifre Tekrar
                  </label>
                  <input
                    type="password"
                    value={authPasswordConfirm}
                    onChange={(e) => setAuthPasswordConfirm(e.target.value)}
                    placeholder="Şifreyi tekrar girin"
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                  />
                </div>
              </>
            ) : (
              <>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {authStatus.mode === 'env'
                    ? 'Sunucuda ADMIN_PASSCODE ortam değişkeni aktif. Devam etmek için yönetici şifrenizi girin.'
                    : 'Tanımladığınız sunucu yönetici şifresi ile API anahtarı kasasının kilidini açın.'}
                </p>
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Sunucu Yönetici Şifresi
                  </label>
                  <input
                    type="password"
                    autoFocus
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Şifreniz"
                    autoComplete="current-password"
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                  />
                </div>
              </>
            )}

            {authError && (
              <div className="flex items-start gap-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!authStatus.loaded || authSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>
                {authSubmitting
                  ? 'Doğrulanıyor...'
                  : authStatus.requiresSetup
                    ? 'Şifreyi Kaydet ve Kasayı Aç'
                    : 'API Kasasını Aç'}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const curlSample = revealedSecret
    ? `curl -s "${appOrigin}/api/v1/catalog" \\\n  -H "X-API-Key: ${revealedSecret.secret}"`
    : '';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#161433] tracking-tight">
            API Anahtarları & Entegrasyon Yönetimi
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            ERP, mobil uygulama ve kurumsal sistemlerin TALLSOFT REST API (
            <code className="font-mono text-[#4c45b3]">/api/v1/*</code>) uç noktalarına güvenli
            erişimi için yetkili anahtarlar oluşturun.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchKeysData(adminToken)}
            disabled={loadingList}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#564fcc] ${loadingList ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Yenile</span>
          </button>
          <button
            type="button"
            onClick={() => void handleServerLogout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kasayı Kilitle</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Aktif API Anahtarı</p>
          <p className="font-display text-2xl font-bold text-[#161433] mt-1 tabular-nums">
            {activeKeyCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Toplam {keys.length} kayıt</p>
        </div>
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Toplam API Çağrısı</p>
          <p className="font-display text-2xl font-bold text-[#161433] mt-1 tabular-nums">
            {totalRequests.toLocaleString('tr-TR')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Doğrulanmış /api/v1 istekleri</p>
        </div>
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Harici Servis Hazırlığı</p>
          <p className="font-display text-2xl font-bold text-[#161433] mt-1 tabular-nums">
            {readyIntegrationsCount} / {externalIntegrations.length || 6}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Sunucu ortam değişkenleri</p>
        </div>
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Saklama Güvenliği</p>
          <p className="font-display text-lg font-bold text-emerald-700 mt-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>SHA-256 Özet</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Düz metin anahtar saklanmaz</p>
        </div>
      </div>

      {/* Global Alerts */}
      {actionError && (
        <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Hata mesajını kapat"
            className="text-rose-600 hover:text-rose-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {actionSuccess && (
        <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{actionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccess('')}
            aria-label="Bildirimi kapat"
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* One-Time Revealed Secret Card */}
      {revealedSecret && (
        <section className="bg-[#161433] text-white border border-[#564fcc] rounded-2xl p-5 space-y-4 shadow-[0_14px_34px_rgba(22,20,51,0.16)]">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#564fcc] shrink-0">
                <KeyRound className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">
                  {revealedSecret.isRotated
                    ? `Yenilenen API Anahtarı: ${revealedSecret.keyName}`
                    : `Yeni API Anahtarı Hazır: ${revealedSecret.keyName}`}
                </h2>
                <p className="text-xs text-[#c4c1ff] mt-0.5">
                  Bu anahtar yalnızca bir kez gösterilir. Şimdi güvenli bir yere kopyalayın; bu
                  kutuyu kapattıktan sonra tekrar görüntülenemez.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRevealedSecret(null)}
              className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kapat</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#0b0a19] border border-[#2b2866] rounded-xl p-3">
            <code className="flex-1 font-mono text-xs sm:text-sm text-emerald-300 break-all select-all">
              {revealedSecret.secret}
            </code>
            <button
              type="button"
              onClick={() => void handleCopy(revealedSecret.secret, 'revealed-secret')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold shrink-0 transition-colors"
            >
              {copiedId === 'revealed-secret' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Anahtarı Kopyala</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-[#0b0a19]/70 border border-[#2b2866] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#c4c1ff] uppercase tracking-wider">
                Örnek cURL İsteği
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(curlSample, 'curl-sample')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#c4c1ff] hover:text-white"
              >
                {copiedId === 'curl-sample' ? (
                  <>
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>cURL Kopyala</span>
                  </>
                )}
              </button>
            </div>
            <pre className="font-mono text-[11px] sm:text-xs text-slate-200 overflow-x-auto whitespace-pre-wrap break-all">
              {curlSample}
            </pre>
          </div>
        </section>
      )}

      {/* Main 2-Column Workspace: Create Form + Live Tester */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Create New Key Form */}
        <section className="xl:col-span-7 bg-white border border-[#e2e0ff] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#e2e0ff]">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#f0efff] text-[#564fcc]">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#161433]">
                Yeni API Anahtarı Oluştur
              </h2>
              <p className="text-xs text-slate-500">
                256-bit kriptografik rastgele anahtar üretir ve yetki kapsamını sınırlar
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateKey} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Anahtar Adı *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                  placeholder="Örn: ERP Entegrasyonu, Mobil Uygulama"
                  className="w-full px-3.5 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">Ortam</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEnvironment('live')}
                    className={`px-3 py-2 min-h-[40px] rounded-lg border text-xs font-semibold transition-colors ${
                      environment === 'live'
                        ? 'bg-[#161433] text-white border-[#161433]'
                        : 'bg-white text-slate-600 border-[#d3d0ff] hover:bg-[#f8f7ff]'
                    }`}
                  >
                    Canlı (ts_live_)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnvironment('test')}
                    className={`px-3 py-2 min-h-[40px] rounded-lg border text-xs font-semibold transition-colors ${
                      environment === 'test'
                        ? 'bg-[#564fcc] text-white border-[#564fcc]'
                        : 'bg-white text-slate-600 border-[#d3d0ff] hover:bg-[#f8f7ff]'
                    }`}
                  >
                    Test (ts_test_)
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Geçerlilik Süresi
                </label>
                <select
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(Number(e.target.value))}
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                >
                  <option value={30}>30 Gün</option>
                  <option value={90}>90 Gün</option>
                  <option value={180}>180 Gün</option>
                  <option value={365}>1 Yıl (Önerilen)</option>
                  <option value={0}>Süresiz</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  İstek Limiti (Dakika Başına)
                </label>
                <select
                  value={rateLimitPerMin}
                  onChange={(e) => setRateLimitPerMin(Number(e.target.value))}
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                >
                  <option value={30}>30 istek / dk (Düşük)</option>
                  <option value={60}>60 istek / dk (Standart)</option>
                  <option value={120}>120 istek / dk (Kurumsal)</option>
                  <option value={300}>300 istek / dk (Yüksek)</option>
                  <option value={600}>600 istek / dk (Maksimum)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-2">
                Erişim Yetkileri (Scope) *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableScopes.map((scope) => {
                  const checked = selectedScopes.includes(scope.id);
                  return (
                    <label
                      key={scope.id}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#f8f7ff] border-[#564fcc]'
                          : 'bg-white border-[#e2e0ff] hover:border-[#c4c1ff]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleScope(scope.id)}
                        className="mt-0.5 rounded border-[#c4c1ff] text-[#564fcc] focus:ring-[#564fcc]"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#161433]">
                          {scope.label}{' '}
                          <code className="font-mono text-[10px] text-[#564fcc] font-normal">
                            ({scope.id})
                          </code>
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {scope.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Açıklama / Kullanım Notu (İsteğe Bağlı)
              </label>
              <input
                type="text"
                maxLength={200}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Örn: Muhasebe yazılımı otomatik fiyat sorgulama servisi"
                className="w-full px-3.5 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
              />
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{creating ? 'Oluşturuluyor...' : 'API Anahtarı Oluştur'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Live API Tester */}
        <section className="xl:col-span-5 bg-white border border-[#e2e0ff] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#e2e0ff]">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#161433] text-white">
              <Terminal className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#161433]">
                Canlı REST API Test Aracı
              </h2>
              <p className="text-xs text-slate-500">
                Ürettiğiniz anahtarla gerçek <code className="font-mono">/api/v1</code> uç
                noktalarını anında doğrulayın
              </p>
            </div>
          </div>

          <form onSubmit={handleRunLiveTest} className="mt-4 space-y-3.5 flex-1 flex flex-col">
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Test Edilecek Uç Nokta
              </label>
              <select
                value={testerEndpoint}
                onChange={(e) => setTesterEndpoint(e.target.value as TestEndpointId)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white focus:outline-none focus:border-[#564fcc] text-xs sm:text-sm text-[#161433]"
              >
                {TEST_ENDPOINTS.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.method} {ep.path} — {ep.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                X-API-Key Başlığı
              </label>
              <input
                type="password"
                value={testerKey}
                onChange={(e) => setTesterKey(e.target.value)}
                placeholder="ts_live_... veya ts_test_... anahtarınızı yapıştırın"
                autoComplete="off"
                className="w-full px-3.5 py-2.5 min-h-[40px] rounded-lg border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] font-mono text-xs text-[#161433]"
              />
            </div>

            <button
              type="submit"
              disabled={testerRunning}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#161433] hover:bg-[#0b0a19] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{testerRunning ? 'İstek Gönderiliyor...' : 'Canlı İstek Gönder'}</span>
            </button>

            <div className="flex-1 min-h-[190px] bg-[#0b0a19] text-slate-200 rounded-xl p-3.5 border border-[#2b2866] flex flex-col">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#2b2866] text-[11px]">
                <span className="font-mono text-[#c4c1ff]">JSON Yanıtı</span>
                {testerResult && (
                  <span
                    className={`font-mono font-semibold ${
                      testerResult.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    HTTP {testerResult.status}
                    {testerResult.rateLimitRemaining !== null
                      ? ` · Kalan Limit: ${testerResult.rateLimitRemaining}`
                      : ''}
                  </span>
                )}
              </div>
              <pre className="font-mono text-[11px] leading-relaxed overflow-auto max-h-[260px] flex-1 whitespace-pre-wrap break-words text-slate-200">
                {testerResult
                  ? testerResult.body
                  : '// Bir API anahtarı oluşturun ve "Canlı İstek Gönder" ile yanıtı anında görün.'}
              </pre>
            </div>
          </form>
        </section>
      </div>

      {/* Existing API Keys Table */}
      <section className="bg-white border border-[#e2e0ff] rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#e2e0ff] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#161433]">
              Tanımlı Uygulama API Anahtarları
            </h2>
            <p className="text-xs text-slate-500">
              Güvenlik gereği yalnızca anahtar ön eki ve son 4 karakteri gösterilir
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {keys.length} kayıt
          </span>
        </div>

        {keys.length === 0 ? (
          <div className="p-8 text-center">
            <KeyRound className="w-8 h-8 text-[#c4c1ff] mx-auto mb-2.5" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#161433]">
              Henüz oluşturulmuş API anahtarı bulunmuyor
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Yukarıdaki formdan ERP, muhasebe veya mobil entegrasyonlarınız için ilk API
              anahtarınızı saniyeler içinde üretebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#e2e0ff]">
            {keys.map((item) => {
              const isConfirming = pendingAction?.id === item.id;
              const isBusy = mutatingKeyId === item.id;
              return (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:bg-[#fcfbff] transition-colors"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#161433]">{item.name}</span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                          item.environment === 'live'
                            ? 'bg-[#161433] text-white border-[#161433]'
                            : 'bg-[#f0efff] text-[#4c45b3] border-[#c4c1ff]'
                        }`}
                      >
                        {item.environment === 'live' ? 'CANLI' : 'TEST'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          item.status === 'revoked'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : item.isExpired
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {item.status === 'revoked'
                          ? 'İptal Edildi'
                          : item.isExpired
                            ? 'Süresi Doldu'
                            : 'Aktif'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <code className="font-mono text-[#161433] bg-[#f8f7ff] border border-[#e2e0ff] px-2 py-0.5 rounded">
                        {item.maskedKey}
                      </code>
                      <span className="tabular-nums">{item.rateLimitPerMin} istek/dk</span>
                      <span className="tabular-nums">
                        Kullanım: <strong>{item.usageCount}</strong>
                      </span>
                      <span>
                        Son kullanım:{' '}
                        {item.lastUsedAtIso ? formatDateTimeTR(item.lastUsedAtIso) : 'Henüz yok'}
                      </span>
                      <span>
                        Bitiş: {item.expiresAtIso ? formatDateTimeTR(item.expiresAtIso) : 'Süresiz'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {item.scopes.map((sc) => (
                        <span
                          key={sc}
                          className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {sc}
                        </span>
                      ))}
                      {item.notes && (
                        <span className="text-[11px] text-slate-500 ml-1">— {item.notes}</span>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isConfirming ? (
                      <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                        <span className="text-[11px] font-semibold text-amber-900">
                          {pendingAction.type === 'rotate'
                            ? 'Anahtar yenilensin mi?'
                            : pendingAction.type === 'revoke'
                              ? 'İptal edilsin mi?'
                              : 'Kalıcı silinsin mi?'}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void executeKeyAction(item.id, pendingAction.type)}
                          className="px-2.5 py-1 rounded bg-[#161433] text-white text-[11px] font-semibold hover:bg-[#0b0a19]"
                        >
                          {isBusy ? '...' : 'Onayla'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingAction(null)}
                          className="px-2 py-1 rounded border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          Vazgeç
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setPendingAction({ id: item.id, type: 'rotate' })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
                          <span>Yenile</span>
                        </button>
                        {item.status === 'active' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setPendingAction({ id: item.id, type: 'revoke' })}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition-colors"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>İptal Et</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setPendingAction({ id: item.id, type: 'delete' })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sil</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom 2-Column Row: External Services Readiness + Recent Audit Logs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Read-only External Secrets Status (never accepts third-party secrets in browser UI) */}
        <section className="xl:col-span-6 bg-white border border-[#e2e0ff] rounded-2xl p-5 sm:p-6">
          <div className="pb-3.5 border-b border-[#e2e0ff]">
            <h2 className="font-display text-base font-bold text-[#161433]">
              Harici Servis Anahtarları (Sunucu Ortamı)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paycell, VatanSMS, Kolay Gelsin ve Google anahtarları güvenlik gereği yalnızca sunucu
              ortam değişkenlerinden (<code className="font-mono">.env</code> / Secrets) okunur.
            </p>
          </div>

          <div className="mt-4 space-y-2.5">
            {externalIntegrations.map((svc) => (
              <div
                key={svc.id}
                className="flex items-start justify-between gap-3 p-3 rounded-xl border border-[#e2e0ff] bg-[#fcfbff]"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#161433]">{svc.name}</p>
                  {svc.configured ? (
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Sunucu ortamında tanımlı ve kullanıma hazır
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500 mt-0.5 break-all">
                      Eksik değişkenler:{' '}
                      <code className="font-mono text-[#4c45b3]">{svc.missingKeys.join(', ')}</code>
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded border ${
                    svc.configured
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {svc.configured ? 'Hazır' : 'Eksik'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent /api/v1 Audit Trail */}
        <section className="xl:col-span-6 bg-white border border-[#e2e0ff] rounded-2xl p-5 sm:p-6">
          <div className="pb-3.5 border-b border-[#e2e0ff] flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#161433]">
                Son API Erişim Kayıtları
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <code className="font-mono">/api/v1/*</code> uç noktalarına yapılan son istekler
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {auditLogs.length} kayıt
            </span>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Henüz API çağrı kaydı oluşmadı. Test aracından bir istek gönderdiğinizde burada
              görünür.
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#e2e0ff] max-h-[340px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          log.statusCode >= 200 && log.statusCode < 300
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {log.statusCode}
                      </span>
                      <span className="font-mono font-semibold text-[#161433]">
                        {log.method} {log.endpoint}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {log.keyName} ({log.keyPrefix}...) · IP: {log.maskedIp}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {formatDateTimeTR(log.timestampIso)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
