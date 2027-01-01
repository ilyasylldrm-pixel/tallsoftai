import express, { type Request, type Response, type Router } from 'express';

export type KolayGelsinEnvMode = 'test' | 'production';
export type KolayGelsinPaymentType = 'gonderici-oder' | 'alici-oder';

export interface KolayGelsinConfig {
  env: KolayGelsinEnvMode;
  username: string;
  password: string;
  customerId: string;
  senderAddressId: string;
  apiKey: string;
  baseUrl: string;
  configured: boolean;
  missingKeys: string[];
}

interface ShipmentLogRecord {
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
  paymentType: KolayGelsinPaymentType;
  labelUrl?: string;
  createdAtIso: string;
  updatedAtIso: string;
  status: 'olusturuldu' | 'kargoda' | 'teslim-edildi' | 'iptal' | 'hatali';
  statusText: string;
}

const ALLOWED_KOLAYGELSIN_HOSTS = new Set([
  'apiintg.kolaygelsin.com',
  'apiprod.kolaygelsin.com',
  'api.kolaygelsin.com',
  'api.sendeo.com.tr',
]);

const DEFAULT_BASE_URLS: Record<KolayGelsinEnvMode, string> = {
  test: 'https://apiintg.kolaygelsin.com',
  production: 'https://apiprod.kolaygelsin.com',
};

const TALLSOFT_SENDER = {
  name: 'TALLSOFT — Abdurrahman Şimşek',
  phone: '5389291237',
  email: 'destek@tallsoft.com.tr',
  city: 'Konya',
  district: 'Selçuklu',
  address: 'Nişantaş Mh. Dr. M. Hulusi Baybal Cd. Hazım Uluşahin İş Merkezi A Blok No: 3E, Selçuklu / Konya',
};

const REQUEST_TIMEOUT_MS = 15_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 25;
const MAX_LOGS_IN_MEMORY = 200;

// In-memory store holds non-secret shipment metadata only (never passwords/tokens).
const shipmentLogs: ShipmentLogRecord[] = [];
const rateLimitBuckets = new Map<string, number[]>();
let cachedToken: { value: string; expiresAtMs: number; envKey: string } | null = null;

function isSafeBaseUrl(rawUrl: string, env: KolayGelsinEnvMode): string {
  const fallback = DEFAULT_BASE_URLS[env];
  const candidate = rawUrl.trim() || fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return fallback;
    if (!ALLOWED_KOLAYGELSIN_HOSTS.has(parsed.hostname.toLowerCase())) return fallback;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return fallback;
  }
}

function sanitizeSafeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return undefined;
    if (
      !parsed.hostname.toLowerCase().endsWith('.kolaygelsin.com') &&
      parsed.hostname.toLowerCase() !== 'kolaygelsin.com' &&
      !parsed.hostname.toLowerCase().endsWith('.sendeo.com.tr')
    ) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function getKolayGelsinConfig(): KolayGelsinConfig {
  const env: KolayGelsinEnvMode =
    (process.env.KOLAYGELSIN_ENV ?? 'test').trim().toLowerCase() === 'production'
      ? 'production'
      : 'test';
  const username = (process.env.KOLAYGELSIN_USERNAME ?? '').trim();
  const password = (process.env.KOLAYGELSIN_PASSWORD ?? '').trim();
  const customerId = (process.env.KOLAYGELSIN_CUSTOMER_ID ?? '').trim();
  const senderAddressId = (process.env.KOLAYGELSIN_SENDER_ADDRESS_ID ?? '').trim();
  const apiKey = (process.env.KOLAYGELSIN_API_KEY ?? '').trim();
  const baseUrl = isSafeBaseUrl(process.env.KOLAYGELSIN_BASE_URL ?? '', env);

  const hasTokenAuth = Boolean(apiKey);
  const hasLoginAuth = Boolean(username && password);

  const missingKeys: string[] = [];
  if (!hasTokenAuth && !hasLoginAuth) {
    missingKeys.push('KOLAYGELSIN_USERNAME', 'KOLAYGELSIN_PASSWORD');
  }
  if (!customerId) {
    missingKeys.push('KOLAYGELSIN_CUSTOMER_ID');
  }

  return {
    env,
    username,
    password,
    customerId,
    senderAddressId,
    apiKey,
    baseUrl,
    configured: (hasTokenAuth || hasLoginAuth) && Boolean(customerId),
    missingKeys,
  };
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(req: Request, res: Response): boolean {
  const ip = getClientIp(req);
  const now = Date.now();
  const bucket = (rateLimitBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (bucket.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      ok: false,
      error: 'Çok fazla istek gönderildi. Lütfen kısa bir süre sonra tekrar deneyin.',
    });
    return false;
  }
  bucket.push(now);
  rateLimitBuckets.set(ip, bucket);
  return true;
}

