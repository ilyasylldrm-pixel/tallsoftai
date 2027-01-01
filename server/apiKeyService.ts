import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { getPaycellConfig } from './paycellService.ts';
import { getVatanSmsConfig } from './vatansmsService.ts';
import { getKolayGelsinConfig } from './kolaygelsinService.ts';

export type ApiKeyEnvironment = 'live' | 'test';
export type ApiKeyStatus = 'active' | 'revoked';

export type ApiKeyScope =
  | 'catalog:read'
  | 'services:read'
  | 'orders:read'
  | 'orders:write'
  | 'integrations:status';

export const ALLOWED_API_SCOPES: readonly {
  id: ApiKeyScope;
  label: string;
  description: string;
}[] = [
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
    description: 'Sipariş ve fiyat teklifi kayıtlarını okuma (/api/v1/orders/quote)',
  },
  {
    id: 'orders:write',
    label: 'Teklif / Sipariş Oluşturma',
    description: 'ERP ve dış sistemlerden KDV dahil teklif hesaplama (/api/v1/orders/quote)',
  },
  {
    id: 'integrations:status',
    label: 'Entegrasyon Durumu',
    description: 'Paycell, VatanSMS ve Kolay Gelsin sağlık/hazırlık kontrolü (/api/v1/integrations/status)',
  },
] as const;

const ALLOWED_SCOPE_SET = new Set<string>(ALLOWED_API_SCOPES.map((s) => s.id));

interface StoredAdminCredential {
  saltHex: string;
  hashHex: string;
  claimedAtIso: string;
}

interface StoredApiKeyRecord {
  id: string;
  name: string;
  environment: ApiKeyEnvironment;
  keyPrefix: string;
  keyLast4: string;
  keyHash: string;
  scopes: ApiKeyScope[];
  rateLimitPerMin: number;
  status: ApiKeyStatus;
  createdAtIso: string;
  updatedAtIso: string;
  rotatedAtIso?: string;
  revokedAtIso?: string;
  expiresAtIso: string | null;
  lastUsedAtIso: string | null;
  usageCount: number;
  notes: string;
}

