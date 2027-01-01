import crypto from 'node:crypto';
import express, { type Request, type Response, type Router } from 'express';

export type PaycellEnvMode = 'test' | 'production';
export type PaycellSessionStatus =
  | 'awaiting_3ds'
  | '3ds_verified'
  | 'paid'
  | 'failed'
  | 'expired';

export interface PaycellConfig {
  env: PaycellEnvMode;
  merchantCode: string;
  terminalCode: string;
  secureCode: string;
  applicationName: string;
  applicationPassword: string;
  baseUrl: string;
  eulaId: string;
  configured: boolean;
  missingKeys: string[];
}

export interface PaycellOrderItemInput {
  productId: string;
  quantity: number;
  efaturaKontor?: string;
}

interface PaycellSessionRecord {
  referenceNumber: string;
  orderRef: string;
  threeDSessionId: string;
  amountKurus: number;
  amountTL: number;
  shippingFeeTL: number;
  currency: 'TRY';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  district: string;
  maskedCard: string;
  cardBrand: string;
  status: PaycellSessionStatus;
  createdAtMs: number;
  updatedAtMs: number;
  approvalCode?: string;
  hostReferenceNumber?: string;
  errorMessage?: string;
  origin: string;
}

const ALLOWED_PAYCELL_HOSTS = new Set([
  'tpay-test.turkcell.com.tr',
  'tpay.turkcell.com.tr',
  'payment.paycell.com.tr',
  'api.paycell.com.tr',
]);

const DEFAULT_BASE_URLS: Record<PaycellEnvMode, string> = {
  test: 'https://tpay-test.turkcell.com.tr',
  production: 'https://tpay.turkcell.com.tr',
};

const AUTHORITATIVE_PRODUCT_PRICES_TL: Record<string, number> = {
  'e-imza': 2500,
  'e-fatura': 900,
  'e-fatura:100': 900,
  'e-fatura:250': 1800,
  'e-fatura:500': 3000,
  'e-fatura:750': 3900,
  'e-fatura:1000': 4800,
  'e-fatura:1500': 6900,
  'e-fatura:2000': 8400,
  'e-fatura:2500': 9600,
  'e-fatura:3000': 10800,
  'e-fatura:3500': 12000,
  'e-fatura:5000': 15600,
  'e-fatura:7500': 21600,
  'e-fatura:10000': 27600,
  'e-fatura:15000': 39600,
  'e-fatura:20000': 50400,
  'e-fatura:25000': 57600,
  'e-fatura:35000': 76800,
  'e-fatura:50000': 90000,
  'mali-muhur': 2950,
  kep: 1450,
};

const KONYA_CENTRAL_DISTRICTS = new Set(['meram', 'selçuklu', 'selcuklu', 'karatay']);
const EIMZA_KONYA_OUTER_SHIPPING_TL = 250;
const SESSION_TTL_MS = 30 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;

// In-memory store holds ONLY non-sensitive metadata (never PAN or CVV).
const paymentSessions = new Map<string, PaycellSessionRecord>();
const rateLimitBuckets = new Map<string, number[]>();

function normalizeTurkish(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validatePaycellBaseUrl(rawUrl: string, fallbackEnv: PaycellEnvMode): string {
  const candidate = rawUrl.trim() || DEFAULT_BASE_URLS[fallbackEnv];
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' || !ALLOWED_PAYCELL_HOSTS.has(parsed.hostname.toLowerCase())) {
      return DEFAULT_BASE_URLS[fallbackEnv];
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return DEFAULT_BASE_URLS[fallbackEnv];
  }
}