export function normalizeTrPhone(raw: string): string | null {
  const digits = String(raw || '').replace(/\D/g, '');
  let normalized = digits;
  if (normalized.startsWith('0090') && normalized.length === 14) normalized = normalized.slice(4);
  else if (normalized.startsWith('90') && normalized.length === 12) normalized = normalized.slice(2);
  else if (normalized.startsWith('0') && normalized.length === 11) normalized = normalized.slice(1);
  if (!/^5\d{9}$/.test(normalized)) return null;
  return normalized;
}

function maskPhone(gsm: string): string {
  if (gsm.length !== 10) return '5XX *** ** **';
  return `0${gsm.slice(0, 3)} *** ** ${gsm.slice(-2)}`;
}

function pushShipmentLog(entry: ShipmentLogRecord) {
  shipmentLogs.unshift(entry);
  if (shipmentLogs.length > MAX_LOGS_IN_MEMORY) {
    shipmentLogs.length = MAX_LOGS_IN_MEMORY;
  }
}

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown>; error?: string }> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { ok: false, status: 400, data: {}, error: 'Geçersiz servis adresi.' };
  }
  if (parsedUrl.protocol !== 'https:' || !ALLOWED_KOLAYGELSIN_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
    return { ok: false, status: 400, data: {}, error: 'İzin verilmeyen servis adresi.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(parsedUrl.toString(), {
      ...init,
      signal: controller.signal,
    });
    const text = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      const val = JSON.parse(text);
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        parsed = val as Record<string, unknown>;
      }
    } catch {
      parsed = {};
    }

    const explicitFail =
      parsed.success === false ||
      parsed.isSuccess === false ||
      String(parsed.status ?? '').toLowerCase() === 'error';

    if (!response.ok || explicitFail) {
      const msg =
        typeof parsed.message === 'string'
          ? parsed.message
          : typeof parsed.errorMessage === 'string'
            ? parsed.errorMessage
            : typeof parsed.resultMessage === 'string'
              ? parsed.resultMessage
              : `Kolay Gelsin yanıt hatası (HTTP ${response.status}).`;
      return { ok: false, status: response.status || 502, data: parsed, error: msg };
    }

    return { ok: true, status: response.status, data: parsed };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: isAbort ? 504 : 502,
      data: {},
      error: isAbort
        ? 'Kolay Gelsin sunucusu zaman aşımına uğradı.'
        : 'Kolay Gelsin sunucusuna şu anda ulaşılamıyor.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function getBearerToken(cfg: KolayGelsinConfig): Promise<{ ok: boolean; token?: string; error?: string }> {
  if (cfg.apiKey) {
    return { ok: true, token: cfg.apiKey };
  }

  const envKey = `${cfg.baseUrl}|${cfg.username}|${cfg.customerId}`;
  if (cachedToken && cachedToken.envKey === envKey && cachedToken.expiresAtMs > Date.now() + 60_000) {
    return { ok: true, token: cachedToken.value };
  }

  const loginUrl = `${cfg.baseUrl}/api/v1/login`;
  const result = await fetchJsonWithTimeout(loginUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      username: cfg.username,
      password: cfg.password,
      customerId: cfg.customerId,
    }),
  });

  if (!result.ok) {
    return { ok: false, error: result.error || 'Kolay Gelsin oturumu açılamadı.' };
  }

  const nested =
    result.data.data && typeof result.data.data === 'object'
      ? (result.data.data as Record<string, unknown>)
      : result.data;
  const token =
    typeof nested.accessToken === 'string'
      ? nested.accessToken
      : typeof nested.token === 'string'
        ? nested.token
        : typeof result.data.access_token === 'string'
          ? result.data.access_token
          : '';

  if (!token) {
    return { ok: false, error: 'Kolay Gelsin oturum anahtarı alınamadı.' };
  }

  cachedToken = {
    value: token,
    expiresAtMs: Date.now() + 45 * 60 * 1000,
    envKey,
  };
  return { ok: true, token };
}

function getNestedPayload(raw: Record<string, unknown>): Record<string, unknown> {
  if (raw.payload && typeof raw.payload === 'object' && !Array.isArray(raw.payload)) {
    return raw.payload as Record<string, unknown>;
  }
  if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
    return raw.data as Record<string, unknown>;
  }
  if (raw.result && typeof raw.result === 'object' && !Array.isArray(raw.result)) {
    return raw.result as Record<string, unknown>;
  }
  return raw;
}