export interface PublicApiKeyRecord {
  id: string;
  name: string;
  environment: ApiKeyEnvironment;
  keyPrefix: string;
  keyLast4: string;
  maskedKey: string;
  scopes: ApiKeyScope[];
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

interface ApiAuditEntry {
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

interface PersistedStore {
  version: 1;
  adminCredential: StoredAdminCredential | null;
  keys: StoredApiKeyRecord[];
}

interface ApiKeyAuthedRequest extends Request {
  apiKeyRecord?: StoredApiKeyRecord;
}

interface AdminAuthedRequest extends Request {
  adminSessionId?: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.resolve(PROJECT_ROOT, '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'api-keys-store.json');

const MAX_KEYS_TOTAL = 50;
const MAX_AUDIT_LOGS = 150;
const ADMIN_SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const AUTH_RATE_WINDOW_MS = 60_000;
const AUTH_RATE_MAX = 12;

// Ephemeral fallback signing secret if SESSION_SECRET env var is unset (never hardcoded, never written to disk)
const SESSION_SIGNING_KEY = (() => {
  const envSecret = (process.env.SESSION_SECRET ?? '').trim();
  if (envSecret.length >= 24) {
    return crypto.createHash('sha256').update(envSecret, 'utf8').digest();
  }
  return crypto.randomBytes(32);
})();

const revokedAdminSessions = new Map<string, number>();
const authRateBuckets = new Map<string, number[]>();
const apiKeyRateBuckets = new Map<string, number[]>();
const apiAuditLogs: ApiAuditEntry[] = [];

// Catalog reference exposed by /api/v1/catalog & /api/v1/orders/quote
const PUBLIC_CATALOG_ITEMS = [
  {
    sku: 'EIMZA-1Y-YENI',
    category: 'eimza',
    name: 'e-İmza 1 Yıllık Standart Paket (Arkİmza + USB Token)',
    durationYears: 1,
    unitPriceTryExclVat: 1290,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Aynı gün kargo veya Konya Selçuklu ofis teslim',
  },
  {
    sku: 'EIMZA-2Y-YENI',
    category: 'eimza',
    name: 'e-İmza 2 Yıllık Avantaj Paketi (Arkİmza + USB Token)',
    durationYears: 2,
    unitPriceTryExclVat: 1890,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Aynı gün kargo veya Konya Selçuklu ofis teslim',
  },
  {
    sku: 'EIMZA-3Y-YENI',
    category: 'eimza',
    name: 'e-İmza 3 Yıllık Kurumsal Paket (Arkİmza + USB Token)',
    durationYears: 3,
    unitPriceTryExclVat: 2490,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Aynı gün kargo veya Konya Selçuklu ofis teslim',
  },
  {
    sku: 'EFATURA-500',
    category: 'efatura',
    name: 'e-Fatura / e-Arşiv Başlangıç 500 Kontör (2 Yıl Geçerli)',
    credits: 500,
    unitPriceTryExclVat: 850,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Anında dijital aktivasyon',
  },
  {
    sku: 'EFATURA-2500',
    category: 'efatura',
    name: 'e-Fatura / e-Arşiv / e-İrsaliye 2.500 Kontör (2 Yıl Geçerli)',
    credits: 2500,
    unitPriceTryExclVat: 2750,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Anında dijital aktivasyon',
  },
  {
    sku: 'KEP-KURUMSAL',
    category: 'kurumsal',
    name: 'KEP (Kayıtlı Elektronik Posta) Kurumsal Hesap Başvurusu',
    durationYears: 1,
    unitPriceTryExclVat: 1450,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Aynı gün başvuru ve kurulum desteği',
  },
  {
    sku: 'MALIMUHUR-DESTEK',
    category: 'kurumsal',
    name: 'Mali Mühür Başvuru Danışmanlığı ve Kurulum Paketi',
    durationYears: 3,
    unitPriceTryExclVat: 950,
    vatRate: 0.2,
    currency: 'TRY',
    delivery: 'Uzaktan canlı kurulum desteği',
  },
] as const;

const PUBLIC_SERVICES_LIST = [
  {
    id: 'e-imza',
    title: 'Nitelikli Elektronik İmza (e-İmza)',
    authority: '5070 Sayılı Kanun · BTK Onaylı Arkİmza Yetkili Satıcısı',
    sla: '15 Dk Aktivasyon · 81 İl Aynı Gün Kargo',
    supportPhone: '+90 538 929 12 37',
  },
  {
    id: 'e-fatura',
    title: 'e-Fatura, e-Arşiv, e-İrsaliye, e-SMM & e-Müstahsil',
    authority: 'GİB Uyumlu Bulut e-Dönüşüm Altyapısı',
    sla: '10 Yıl Yasal Dijital Arşivleme · 2 Yıl Kontör Geçerliliği',
    supportPhone: '+90 538 929 12 37',
  },
  {
    id: 'mali-muhur',
    title: 'Mali Mühür Kurulum ve Yenileme Desteği',
    authority: 'TÜBİTAK Kamu SM Uyumlu Kurumsal Destek',
    sla: 'Uzaktan Sürücü ve Portal Aktivasyon Desteği',
    supportPhone: '+90 538 929 12 37',
  },
  {
    id: 'kep',
    title: 'Kayıtlı Elektronik Posta (KEP)',
    authority: 'BTK Yetkili Altyapı · Resmi Tebligat ve Yazışma',
    sla: 'Yasal Delil Niteliğinde Gönderim & Teslimat',
    supportPhone: '+90 538 929 12 37',
  },
] as const;

function assertConfinedStorePath(): string {
  const resolvedDir = path.resolve(DATA_DIR);
  const resolvedFile = path.resolve(STORE_FILE);
  if (!resolvedDir.startsWith(PROJECT_ROOT + path.sep)) {
    throw new Error('Invalid store directory boundary.');
  }
  if (!resolvedFile.startsWith(resolvedDir + path.sep)) {
    throw new Error('Invalid store file boundary.');
  }
  return resolvedFile;
}

function loadStore(): PersistedStore {
  const filePath = assertConfinedStorePath();
  try {
    if (!fs.existsSync(filePath)) {
      return { version: 1, adminCredential: null, keys: [] };
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const keys = Array.isArray(parsed.keys)
      ? parsed.keys.filter(
          (k): k is StoredApiKeyRecord =>
            Boolean(k && typeof k.id === 'string' && typeof k.keyHash === 'string'),
        )
      : [];
    const adminCredential =
      parsed.adminCredential &&
      typeof parsed.adminCredential.saltHex === 'string' &&
      typeof parsed.adminCredential.hashHex === 'string'
        ? parsed.adminCredential
        : null;
    return {
      version: 1,
      adminCredential,
      keys,
    };
  } catch {
    return { version: 1, adminCredential: null, keys: [] };
  }
}

let storeCache: PersistedStore = loadStore();

function saveStore(next: PersistedStore): void {
  storeCache = next;
  const filePath = assertConfinedStorePath();
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Keep operating from in-memory store if filesystem is read-only
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function maskIp(ip: string): string {
  if (!ip || ip === 'unknown') return 'bilinmiyor';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.x.x`;
  }
  if (ip.includes(':')) {
    const parts = ip.split(':').filter(Boolean);
    return `${parts.slice(0, 2).join(':')}:****`;
  }
  return 'gizli';
}

function checkAuthRateLimit(req: Request, res: Response): boolean {
  const ip = getClientIp(req);
  const now = Date.now();
  const bucket = (authRateBuckets.get(ip) ?? []).filter((ts) => now - ts < AUTH_RATE_WINDOW_MS);
  if (bucket.length >= AUTH_RATE_MAX) {
    res.status(429).json({
      ok: false,
      error: 'Çok fazla deneme yapıldı. Lütfen 1 dakika sonra tekrar deneyin.',
    });
    return false;
  }
  bucket.push(now);
  authRateBuckets.set(ip, bucket);
  return true;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  try {
    const aBuf = Buffer.from(aHex, 'hex');
    const bBuf = Buffer.from(bHex, 'hex');
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  } catch {
    return false;
  }
}

function hashPasswordScrypt(password: string, saltHex?: string): { saltHex: string; hashHex: string } {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return {
    saltHex: salt.toString('hex'),
    hashHex: derived.toString('hex'),
  };
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function getAdminAuthMode(): {
  mode: 'env' | 'claimed' | 'unclaimed';
  requiresSetup: boolean;
} {
  if (getEnvAdminPasscode().length > 0) {
    return { mode: 'env', requiresSetup: false };
  }
  if (storeCache.adminCredential) {
    return { mode: 'claimed', requiresSetup: false };
  }
  return { mode: 'unclaimed', requiresSetup: true };
}

function verifyAdminPasswordServer(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;

  const envPass = getEnvAdminPasscode();
  if (envPass.length > 0) {
    return timingSafeHexEqual(sha256Hex(trimmed), sha256Hex(envPass));
  }

  if (!storeCache.adminCredential) return false;
  const { saltHex, hashHex } = storeCache.adminCredential;
  const computed = hashPasswordScrypt(trimmed, saltHex);
  return timingSafeHexEqual(computed.hashHex, hashHex);
}

function signAdminSessionToken(): { token: string; expiresAtIso: string } {
  const now = Date.now();
  const exp = now + ADMIN_SESSION_TTL_MS;
  const payload = {
    jti: crypto.randomBytes(16).toString('hex'),
    role: 'admin',
    iat: now,
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded, 'utf8')
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAtIso: new Date(exp).toISOString(),
  };
}

function verifyAdminSessionToken(token: string): { valid: boolean; jti?: string } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [encoded, sig] = parts;
  if (!encoded || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      jti?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || typeof parsed.jti !== 'string' || typeof parsed.exp !== 'number') {
      return { valid: false };
    }
    const now = Date.now();
    if (now >= parsed.exp) return { valid: false };
    if (revokedAdminSessions.has(parsed.jti)) return { valid: false };
    return { valid: true, jti: parsed.jti };
  } catch {
    return { valid: false };
  }
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string') return '';
  const match = authHeader.match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1].trim() : '';
}

function requireAdminSession(req: AdminAuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      ok: false,
      error: 'API anahtarlarını yönetmek için yönetici oturumu doğrulanmalıdır.',
    });
    return;
  }
  const verified = verifyAdminSessionToken(token);
  if (!verified.valid) {
    res.status(401).json({
      ok: false,
      error: 'Yönetici oturumu geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.',
    });
    return;
  }
  req.adminSessionId = verified.jti;
  next();
}

function generateRawApiKey(environment: ApiKeyEnvironment): {
  rawKey: string;
  keyPrefix: string;
  keyLast4: string;
  keyHash: string;
} {
  const randomSecret = crypto.randomBytes(32).toString('base64url');
  const rawKey = `ts_${environment}_${randomSecret}`;
  return {
    rawKey,
    keyPrefix: rawKey.slice(0, 16),
    keyLast4: rawKey.slice(-4),
    keyHash: sha256Hex(rawKey),
  };
}

function isRecordExpired(record: StoredApiKeyRecord): boolean {
  if (!record.expiresAtIso) return false;
  const ts = Date.parse(record.expiresAtIso);
  return !Number.isNaN(ts) && Date.now() >= ts;
}

function toPublicApiKey(record: StoredApiKeyRecord): PublicApiKeyRecord {
  return {
    id: record.id,
    name: record.name,
    environment: record.environment,
    keyPrefix: record.keyPrefix,
    keyLast4: record.keyLast4,
    maskedKey: `${record.keyPrefix}••••••••••••••••${record.keyLast4}`,
    scopes: [...record.scopes],
    rateLimitPerMin: record.rateLimitPerMin,
    status: record.status,
    isExpired: isRecordExpired(record),
    createdAtIso: record.createdAtIso,
    updatedAtIso: record.updatedAtIso,
    rotatedAtIso: record.rotatedAtIso,
    revokedAtIso: record.revokedAtIso,
    expiresAtIso: record.expiresAtIso,
    lastUsedAtIso: record.lastUsedAtIso,
    usageCount: record.usageCount,
    notes: record.notes,
  };
}

function sanitizeScopes(raw: unknown): ApiKeyScope[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<ApiKeyScope>();
  for (const item of raw) {
    if (typeof item === 'string' && ALLOWED_SCOPE_SET.has(item)) {
      unique.add(item as ApiKeyScope);
    }
  }
  return Array.from(unique);
}

function pushAuditLog(entry: ApiAuditEntry): void {
  apiAuditLogs.unshift(entry);
  if (apiAuditLogs.length > MAX_AUDIT_LOGS) {
    apiAuditLogs.length = MAX_AUDIT_LOGS;
  }
}

function getExternalEnvChecklist() {
  const paycell = getPaycellConfig();
  const vatansms = getVatanSmsConfig();
  const kolaygelsin = getKolayGelsinConfig();
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY.trim() &&
      process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY',
  );
  const mapsConfigured = Boolean(
    process.env.VITE_GOOGLE_MAPS_API_KEY &&
      process.env.VITE_GOOGLE_MAPS_API_KEY.trim() &&
      process.env.VITE_GOOGLE_MAPS_API_KEY.trim() !== 'MY_GOOGLE_MAPS_API_KEY',
  );
  const adminEnvConfigured = getEnvAdminPasscode().length > 0;

  return [
    {
      id: 'paycell',
      name: 'Paycell 3D Secure Ödeme',
      configured: paycell.configured,
      environment: paycell.env,
      missingKeys: paycell.missingKeys,
    },
    {
      id: 'vatansms',
      name: 'VatanSMS Mesaj Altyapısı',
      configured: vatansms.configured,
      environment: 'prod',
      missingKeys: vatansms.missingKeys,
    },
    {
      id: 'kolaygelsin',
      name: 'Kolay Gelsin Kargo API',
      configured: kolaygelsin.configured,
      environment: kolaygelsin.env,
      missingKeys: kolaygelsin.missingKeys,
    },
    {
      id: 'google-maps',
      name: 'Google Haritalar Konum',
      configured: mapsConfigured,
      environment: 'browser-scoped',
      missingKeys: mapsConfigured ? [] : ['VITE_GOOGLE_MAPS_API_KEY'],
    },
    {
      id: 'gemini',
      name: 'Gemini API',
      configured: geminiConfigured,
      environment: 'server',
      missingKeys: geminiConfigured ? [] : ['GEMINI_API_KEY'],
    },
    {
      id: 'admin-passcode',
      name: 'Operasyon Yönetici Şifresi (Env)',
      configured: adminEnvConfigured,
      environment: 'server',
      missingKeys: adminEnvConfigured ? [] : ['ADMIN_PASSCODE'],
    },
  ];
}

function extractIncomingApiKey(req: Request): string {
  const headerKey = req.headers['x-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  const bearer = extractBearerToken(req);
  if (bearer.startsWith('ts_live_') || bearer.startsWith('ts_test_')) {
    return bearer;
  }
  return '';
}

function requireValidApiKey(requiredScope?: ApiKeyScope) {
  return (req: ApiKeyAuthedRequest, res: Response, next: NextFunction): void => {
    res.setHeader('Cache-Control', 'no-store');
    const rawKey = extractIncomingApiKey(req);
    if (!rawKey || (!rawKey.startsWith('ts_live_') && !rawKey.startsWith('ts_test_'))) {
      res.status(401).json({
        ok: false,
        error: 'Geçerli bir API anahtarı gerekli. X-API-Key veya Authorization: Bearer başlığı ile gönderin.',
      });
      return;
    }

    const incomingHash = sha256Hex(rawKey);
    let matched: StoredApiKeyRecord | null = null;
    for (const candidate of storeCache.keys) {
      if (timingSafeHexEqual(candidate.keyHash, incomingHash)) {
        matched = candidate;
        break;
      }
    }

    if (!matched) {
      res.status(401).json({ ok: false, error: 'API anahtarı tanınmadı veya geçersiz.' });
      return;
    }

    const recordAudit = (statusCode: number) => {
      pushAuditLog({
        id: `aud_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        timestampIso: new Date().toISOString(),
        keyId: matched!.id,
        keyName: matched!.name,
        keyPrefix: matched!.keyPrefix,
        method: req.method,
        endpoint: `/api/v1${req.path}`,
        statusCode,
        maskedIp: maskIp(getClientIp(req)),
      });
    };

    if (matched.status !== 'active') {
      recordAudit(403);
      res.status(403).json({ ok: false, error: 'Bu API anahtarı iptal edilmiştir.' });
      return;
    }

    if (isRecordExpired(matched)) {
      recordAudit(403);
      res.status(403).json({ ok: false, error: 'Bu API anahtarının kullanım süresi dolmuştur.' });
      return;
    }

    // Sliding window rate limit per API key
    const now = Date.now();
    const windowMs = 60_000;
    const bucket = (apiKeyRateBuckets.get(matched.id) ?? []).filter((ts) => now - ts < windowMs);
    const remaining = Math.max(0, matched.rateLimitPerMin - bucket.length - 1);
    res.setHeader('X-RateLimit-Limit', String(matched.rateLimitPerMin));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil((now + windowMs) / 1000)));