export function getPaycellConfig(): PaycellConfig {
  const env: PaycellEnvMode =
    (process.env.PAYCELL_ENV || 'test').trim().toLowerCase() === 'production'
      ? 'production'
      : 'test';

  const merchantCode = (process.env.PAYCELL_MERCHANT_CODE || '').trim();
  const terminalCode = (process.env.PAYCELL_TERMINAL_CODE || '').trim();
  const secureCode = (process.env.PAYCELL_SECURE_CODE || '').trim();
  const applicationName = (process.env.PAYCELL_APPLICATION_NAME || '').trim();
  const applicationPassword = (process.env.PAYCELL_APPLICATION_PASSWORD || '').trim();
  const eulaId = (process.env.PAYCELL_EULA_ID || '17').trim();
  const baseUrl = validatePaycellBaseUrl(process.env.PAYCELL_BASE_URL || '', env);

  const requiredMap: Array<[string, string]> = [
    ['PAYCELL_MERCHANT_CODE', merchantCode],
    ['PAYCELL_TERMINAL_CODE', terminalCode],
    ['PAYCELL_SECURE_CODE', secureCode],
    ['PAYCELL_APPLICATION_NAME', applicationName],
    ['PAYCELL_APPLICATION_PASSWORD', applicationPassword],
  ];

  const missingKeys = requiredMap.filter(([, val]) => !val).map(([key]) => key);

  return {
    env,
    merchantCode,
    terminalCode,
    secureCode,
    applicationName,
    applicationPassword,
    baseUrl,
    eulaId,
    configured: missingKeys.length === 0,
    missingKeys,
  };
}

function formatPaycellDateTime(date = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return (
    `${date.getFullYear()}` +
    `${pad(date.getMonth() + 1)}` +
    `${pad(date.getDate())}` +
    `${pad(date.getHours())}` +
    `${pad(date.getMinutes())}` +
    `${pad(date.getSeconds())}` +
    `${pad(date.getMilliseconds(), 3)}`
  );
}

function sha256Base64(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('base64');
}

function createPaycellSecurityData(secureCode: string, terminalCode: string): string {
  return sha256Base64(`${secureCode}${terminalCode}`);
}

function createPaycellHashData(params: {
  paymentReferenceNumber: string;
  terminalCode: string;
  amountKurus: string;
  currency: string;
  paymentSecurity: string;
  secureCode: string;
}): string {
  const securityData = createPaycellSecurityData(params.secureCode, params.terminalCode);
  return sha256Base64(
    `${params.paymentReferenceNumber}${params.terminalCode}${params.amountKurus}${params.currency}${params.paymentSecurity}${securityData}`,
  );
}