export function createKolayGelsinRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '256kb' }));

  // 1) Public-safe configuration status (never returns credentials or tokens)
  router.get('/config', (_req: Request, res: Response) => {
    const cfg = getKolayGelsinConfig();
    res.json({
      ok: true,
      env: cfg.env,
      configured: cfg.configured,
      missingKeys: cfg.missingKeys,
      baseUrl: cfg.baseUrl,
      hasCustomerId: Boolean(cfg.customerId),
      hasSenderAddressId: Boolean(cfg.senderAddressId),
      sender: TALLSOFT_SENDER,
    });
  });

  // 2) Recent shipment metadata records
  router.get('/shipments', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      shipments: shipmentLogs.slice(0, 100),
    });
  });

  // 3) Create shipment (saveIntegrationShipment)
  router.post('/create', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getKolayGelsinConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error:
          'Kolay Gelsin API bilgileri sunucu ortamında henüz tanımlı değil. Settings → Secrets bölümünden ilgili anahtarları ekleyin.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const orderRef = typeof body.orderRef === 'string' ? body.orderRef.trim().slice(0, 64) : '';
    const recipientName =
      typeof body.recipientName === 'string' ? body.recipientName.trim().slice(0, 120) : '';
    const recipientPhoneRaw =
      typeof body.recipientPhone === 'string' ? body.recipientPhone.trim() : '';
    const recipientEmail =
      typeof body.recipientEmail === 'string' ? body.recipientEmail.trim().slice(0, 120) : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 60) : '';
    const district = typeof body.district === 'string' ? body.district.trim().slice(0, 60) : '';
    const address = typeof body.address === 'string' ? body.address.trim().slice(0, 400) : '';
    const description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim().slice(0, 180)
        : 'e-İmza / Kurumsal Dijital Ürün Paketi';
    const paymentType: KolayGelsinPaymentType =
      body.paymentType === 'alici-oder' ? 'alici-oder' : 'gonderici-oder';

    const desi = Number(body.desi ?? 1);
    const weightKg = Number(body.weightKg ?? 0.5);
    const packageCount = Math.trunc(Number(body.packageCount ?? 1));

    const recipientPhone = normalizeTrPhone(recipientPhoneRaw);

    if (!orderRef || !/^[A-Za-z0-9._-]+$/.test(orderRef)) {
      res.status(400).json({ ok: false, error: 'Geçerli bir sipariş referans kodu girin.' });
      return;
    }
    if (recipientName.length < 2) {
      res.status(400).json({ ok: false, error: 'Alıcı adı soyadı zorunludur.' });
      return;
    }
    if (!recipientPhone) {
      res.status(400).json({
        ok: false,
        error: 'Geçerli bir Türkiye GSM numarası (5XX XXX XX XX) girin.',
      });
      return;
    }
    if (!city || !district || address.length < 8) {
      res.status(400).json({
        ok: false,
        error: 'İl, ilçe ve en az 8 karakterlik açık teslimat adresi zorunludur.',
      });
      return;
    }
    if (!Number.isFinite(desi) || desi <= 0 || desi > 500) {
      res.status(400).json({ ok: false, error: 'Desi değeri 0 ile 500 arasında olmalıdır.' });
      return;
    }
    if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 500) {
      res.status(400).json({ ok: false, error: 'Ağırlık (kg) 0 ile 500 arasında olmalıdır.' });
      return;
    }
    if (!Number.isInteger(packageCount) || packageCount < 1 || packageCount > 20) {
      res.status(400).json({ ok: false, error: 'Parça/koli sayısı 1 ile 20 arasında olmalıdır.' });
      return;
    }

    const auth = await getBearerToken(cfg);
    if (!auth.ok || !auth.token) {
      res.status(502).json({
        ok: false,
        error: auth.error || 'Kolay Gelsin kimlik doğrulaması başarısız oldu.',
      });
      return;
    }

    const payload = {
      customerId: cfg.customerId,
      senderAddressId: cfg.senderAddressId || undefined,
      referenceNo: orderRef,
      description,
      paymentType: paymentType === 'alici-oder' ? 2 : 1,
      sender: {
        name: TALLSOFT_SENDER.name,
        phone: TALLSOFT_SENDER.phone,
        email: TALLSOFT_SENDER.email,
        city: TALLSOFT_SENDER.city,
        district: TALLSOFT_SENDER.district,
        address: TALLSOFT_SENDER.address,
      },
      recipient: {
        name: recipientName,
        phone: recipientPhone,
        email: recipientEmail || undefined,
        city,
        district,
        address,
      },
      packages: Array.from({ length: packageCount }, (_, idx) => ({
        sequence: idx + 1,
        desi: Number((desi / packageCount).toFixed(2)),
        weight: Number((weightKg / packageCount).toFixed(2)),
        barcode: `${orderRef}-${idx + 1}`,
      })),
    };

    const result = await fetchJsonWithTimeout(
      `${cfg.baseUrl}/api/v1/shipment/saveIntegrationShipment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const nested = getNestedPayload(result.data);
    const shipmentId = String(nested.shipmentId ?? nested.id ?? nested.deliveryId ?? '');
    const trackingNumber = String(
      nested.trackingNumber ?? nested.trackingCode ?? nested.deliveryNumber ?? '',
    );
    const barcode = String(nested.barcode ?? nested.barcodeNumber ?? orderRef);
    const labelUrl = sanitizeSafeExternalUrl(nested.labelUrl ?? nested.barcodeUrl ?? nested.pdfUrl);

    const logEntry: ShipmentLogRecord = {
      id: `kg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      orderRef,
      shipmentId: shipmentId || '—',
      trackingNumber: trackingNumber || '—',
      barcode,
      recipientName,
      maskedPhone: maskPhone(recipientPhone),
      city,
      district,
      desi,
      weightKg,
      packageCount,
      paymentType,
      labelUrl,
      createdAtIso: new Date().toISOString(),
      updatedAtIso: new Date().toISOString(),
      status: result.ok ? 'olusturuldu' : 'hatali',
      statusText: result.ok
        ? 'Kolay Gelsin gönderi kaydı oluşturuldu.'
        : result.error || 'Gönderi oluşturulamadı.',
    };
    pushShipmentLog(logEntry);

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Kolay Gelsin gönderisi oluşturulamadı.',
        shipment: logEntry,
      });
      return;
    }

    res.json({
      ok: true,
      shipment: logEntry,
    });
  });

  // 4) Track shipment status
  router.post('/track', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getKolayGelsinConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error: 'Kolay Gelsin API bilgileri sunucu ortamında henüz tanımlı değil.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const query = typeof body.trackingNumber === 'string' ? body.trackingNumber.trim() : '';
    if (!query || !/^[A-Za-z0-9._-]{2,64}$/.test(query)) {
      res.status(400).json({
        ok: false,
        error: 'Geçerli bir kargo takip numarası veya sipariş kodu girin.',
      });
      return;
    }

    const auth = await getBearerToken(cfg);
    if (!auth.ok || !auth.token) {
      res.status(502).json({
        ok: false,
        error: auth.error || 'Kolay Gelsin oturumu açılamadı.',
      });
      return;
    }

    const result = await fetchJsonWithTimeout(
      `${cfg.baseUrl}/api/v1/shipment/getShipmentStatus`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          customerId: cfg.customerId,
          trackingNumber: query,
          referenceNo: query,
        }),
      },
    );

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Gönderi durumu sorgulanamadı.',
      });
      return;
    }

    const nested = getNestedPayload(result.data);
    res.json({
      ok: true,
      trackingNumber: query,
      status: nested,
    });
  });

  // 5) Cancel shipment
  router.post('/cancel', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getKolayGelsinConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error: 'Kolay Gelsin API bilgileri sunucu ortamında henüz tanımlı değil.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const shipmentId = typeof body.shipmentId === 'string' ? body.shipmentId.trim() : '';
    const orderRef = typeof body.orderRef === 'string' ? body.orderRef.trim() : '';
    const reason =
      typeof body.reason === 'string' && body.reason.trim()
        ? body.reason.trim().slice(0, 160)
        : 'Yönetim paneli üzerinden iptal edildi.';

    if ((!shipmentId && !orderRef) || !/^[A-Za-z0-9._-]{1,64}$/.test(shipmentId || orderRef)) {
      res.status(400).json({ ok: false, error: 'İptal için geçerli gönderi veya sipariş kodu gerekli.' });
      return;
    }

    const auth = await getBearerToken(cfg);
    if (!auth.ok || !auth.token) {
      res.status(502).json({
        ok: false,
        error: auth.error || 'Kolay Gelsin oturumu açılamadı.',
      });
      return;
    }

    const result = await fetchJsonWithTimeout(
      `${cfg.baseUrl}/api/v1/shipment/cancelIntegrationShipment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          customerId: cfg.customerId,
          shipmentId: shipmentId || undefined,
          referenceNo: orderRef || undefined,
          reason,
        }),
      },
    );

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Gönderi iptal edilemedi.',
      });
      return;
    }

    const match = shipmentLogs.find(
      (s) =>
        (shipmentId && s.shipmentId === shipmentId) || (orderRef && s.orderRef === orderRef),
    );
    if (match) {
      match.status = 'iptal';
      match.statusText = 'İptal edildi';
      match.updatedAtIso = new Date().toISOString();
    }

    res.json({
      ok: true,
      shipment: match ?? null,
    });
  });

  return router;
}