    if (bucket.length >= matched.rateLimitPerMin) {
      recordAudit(429);
      res.status(429).json({
        ok: false,
        error: `API anahtarı dakikada ${matched.rateLimitPerMin} istek limitine ulaştı.`,
      });
      return;
    }
    bucket.push(now);
    apiKeyRateBuckets.set(matched.id, bucket);

    if (requiredScope && !matched.scopes.includes(requiredScope)) {
      recordAudit(403);
      res.status(403).json({
        ok: false,
        error: `Bu uç nokta için "${requiredScope}" yetkisi gereklidir.`,
      });
      return;
    }

    matched.usageCount += 1;
    matched.lastUsedAtIso = new Date().toISOString();
    saveStore(storeCache);

    res.on('finish', () => {
      recordAudit(res.statusCode);
    });

    req.apiKeyRecord = matched;
    next();
  };
}

export function createAdminAuthRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '32kb' }));

  router.get('/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const authMode = getAdminAuthMode();
    const token = extractBearerToken(req);
    const session = token ? verifyAdminSessionToken(token) : { valid: false };
    res.json({
      ok: true,
      mode: authMode.mode,
      requiresSetup: authMode.requiresSetup,
      authenticated: session.valid,
    });
  });

  // One-time atomic first-run password claim (locked permanently once claimed or when ADMIN_PASSCODE env is set)
  router.post('/setup', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkAuthRateLimit(req, res)) return;

    const authMode = getAdminAuthMode();
    if (!authMode.requiresSetup) {
      res.status(409).json({
        ok: false,
        error: 'Yönetici şifresi zaten tanımlı. Lütfen giriş yapın.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Sunucu yönetici şifresi en az 8, en fazla 128 karakter olmalıdır.',
      });
      return;
    }

    const hashed = hashPasswordScrypt(password);
    saveStore({
      ...storeCache,
      adminCredential: {
        saltHex: hashed.saltHex,
        hashHex: hashed.hashHex,
        claimedAtIso: new Date().toISOString(),
      },
    });

    const session = signAdminSessionToken();
    res.status(201).json({
      ok: true,
      token: session.token,
      expiresAtIso: session.expiresAtIso,
      mode: 'claimed',
    });
  });

  router.post('/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkAuthRateLimit(req, res)) return;

    const authMode = getAdminAuthMode();
    if (authMode.requiresSetup) {
      res.status(409).json({
        ok: false,
        requiresSetup: true,
        error: 'Henüz sunucu yönetici şifresi oluşturulmamış. Önce şifre belirleyin.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!verifyAdminPasswordServer(password)) {
      res.status(401).json({
        ok: false,
        error: 'Yönetici şifresi doğrulanamadı.',
      });
      return;
    }

    const session = signAdminSessionToken();
    res.json({
      ok: true,
      token: session.token,
      expiresAtIso: session.expiresAtIso,
      mode: authMode.mode,
    });
  });

  router.post('/logout', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req);
    const verified = token ? verifyAdminSessionToken(token) : { valid: false };
    if (verified.valid && verified.jti) {
      revokedAdminSessions.set(verified.jti, Date.now() + ADMIN_SESSION_TTL_MS);
    }
    res.json({ ok: true });
  });

  return router;
}