function safeCompareHash(received: string, expected: string): boolean {
  const bufA = Buffer.from(received, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [ref, session] of paymentSessions.entries()) {
    if (now - session.createdAtMs > SESSION_TTL_MS) {
      paymentSessions.delete(ref);
    }
  }
}

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const hits = (rateLimitBuckets.get(clientIp) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (hits.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(clientIp, hits);
    return false;
  }
  hits.push(now);
  rateLimitBuckets.set(clientIp, hits);
  return true;
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

function resolveCallbackOrigin(req: Request): string {
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl) {
    try {
      const parsed = new URL(appUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Fallback to request host below
    }
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = typeof protoHeader === 'string' && protoHeader === 'https' ? 'https' : 'http';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  return `${proto}://${host}`;
}

function validateSafeRedirectUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return undefined;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function detectCardBrand(digits: string): string {
  if (/^9792/.test(digits) || /^65/.test(digits)) return 'Troy';
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Kredi Kartı';
}

function luhnCheck(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function maskCardDigits(digits: string): string {
  const last4 = digits.slice(-4);
  return `**** **** **** ${last4}`;
}

function normalizeTurkishMsisdn(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('90') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 11) return `9${digits}`;
  if (digits.startsWith('5') && digits.length === 10) return `90${digits}`;
  return '';
}

function computeAuthoritativeOrderAmount(
  rawItems: unknown,
  city: string,
  district: string,
): { ok: true; totalTL: number; shippingFeeTL: number; amountKurus: number } | { ok: false; error: string } {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: 'Ödeme başlatmak için sepette en az bir ürün olmalıdır.' };
  }

  let subtotalTL = 0;
  let hasEImza = false;

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      return { ok: false, error: 'Geçersiz sepet kalemi.' };
    }
    const item = entry as PaycellOrderItemInput;
    const productId = typeof item.productId === 'string' ? item.productId.trim() : '';
    const rawQty = Number(item.quantity);
    const supportsQty = productId === 'e-imza' || productId === 'mali-muhur';
    const qty = supportsQty ? Math.floor(rawQty) : 1;

    if (!Number.isFinite(qty) || qty < 1 || qty > 100) {
      return { ok: false, error: 'Ürün adedi geçersiz.' };
    }

    let priceKey = productId;
    if (productId === 'e-fatura' && typeof item.efaturaKontor === 'string' && item.efaturaKontor.trim()) {
      const candidateKey = `e-fatura:${item.efaturaKontor.trim()}`;
      if (candidateKey in AUTHORITATIVE_PRODUCT_PRICES_TL) {
        priceKey = candidateKey;
      }
    }

    const unitPrice = AUTHORITATIVE_PRODUCT_PRICES_TL[priceKey];
    if (typeof unitPrice !== 'number') {
      return { ok: false, error: 'Bilinmeyen ürün tespit edildi.' };
    }

    if (productId === 'e-imza') hasEImza = true;
    subtotalTL += unitPrice * qty;
  }

  const normCity = normalizeTurkish(city);
  const normDistrict = normalizeTurkish(district);
  const isKonyaOuter =
    normCity === 'konya' &&
    normDistrict.length > 0 &&
    !KONYA_CENTRAL_DISTRICTS.has(normDistrict);
  const shippingFeeTL = hasEImza && isKonyaOuter ? EIMZA_KONYA_OUTER_SHIPPING_TL : 0;
  const totalTL = subtotalTL + shippingFeeTL;
  const amountKurus = Math.round(totalTL * 100);

  return { ok: true, totalTL, shippingFeeTL, amountKurus };
}

function buildPaycellRequestHeader(config: PaycellConfig, clientIp: string, transactionId: string) {
  return {
    applicationName: config.applicationName,
    applicationPwd: config.applicationPassword,
    clientIPAddress: clientIp,
    transactionDateTime: formatPaycellDateTime(),
    transactionId,
  };
}