export function createAdminApiKeysRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));
  router.use(requireAdminSession);

  // List keys (masked metadata only) + scopes catalog + external integrations env readiness
  router.get('/', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      keys: storeCache.keys.map(toPublicApiKey),
      availableScopes: ALLOWED_API_SCOPES,
      externalIntegrations: getExternalEnvChecklist(),
      auditLogs: apiAuditLogs.slice(0, 40),
    });
  });

  // Create a new API key (returns plaintext key ONCE ONLY)
  router.post('/', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (storeCache.keys.length >= MAX_KEYS_TOTAL) {
      res.status(400).json({
        ok: false,
        error: `En fazla ${MAX_KEYS_TOTAL} adet API anahtarı kaydı tutulabilir. Kullanılmayan anahtarları silin.`,
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 80) {
      res.status(400).json({
        ok: false,
        error: 'Anahtar adı 2 ile 80 karakter arasında olmalıdır.',
      });
      return;
    }

    const environment: ApiKeyEnvironment = body.environment === 'test' ? 'test' : 'live';
    const scopes = sanitizeScopes(body.scopes);
    if (scopes.length === 0) {
      res.status(400).json({
        ok: false,
        error: 'En az bir geçerli erişim yetkisi (scope) seçilmelidir.',
      });
      return;
    }

    const rawRate = Number(body.rateLimitPerMin);
    const rateLimitPerMin = Number.isFinite(rawRate)
      ? Math.max(10, Math.min(600, Math.round(rawRate)))
      : 120;

    const rawExpiryDays = Number(body.expiresInDays);
    let expiresAtIso: string | null = null;
    if (Number.isFinite(rawExpiryDays) && rawExpiryDays > 0) {
      const clampedDays = Math.max(1, Math.min(730, Math.round(rawExpiryDays)));
      expiresAtIso = new Date(Date.now() + clampedDays * 24 * 60 * 60 * 1000).toISOString();
    }

    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 200) : '';
    const generated = generateRawApiKey(environment);
    const nowIso = new Date().toISOString();

    const record: StoredApiKeyRecord = {
      id: `key_${crypto.randomBytes(8).toString('hex')}`,
      name,
      environment,
      keyPrefix: generated.keyPrefix,
      keyLast4: generated.keyLast4,
      keyHash: generated.keyHash,
      scopes,
      rateLimitPerMin,
      status: 'active',
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      expiresAtIso,
      lastUsedAtIso: null,
      usageCount: 0,
      notes,
    };

    saveStore({
      ...storeCache,
      keys: [record, ...storeCache.keys],
    });

    res.status(201).json({
      ok: true,
      key: toPublicApiKey(record),
      secretOnce: generated.rawKey,
    });
  });

  // Rotate an existing active API key (returns new plaintext key ONCE ONLY)
  router.post('/:id/rotate', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = String(req.params.id ?? '').trim();
    if (!/^key_[a-f0-9]{16}$/.test(id)) {
      res.status(400).json({ ok: false, error: 'Geçersiz API anahtarı kimliği.' });
      return;
    }

    const target = storeCache.keys.find((k) => k.id === id);
    if (!target) {
      res.status(404).json({ ok: false, error: 'API anahtarı bulunamadı.' });
      return;
    }

    const generated = generateRawApiKey(target.environment);
    const nowIso = new Date().toISOString();
    target.keyPrefix = generated.keyPrefix;
    target.keyLast4 = generated.keyLast4;
    target.keyHash = generated.keyHash;
    target.status = 'active';
    target.revokedAtIso = undefined;
    target.rotatedAtIso = nowIso;
    target.updatedAtIso = nowIso;

    saveStore(storeCache);

    res.json({
      ok: true,
      key: toPublicApiKey(target),
      secretOnce: generated.rawKey,
    });
  });

  // Revoke an API key immediately
  router.post('/:id/revoke', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = String(req.params.id ?? '').trim();
    if (!/^key_[a-f0-9]{16}$/.test(id)) {
      res.status(400).json({ ok: false, error: 'Geçersiz API anahtarı kimliği.' });
      return;
    }

    const target = storeCache.keys.find((k) => k.id === id);
    if (!target) {
      res.status(404).json({ ok: false, error: 'API anahtarı bulunamadı.' });
      return;
    }

    const nowIso = new Date().toISOString();
    target.status = 'revoked';
    target.revokedAtIso = nowIso;
    target.updatedAtIso = nowIso;

    saveStore(storeCache);
    res.json({ ok: true, key: toPublicApiKey(target) });
  });

  // Permanently delete an API key record
  router.delete('/:id', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = String(req.params.id ?? '').trim();
    if (!/^key_[a-f0-9]{16}$/.test(id)) {
      res.status(400).json({ ok: false, error: 'Geçersiz API anahtarı kimliği.' });
      return;
    }

    const beforeLen = storeCache.keys.length;
    const remaining = storeCache.keys.filter((k) => k.id !== id);
    if (remaining.length === beforeLen) {
      res.status(404).json({ ok: false, error: 'API anahtarı bulunamadı.' });
      return;
    }

    saveStore({ ...storeCache, keys: remaining });
    res.json({ ok: true, deletedId: id });
  });

  return router;
}