async function callPaycellJson(
  config: PaycellConfig,
  endpointPath: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const url = new URL(endpointPath, config.baseUrl);
  if (url.protocol !== 'https:' || !ALLOWED_PAYCELL_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error('Geçersiz Paycell servis adresi.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      const header = (data.responseHeader as Record<string, unknown> | undefined) || {};
      const desc =
        typeof header.responseDescription === 'string'
          ? header.responseDescription
          : 'Paycell servisi isteği reddetti.';
      throw new Error(desc);
    }
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function createPaycellRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));
  router.use(express.urlencoded({ extended: false, limit: '64kb' }));

  // Public non-secret Paycell configuration state
  router.get('/config', (_req: Request, res: Response) => {
    const config = getPaycellConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      provider: 'paycell',
      configured: config.configured,
      env: config.env,
      threeDSecure: true,
      currency: 'TRY',
      missingKeys: config.configured ? [] : config.missingKeys,
    });
  });

  // Start a Paycell 3D Secure card payment session
  router.post('/init', async (req: Request, res: Response) => {
    cleanupExpiredSessions();
    const clientIp = extractClientIp(req);
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Çok fazla ödeme denemesi yapıldı. Lütfen bir dakika sonra tekrar deneyin.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhoneRaw = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : 'Konya';
    const district = typeof body.district === 'string' ? body.district.trim() : '';
    const cardHolderName = typeof body.cardHolderName === 'string' ? body.cardHolderName.trim() : '';
    const cardNumberRaw = typeof body.cardNumber === 'string' ? body.cardNumber : '';
    const expireMonthRaw = typeof body.expireMonth === 'string' ? body.expireMonth.trim() : '';
    const expireYearRaw = typeof body.expireYear === 'string' ? body.expireYear.trim() : '';
    const cvvRaw = typeof body.cvv === 'string' ? body.cvv.trim() : '';

    if (!customerName || !customerPhoneRaw) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_CUSTOMER',
        message: 'Ad soyad / unvan ve telefon numarası zorunludur.',
      });
      return;
    }

    const cardDigits = cardNumberRaw.replace(/\D/g, '');
    if (!cardHolderName || cardHolderName.length < 3) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_CARD_HOLDER',
        message: 'Lütfen kart üzerindeki ad soyad bilgisini girin.',
      });
      return;
    }
    if (!luhnCheck(cardDigits)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_CARD_NUMBER',
        message: 'Lütfen geçerli bir kart numarası girin.',
      });
      return;
    }

    const expMonth = Number(expireMonthRaw);
    const expYearShort = expireYearRaw.length === 4 ? Number(expireYearRaw.slice(-2)) : Number(expireYearRaw);
    if (
      !Number.isInteger(expMonth) ||
      expMonth < 1 ||
      expMonth > 12 ||
      !Number.isInteger(expYearShort) ||
      expYearShort < 0 ||
      expYearShort > 99
    ) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_EXPIRY',
        message: 'Son kullanma tarihi geçersiz (AA / YY).',
      });
      return;
    }

    const now = new Date();
    const currentYearShort = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    if (expYearShort < currentYearShort || (expYearShort === currentYearShort && expMonth < currentMonth)) {
      res.status(400).json({
        ok: false,
        code: 'CARD_EXPIRED',
        message: 'Kartın son kullanma tarihi geçmiş.',
      });
      return;
    }

    if (!/^\d{3,4}$/.test(cvvRaw)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_CVV',
        message: 'Lütfen 3 veya 4 haneli güvenlik kodunu (CVV) girin.',
      });
      return;
    }

    const msisdn = normalizeTurkishMsisdn(customerPhoneRaw);
    if (!msisdn) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PHONE',
        message: '3D Secure doğrulaması için geçerli bir cep telefonu numarası girin (05XX XXX XX XX).',
      });
      return;
    }

    const amountResult = computeAuthoritativeOrderAmount(body.items, city, district);
    if (!amountResult.ok) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_AMOUNT',
        message: amountResult.error,
      });
      return;
    }

    const config = getPaycellConfig();
    if (!config.configured) {
      res.status(503).json({
        ok: false,
        code: 'PAYCELL_NOT_CONFIGURED',
        missingKeys: config.missingKeys,
        maskedCard: maskCardDigits(cardDigits),
        cardBrand: detectCardBrand(cardDigits),
        verifiedTotalTL: amountResult.totalTL,
        shippingFeeTL: amountResult.shippingFeeTL,
        message:
          'Paycell üye işyeri API bilgileri henüz sunucu ortam değişkenlerinde tanımlanmadı. Canlı veya test tahsilatı için PAYCELL_MERCHANT_CODE, PAYCELL_TERMINAL_CODE, PAYCELL_SECURE_CODE, PAYCELL_APPLICATION_NAME ve PAYCELL_APPLICATION_PASSWORD ayarlanmalıdır.',
      });
      return;
    }

    const referenceNumber = `TSPAY${Date.now()}${crypto.randomInt(100, 999)}`;
    const orderRef = `TS-${now.getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    const amountKurusStr = String(amountResult.amountKurus);
    const origin = resolveCallbackOrigin(req);
    const configuredReturnUrl = (process.env.PAYCELL_RETURN_URL || '').trim();
    const callbackUrl = configuredReturnUrl || `${origin}/api/payments/paycell/callback`;

    const hashData = createPaycellHashData({
      paymentReferenceNumber: referenceNumber,
      terminalCode: config.terminalCode,
      amountKurus: amountKurusStr,
      currency: 'TRY',
      paymentSecurity: 'THREED_SECURE',
      secureCode: config.secureCode,
    });

    try {
      const threeDSResponse = await callPaycellJson(
        config,
        '/tpay/provision/services/restful/getThreeDSession/getThreeDSession/',
        {
          requestHeader: buildPaycellRequestHeader(config, clientIp, referenceNumber),
          merchantCode: config.merchantCode,
          terminalCode: config.terminalCode,
          msisdn,
          amount: amountKurusStr,
          currency: 'TRY',
          installmentCount: 1,
          paymentType: 'SALE',
          target: 'MERCHANT',
          transactionType: 'AUTH',
          referenceNumber,
          returnUrl: callbackUrl,
          hashData,
          cardInfo: {
            cardHolderName,
            cardNumber: cardDigits,
            expireMonth: String(expMonth).padStart(2, '0'),
            expireYear: String(expYearShort).padStart(2, '0'),
            cvc: cvvRaw,
          },
        },
      );

      const responseHeader = (threeDSResponse.responseHeader as Record<string, unknown> | undefined) || {};
      const responseCode = String(responseHeader.responseCode || '');
      if (responseCode && responseCode !== '0') {
        const desc =
          typeof responseHeader.responseDescription === 'string'
            ? responseHeader.responseDescription
            : 'Paycell 3D Secure oturumu başlatılamadı.';
        res.status(400).json({
          ok: false,
          code: 'PAYCELL_3DS_INIT_FAILED',
          message: desc,
        });
        return;
      }

      const threeDSessionId =
        typeof threeDSResponse.threeDSessionId === 'string'
          ? threeDSResponse.threeDSessionId
          : referenceNumber;
      const redirectUrl = validateSafeRedirectUrl(threeDSResponse.redirectUrl);
      const htmlContent =
        typeof threeDSResponse.htmlContent === 'string' ? threeDSResponse.htmlContent : undefined;

      // Save ONLY non-sensitive session metadata — PAN and CVV are discarded immediately.
      paymentSessions.set(referenceNumber, {
        referenceNumber,
        orderRef,
        threeDSessionId,
        amountKurus: amountResult.amountKurus,
        amountTL: amountResult.totalTL,
        shippingFeeTL: amountResult.shippingFeeTL,
        currency: 'TRY',
        customerName,
        customerPhone: customerPhoneRaw,
        customerEmail,
        city,
        district,
        maskedCard: maskCardDigits(cardDigits),
        cardBrand: detectCardBrand(cardDigits),
        status: 'awaiting_3ds',
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
        origin,
      });

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        env: config.env,
        referenceNumber,
        orderRef,
        threeDSessionId,
        amountTL: amountResult.totalTL,
        shippingFeeTL: amountResult.shippingFeeTL,
        maskedCard: maskCardDigits(cardDigits),
        cardBrand: detectCardBrand(cardDigits),
        redirectUrl,
        htmlContent,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Paycell ödeme servisine bağlanılamadı.';
      res.status(502).json({
        ok: false,
        code: 'PAYCELL_GATEWAY_ERROR',
        message,
      });
    }
  });

  // Paycell 3D Secure return callback endpoint (called by bank ACS / Paycell after OTP)
  router.post('/callback', (req: Request, res: Response) => {
    cleanupExpiredSessions();
    const payload = (req.body || {}) as Record<string, unknown>;
    const referenceNumber =
      typeof payload.referenceNumber === 'string'
        ? payload.referenceNumber.trim()
        : typeof payload.orderId === 'string'
          ? payload.orderId.trim()
          : '';
    const receivedHash = typeof payload.hashData === 'string' ? payload.hashData.trim() : '';

    const session = referenceNumber ? paymentSessions.get(referenceNumber) : undefined;
    const config = getPaycellConfig();

    let statusText = 'failed';
    let message = '3D Secure oturumu bulunamadı veya süresi doldu.';

    if (session && config.configured) {
      const expectedHash = createPaycellHashData({
        paymentReferenceNumber: session.referenceNumber,
        terminalCode: config.terminalCode,
        amountKurus: String(session.amountKurus),
        currency: session.currency,
        paymentSecurity: 'THREED_SECURE',
        secureCode: config.secureCode,
      });

      const hashValid = Boolean(receivedHash) && safeCompareHash(receivedHash, expectedHash);
      const mdStatus = String(payload.mdStatus ?? payload.threeDStatus ?? '');

      if (hashValid && (mdStatus === '1' || mdStatus === 'SUCCESS' || mdStatus === '0')) {
        session.status = '3ds_verified';
        session.updatedAtMs = Date.now();
        statusText = 'verified';
        message = '3D Secure doğrulaması tamamlandı. Provizyon onaylanıyor...';
      } else {
        session.status = 'failed';
        session.errorMessage = '3D Secure doğrulaması başarısız oldu veya imza eşleşmedi.';
        session.updatedAtMs = Date.now();
        statusText = 'failed';
        message = session.errorMessage;
      }
    }

    const safeRef = escapeHtml(referenceNumber);
    const safeMsg = escapeHtml(message);
    const targetOrigin = session?.origin || resolveCallbackOrigin(req);
    const safeJs = (value: string) => JSON.stringify(value).replace(/</g, '\\u003c');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Paycell 3D Secure Doğrulama</title>
  </head>
  <body style="font-family:system-ui,sans-serif;padding:24px;text-align:center;color:#161433;background:#f8f7ff;">
    <p style="font-weight:700;margin:0 0 8px;">${safeMsg}</p>
    <p style="font-size:12px;color:#64748b;margin:0;">Referans: ${safeRef}</p>
    <script>
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: 'PAYCELL_3DS_RESULT', referenceNumber: ${safeJs(referenceNumber)}, status: ${safeJs(statusText)} },
          ${safeJs(targetOrigin)}
        );
      }
    </script>
  </body>
</html>`);
  });

  // Finalize payment server-side via getThreeDSessionResult + provisionAll
  router.post('/complete', async (req: Request, res: Response) => {
    cleanupExpiredSessions();
    const clientIp = extractClientIp(req);
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Çok fazla istek gönderildi. Lütfen kısa süre sonra tekrar deneyin.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const referenceNumber =
      typeof body.referenceNumber === 'string' ? body.referenceNumber.trim() : '';
    const session = referenceNumber ? paymentSessions.get(referenceNumber) : undefined;

    if (!session) {
      res.status(404).json({
        ok: false,
        code: 'SESSION_NOT_FOUND',
        message: 'Ödeme oturumu bulunamadı veya süresi doldu.',
      });
      return;
    }

    if (session.status === 'paid') {
      res.json({
        ok: true,
        status: 'paid',
        referenceNumber: session.referenceNumber,
        orderRef: session.orderRef,
        amountTL: session.amountTL,
        maskedCard: session.maskedCard,
        cardBrand: session.cardBrand,
        approvalCode: session.approvalCode,
      });
      return;
    }

    const config = getPaycellConfig();
    if (!config.configured) {
      res.status(503).json({
        ok: false,
        code: 'PAYCELL_NOT_CONFIGURED',
        message: 'Paycell API ayarları eksik olduğu için tahsilat tamamlanamadı.',
      });
      return;
    }

    try {
      const txId = `${session.referenceNumber}R`;
      const threeDSResult = await callPaycellJson(
        config,
        '/tpay/provision/services/restful/getThreeDSession/getThreeDSessionResult/',
        {
          requestHeader: buildPaycellRequestHeader(config, clientIp, txId),
          merchantCode: config.merchantCode,
          threeDSessionId: session.threeDSessionId,
        },
      );

      const threeDHeader = (threeDSResult.responseHeader as Record<string, unknown> | undefined) || {};
      const mdOk =
        String(threeDHeader.responseCode || '') === '0' &&
        (String(threeDSResult.mdStatus || '') === '1' ||
          threeDSResult.threeDSessionResult === 'SUCCESS');

      if (!mdOk) {
        session.status = 'failed';
        session.errorMessage = '3D Secure doğrulaması banka tarafından onaylanmadı.';
        session.updatedAtMs = Date.now();
        res.status(400).json({
          ok: false,
          code: 'PAYCELL_3DS_REJECTED',
          message: session.errorMessage,
        });
        return;
      }

      const provisionHash = createPaycellHashData({
        paymentReferenceNumber: session.referenceNumber,
        terminalCode: config.terminalCode,
        amountKurus: String(session.amountKurus),
        currency: session.currency,
        paymentSecurity: 'THREED_SECURE',
        secureCode: config.secureCode,
      });

      const provisionRes = await callPaycellJson(
        config,
        '/tpay/provision/services/restful/payment/provisionAll/',
        {
          requestHeader: buildPaycellRequestHeader(config, clientIp, `${session.referenceNumber}P`),
          merchantCode: config.merchantCode,
          terminalCode: config.terminalCode,
          referenceNumber: session.referenceNumber,
          threeDSessionId: session.threeDSessionId,
          amount: String(session.amountKurus),
          currency: session.currency,
          paymentType: 'SALE',
          installmentCount: 1,
          hashData: provisionHash,
        },
      );

      const provHeader = (provisionRes.responseHeader as Record<string, unknown> | undefined) || {};
      if (String(provHeader.responseCode || '') !== '0') {
        const desc =
          typeof provHeader.responseDescription === 'string'
            ? provHeader.responseDescription
            : 'Ödeme provizyonu banka tarafından onaylanmadı.';
        session.status = 'failed';
        session.errorMessage = desc;
        session.updatedAtMs = Date.now();
        res.status(400).json({
          ok: false,
          code: 'PAYCELL_PROVISION_FAILED',
          message: desc,
        });
        return;
      }

      session.status = 'paid';
      session.approvalCode =
        typeof provisionRes.approvalCode === 'string' ? provisionRes.approvalCode : undefined;
      session.hostReferenceNumber =
        typeof provisionRes.hostReferenceNumber === 'string'
          ? provisionRes.hostReferenceNumber
          : undefined;
      session.updatedAtMs = Date.now();

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        status: 'paid',
        referenceNumber: session.referenceNumber,
        orderRef: session.orderRef,
        amountTL: session.amountTL,
        shippingFeeTL: session.shippingFeeTL,
        maskedCard: session.maskedCard,
        cardBrand: session.cardBrand,
        approvalCode: session.approvalCode,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Paycell provizyon işlemi sırasında hata oluştu.';
      session.status = 'failed';
      session.errorMessage = message;
      session.updatedAtMs = Date.now();
      res.status(502).json({
        ok: false,
        code: 'PAYCELL_PROVISION_ERROR',
        message,
      });
    }
  });

  // Query current payment session status (masked summary only)
  router.get('/status/:referenceNumber', (req: Request, res: Response) => {
    cleanupExpiredSessions();
    const ref = String(req.params.referenceNumber || '').trim();
    const session = paymentSessions.get(ref);
    if (!session) {
      res.status(404).json({ ok: false, message: 'İşlem kaydı bulunamadı.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      referenceNumber: session.referenceNumber,
      orderRef: session.orderRef,
      status: session.status,
      amountTL: session.amountTL,
      shippingFeeTL: session.shippingFeeTL,
      maskedCard: session.maskedCard,
      cardBrand: session.cardBrand,
      approvalCode: session.approvalCode,
      errorMessage: session.errorMessage,
    });
  });

  return router;
}