export function createPublicApiV1Router(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '128kb' }));

  // Public health endpoint (no key required)
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'TALLSOFT REST API',
      version: 'v1',
      domain: 'www.tallsoft.com.tr',
      timestampIso: new Date().toISOString(),
    });
  });

  // Verify key & inspect granted scopes
  router.get('/me', requireValidApiKey(), (req: ApiKeyAuthedRequest, res: Response) => {
    const key = req.apiKeyRecord!;
    res.json({
      ok: true,
      key: {
        id: key.id,
        name: key.name,
        environment: key.environment,
        keyPrefix: key.keyPrefix,
        scopes: key.scopes,
        rateLimitPerMin: key.rateLimitPerMin,
        expiresAtIso: key.expiresAtIso,
        usageCount: key.usageCount,
      },
    });
  });

  // Catalog endpoint
  router.get('/catalog', requireValidApiKey('catalog:read'), (req: Request, res: Response) => {
    const categoryFilter = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const items = categoryFilter
      ? PUBLIC_CATALOG_ITEMS.filter((item) => item.category === categoryFilter)
      : PUBLIC_CATALOG_ITEMS;

    res.json({
      ok: true,
      currency: 'TRY',
      vatRate: 0.2,
      count: items.length,
      items,
    });
  });

  // Services endpoint
  router.get('/services', requireValidApiKey('services:read'), (_req: Request, res: Response) => {
    res.json({
      ok: true,
      company: 'TALLSOFT',
      location: 'Selçuklu / Konya',
      services: PUBLIC_SERVICES_LIST,
    });
  });

  // Integrations readiness endpoint (booleans only, never leaks secrets)
  router.get(
    '/integrations/status',
    requireValidApiKey('integrations:status'),
    (_req: Request, res: Response) => {
      const paycell = getPaycellConfig();
      const vatansms = getVatanSmsConfig();
      const kolaygelsin = getKolayGelsinConfig();
      res.json({
        ok: true,
        integrations: {
          paycell: { configured: paycell.configured, environment: paycell.env },
          vatansms: { configured: vatansms.configured },
          kolaygelsin: { configured: kolaygelsin.configured, environment: kolaygelsin.env },
        },
        checkedAtIso: new Date().toISOString(),
      });
    },
  );

  // Order price quote calculator for ERP/CRM integrations
  router.post(
    '/orders/quote',
    requireValidApiKey('orders:write'),
    (req: Request, res: Response) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const rawLines = Array.isArray(body.items) ? body.items : [];
      if (rawLines.length === 0 || rawLines.length > 25) {
        res.status(400).json({
          ok: false,
          error: 'items dizisi en az 1, en fazla 25 kalem içermelidir ({ sku, quantity }).',
        });
        return;
      }

      const calculatedLines: {
        sku: string;
        name: string;
        quantity: number;
        unitPriceExclVat: number;
        lineSubtotalExclVat: number;
        lineVat: number;
        lineTotalInclVat: number;
      }[] = [];

      for (const entry of rawLines) {
        if (!entry || typeof entry !== 'object') {
          res.status(400).json({ ok: false, error: 'Geçersiz kalem biçimi.' });
          return;
        }
        const row = entry as Record<string, unknown>;
        const sku = typeof row.sku === 'string' ? row.sku.trim().toUpperCase() : '';
        const qty = Number(row.quantity);
        if (!sku || !Number.isInteger(qty) || qty < 1 || qty > 500) {
          res.status(400).json({
            ok: false,
            error: 'Her kalem geçerli bir sku ve 1-500 arası tam sayı quantity içermelidir.',
          });
          return;
        }
        const product = PUBLIC_CATALOG_ITEMS.find((p) => p.sku === sku);
        if (!product) {
          res.status(404).json({
            ok: false,
            error: `SKU bulunamadı: ${sku}`,
          });
          return;
        }
        const subtotal = product.unitPriceTryExclVat * qty;
        const vat = Math.round(subtotal * product.vatRate * 100) / 100;
        calculatedLines.push({
          sku: product.sku,
          name: product.name,
          quantity: qty,
          unitPriceExclVat: product.unitPriceTryExclVat,
          lineSubtotalExclVat: subtotal,
          lineVat: vat,
          lineTotalInclVat: Math.round((subtotal + vat) * 100) / 100,
        });
      }

      const subtotalExclVat =
        Math.round(calculatedLines.reduce((acc, l) => acc + l.lineSubtotalExclVat, 0) * 100) / 100;
      const totalVat =
        Math.round(calculatedLines.reduce((acc, l) => acc + l.lineVat, 0) * 100) / 100;
      const grandTotalInclVat = Math.round((subtotalExclVat + totalVat) * 100) / 100;

      res.json({
        ok: true,
        quoteId: `QT-${Date.now().toString(36).toUpperCase()}`,
        currency: 'TRY',
        validUntilIso: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        lines: calculatedLines,
        totals: {
          subtotalExclVat,
          totalVat,
          grandTotalInclVat,
        },
      });
    },
  );

  return router;
}
