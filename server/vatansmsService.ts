import express, { type Request, type Response, type Router } from 'express';

export type VatanSmsMessageType = 'turkce' | 'normal';
export type VatanSmsContentType = 'bilgi' | 'ticari';
export type VatanSmsSendMode = '1toN' | 'NtoN';

export interface VatanSmsConfig {
  apiId: string;
  apiKey: string;
  defaultSender: string;
  baseUrl: string;
  configured: boolean;
  missingKeys: string[];
}

interface SmsDispatchLogRecord {
  id: string;
  reportId: string;
  mode: VatanSmsSendMode;
  sender: string;
  messageType: VatanSmsMessageType;
  messageContentType: VatanSmsContentType;
  recipientCount: number;
  maskedRecipients: string[];
  smsPartsPerMessage: number;
  messagePreview: string;
  scheduledAt?: string;
  createdAtIso: string;
  status: 'gonderildi' | 'planlandi' | 'hatali';
  providerMessage?: string;
}

const ALLOWED_VATANSMS_HOSTS = new Set(['api.vatansms.net']);
const DEFAULT_BASE_URL = 'https://api.vatansms.net';
const MAX_BATCH_RECIPIENTS = 500;
const MAX_MESSAGE_LENGTH = 918;
const MAX_LOGS_IN_MEMORY = 200;
const REQUEST_TIMEOUT_MS = 12_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 25;

// Holds non-secret delivery metadata only (never stores api_id/api_key).
const dispatchLogs: SmsDispatchLogRecord[] = [];
const rateLimitBuckets = new Map<string, number[]>();

function isSafeBaseUrl(rawUrl: string): string {
  const candidate = rawUrl.trim() || DEFAULT_BASE_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return DEFAULT_BASE_URL;
    if (!ALLOWED_VATANSMS_HOSTS.has(parsed.hostname.toLowerCase())) return DEFAULT_BASE_URL;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export function getVatanSmsConfig(): VatanSmsConfig {
  const apiId = (process.env.VATANSMS_API_ID ?? '').trim();
  const apiKey = (process.env.VATANSMS_API_KEY ?? '').trim();
  const defaultSender = (process.env.VATANSMS_SENDER ?? '').trim();
  const baseUrl = isSafeBaseUrl(process.env.VATANSMS_BASE_URL ?? DEFAULT_BASE_URL);

  const missingKeys: string[] = [];
  if (!apiId) missingKeys.push('VATANSMS_API_ID');
  if (!apiKey) missingKeys.push('VATANSMS_API_KEY');
  if (!defaultSender) missingKeys.push('VATANSMS_SENDER');

  return {
    apiId,
    apiKey,
    defaultSender,
    baseUrl,
    configured: Boolean(apiId && apiKey),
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

export function normalizeTrGsm(raw: string): string | null {
  const digits = String(raw || '').replace(/\D/g, '');
  let normalized = digits;
  if (normalized.startsWith('0090') && normalized.length === 14) {
    normalized = normalized.slice(4);
  } else if (normalized.startsWith('90') && normalized.length === 12) {
    normalized = normalized.slice(2);
  } else if (normalized.startsWith('0') && normalized.length === 11) {
    normalized = normalized.slice(1);
  }
  if (!/^5\d{9}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

function maskPhone(gsm: string): string {
  if (gsm.length !== 10) return '5XX *** ** **';
  return `0${gsm.slice(0, 3)} *** ** ${gsm.slice(-2)}`;
}

function calculateSmsParts(text: string, messageType: VatanSmsMessageType): number {
  const len = text.length;
  if (len === 0) return 0;
  if (messageType === 'turkce') {
    if (len <= 155) return 1;
    return Math.ceil(len / 149);
  }
  if (len <= 160) return 1;
  return Math.ceil(len / 153);
}

function isValidSendTime(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) return false;
  const parsed = new Date(raw.replace(' ', 'T') + '+03:00');
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() > Date.now() - 60_000;
}

function sanitizeSender(raw: unknown, fallback: string): string {
  const candidate = typeof raw === 'string' && raw.trim() ? raw.trim() : fallback.trim();
  if (!candidate || candidate.length > 15) return '';
  if (!/^[A-Za-z0-9ğüşıöçĞÜŞİÖÇ ._-]+$/.test(candidate)) return '';
  return candidate;
}

function pushDispatchLog(entry: SmsDispatchLogRecord) {
  dispatchLogs.unshift(entry);
  if (dispatchLogs.length > MAX_LOGS_IN_MEMORY) {
    dispatchLogs.length = MAX_LOGS_IN_MEMORY;
  }
}

async function callVatanSmsApi(
  config: VatanSmsConfig,
  endpointPath: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown>; error?: string }> {
  if (!endpointPath.startsWith('/api/v1/')) {
    return { ok: false, status: 400, data: {}, error: 'Geçersiz servis uç noktası.' };
  }

  const targetUrl = new URL(endpointPath, config.baseUrl);
  if (targetUrl.protocol !== 'https:' || !ALLOWED_VATANSMS_HOSTS.has(targetUrl.hostname.toLowerCase())) {
    return { ok: false, status: 400, data: {}, error: 'İzin verilmeyen servis adresi.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(targetUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      const jsonVal = JSON.parse(rawText);
      if (jsonVal && typeof jsonVal === 'object' && !Array.isArray(jsonVal)) {
        parsed = jsonVal as Record<string, unknown>;
      }
    } catch {
      parsed = { raw: rawText.slice(0, 300) };
    }

    const providerStatus = String(parsed.status ?? '').toLowerCase();
    const isSuccess = response.ok && providerStatus !== 'error' && providerStatus !== 'fail';

    if (!isSuccess) {
      const msg =
        typeof parsed.description === 'string'
          ? parsed.description
          : typeof parsed.message === 'string'
            ? parsed.message
            : `VatanSMS yanıt hatası (HTTP ${response.status}).`;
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
        ? 'VatanSMS sunucusu zaman aşımına uğradı.'
        : 'VatanSMS sunucusuna ulaşılamadı. Bağlantınızı kontrol edin.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

function extractSenderNames(rawData: Record<string, unknown>): string[] {
  const candidates = Array.isArray(rawData.data)
    ? rawData.data
    : Array.isArray(rawData.senders)
      ? rawData.senders
      : [];

  const names: string[] = [];
  for (const item of candidates) {
    if (typeof item === 'string' && item.trim()) {
      names.push(item.trim());
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      const val =
        typeof obj.sender === 'string'
          ? obj.sender
          : typeof obj.name === 'string'
            ? obj.name
            : typeof obj.title === 'string'
              ? obj.title
              : '';
      if (val.trim()) names.push(val.trim());
    }
  }
  return Array.from(new Set(names));
}

export function createVatanSmsRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '512kb' }));

  // 1) Public-safe configuration status (never returns api_id or api_key)
  router.get('/config', (_req: Request, res: Response) => {
    const cfg = getVatanSmsConfig();
    res.json({
      ok: true,
      configured: cfg.configured,
      hasDefaultSender: Boolean(cfg.defaultSender),
      defaultSender: cfg.defaultSender || '',
      missingKeys: cfg.missingKeys,
      baseUrl: cfg.baseUrl,
      maxBatchRecipients: MAX_BATCH_RECIPIENTS,
      maxMessageLength: MAX_MESSAGE_LENGTH,
    });
  });

  // 2) Recent server dispatch metadata logs
  router.get('/logs', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      logs: dispatchLogs.slice(0, 100),
    });
  });

  // 3) Account info / SMS credit balance
  router.post('/user-info', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getVatanSmsConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error: 'VatanSMS sunucu bilgileri henüz tanımlanmamış.',
      });
      return;
    }

    const result = await callVatanSmsApi(cfg, '/api/v1/user/information', {
      api_id: cfg.apiId,
      api_key: cfg.apiKey,
    });

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Hesap bilgileri alınamadı.',
      });
      return;
    }

    const nested =
      result.data.data && typeof result.data.data === 'object'
        ? (result.data.data as Record<string, unknown>)
        : result.data;

    res.json({
      ok: true,
      info: {
        credit:
          nested.credit ??
          nested.balance ??
          nested.kredi ??
          nested.remaining_credit ??
          null,
        packageName:
          typeof nested.package_name === 'string'
            ? nested.package_name
            : typeof nested.title === 'string'
              ? nested.title
              : '',
        accountName:
          typeof nested.name === 'string'
            ? nested.name
            : typeof nested.company_name === 'string'
              ? nested.company_name
              : '',
      },
    });
  });

  // 4) Approved sender headers (başlıklar)
  router.post('/senders', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getVatanSmsConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        senders: cfg.defaultSender ? [cfg.defaultSender] : [],
        missingKeys: cfg.missingKeys,
        error: 'VatanSMS sunucu bilgileri henüz tanımlanmamış.',
      });
      return;
    }

    const result = await callVatanSmsApi(cfg, '/api/v1/senders', {
      api_id: cfg.apiId,
      api_key: cfg.apiKey,
    });

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        senders: cfg.defaultSender ? [cfg.defaultSender] : [],
        error: result.error || 'Gönderici başlıkları alınamadı.',
      });
      return;
    }

    const senders = extractSenderNames(result.data);
    if (cfg.defaultSender && !senders.includes(cfg.defaultSender)) {
      senders.unshift(cfg.defaultSender);
    }

    res.json({ ok: true, senders });
  });

  // 5) Send SMS (1toN or NtoN)
  router.post('/send', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getVatanSmsConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error:
          'VatanSMS API bilgileri (VATANSMS_API_ID, VATANSMS_API_KEY, VATANSMS_SENDER) sunucu ortamında tanımlı değil.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const mode: VatanSmsSendMode = body.mode === 'NtoN' ? 'NtoN' : '1toN';
    const messageType: VatanSmsMessageType =
      body.messageType === 'normal' ? 'normal' : 'turkce';
    const messageContentType: VatanSmsContentType =
      body.messageContentType === 'ticari' ? 'ticari' : 'bilgi';
    const sender = sanitizeSender(body.sender, cfg.defaultSender);

    if (!sender) {
      res.status(400).json({
        ok: false,
        error: 'Geçerli bir gönderici başlığı (sender) seçilmeli veya VATANSMS_SENDER tanımlanmalıdır.',
      });
      return;
    }

    const sendTimeRaw = typeof body.sendTime === 'string' ? body.sendTime.trim() : '';
    if (sendTimeRaw && !isValidSendTime(sendTimeRaw)) {
      res.status(400).json({
        ok: false,
        error: 'İleri tarihli gönderim formatı geçersiz (YYYY-AA-GG SS:DD:SS).',
      });
      return;
    }

    if (mode === '1toN') {
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ ok: false, error: 'SMS mesaj metni boş olamaz.' });
        return;
      }
      if (message.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({
          ok: false,
          error: `Mesaj en fazla ${MAX_MESSAGE_LENGTH} karakter olabilir.`,
        });
        return;
      }

      const rawPhones = Array.isArray(body.phones) ? body.phones : [];
      const validPhones: string[] = [];
      const invalidCountRef = { count: 0 };
      const seen = new Set<string>();

      for (const item of rawPhones) {
        const gsm = normalizeTrGsm(typeof item === 'string' ? item : String(item ?? ''));
        if (!gsm) {
          invalidCountRef.count += 1;
          continue;
        }
        if (seen.has(gsm)) continue;
        seen.add(gsm);
        validPhones.push(gsm);
      }

      if (validPhones.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'En az bir geçerli Türkiye GSM numarası (5XXXXXXXXX) girilmelidir.',
        });
        return;
      }
      if (validPhones.length > MAX_BATCH_RECIPIENTS) {
        res.status(400).json({
          ok: false,
          error: `Tek seferde en fazla ${MAX_BATCH_RECIPIENTS} numaraya gönderim yapılabilir.`,
        });
        return;
      }

      const payload: Record<string, unknown> = {
        api_id: cfg.apiId,
        api_key: cfg.apiKey,
        sender,
        message_type: messageType,
        message_content_type: messageContentType,
        message,
        phones: validPhones,
      };
      if (sendTimeRaw) payload.send_time = sendTimeRaw;

      const result = await callVatanSmsApi(cfg, '/api/v1/1toN', payload);
      const reportId = String(
        result.data.id ??
          result.data.report_id ??
          (result.data.data && typeof result.data.data === 'object'
            ? (result.data.data as Record<string, unknown>).id ?? ''
            : ''),
      );
      const parts = calculateSmsParts(message, messageType);

      const logEntry: SmsDispatchLogRecord = {
        id: `vsms_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        reportId: reportId || '—',
        mode: '1toN',
        sender,
        messageType,
        messageContentType,
        recipientCount: validPhones.length,
        maskedRecipients: validPhones.slice(0, 5).map(maskPhone),
        smsPartsPerMessage: parts,
        messagePreview: message.slice(0, 140),
        scheduledAt: sendTimeRaw || undefined,
        createdAtIso: new Date().toISOString(),
        status: result.ok ? (sendTimeRaw ? 'planlandi' : 'gonderildi') : 'hatali',
        providerMessage: result.ok
          ? typeof result.data.description === 'string'
            ? result.data.description
            : 'VatanSMS gönderim kuyruğuna alındı.'
          : result.error,
      };
      pushDispatchLog(logEntry);

      if (!result.ok) {
        res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
          ok: false,
          error: result.error || 'SMS gönderimi başarısız oldu.',
          log: logEntry,
        });
        return;
      }

      res.json({
        ok: true,
        reportId: logEntry.reportId,
        sentCount: validPhones.length,
        skippedInvalidCount: invalidCountRef.count,
        estimatedCredits: validPhones.length * parts,
        log: logEntry,
      });
      return;
    }

    // NtoN personalized mode
    const rawItems = Array.isArray(body.messages) ? body.messages : [];
    const prepared: { phone: string; message: string }[] = [];
    let skippedInvalid = 0;

    for (const row of rawItems) {
      if (!row || typeof row !== 'object') {
        skippedInvalid += 1;
        continue;
      }
      const item = row as Record<string, unknown>;
      const gsm = normalizeTrGsm(typeof item.phone === 'string' ? item.phone : '');
      const msg = typeof item.message === 'string' ? item.message.trim() : '';
      if (!gsm || !msg || msg.length > MAX_MESSAGE_LENGTH) {
        skippedInvalid += 1;
        continue;
      }
      prepared.push({ phone: gsm, message: msg });
    }

    if (prepared.length === 0) {
      res.status(400).json({
        ok: false,
        error: 'Kişiselleştirilmiş gönderim için geçerli alıcı ve mesaj listesi bulunamadı.',
      });
      return;
    }
    if (prepared.length > MAX_BATCH_RECIPIENTS) {
      res.status(400).json({
        ok: false,
        error: `Tek seferde en fazla ${MAX_BATCH_RECIPIENTS} kişiye gönderim yapılabilir.`,
      });
      return;
    }

    const payload: Record<string, unknown> = {
      api_id: cfg.apiId,
      api_key: cfg.apiKey,
      sender,
      message_type: messageType,
      message_content_type: messageContentType,
      phones: prepared,
    };
    if (sendTimeRaw) payload.send_time = sendTimeRaw;

    const result = await callVatanSmsApi(cfg, '/api/v1/NtoN', payload);
    const reportId = String(
      result.data.id ??
        result.data.report_id ??
        (result.data.data && typeof result.data.data === 'object'
          ? (result.data.data as Record<string, unknown>).id ?? ''
          : ''),
    );
    const totalCredits = prepared.reduce(
      (sum, item) => sum + calculateSmsParts(item.message, messageType),
      0,
    );

    const logEntry: SmsDispatchLogRecord = {
      id: `vsms_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      reportId: reportId || '—',
      mode: 'NtoN',
      sender,
      messageType,
      messageContentType,
      recipientCount: prepared.length,
      maskedRecipients: prepared.slice(0, 5).map((p) => maskPhone(p.phone)),
      smsPartsPerMessage: Math.max(1, Math.round(totalCredits / prepared.length)),
      messagePreview: prepared[0].message.slice(0, 140),
      scheduledAt: sendTimeRaw || undefined,
      createdAtIso: new Date().toISOString(),
      status: result.ok ? (sendTimeRaw ? 'planlandi' : 'gonderildi') : 'hatali',
      providerMessage: result.ok
        ? typeof result.data.description === 'string'
          ? result.data.description
          : 'Kişiselleştirilmiş SMS kuyruğa alındı.'
        : result.error,
    };
    pushDispatchLog(logEntry);

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Kişiselleştirilmiş SMS gönderimi başarısız oldu.',
        log: logEntry,
      });
      return;
    }

    res.json({
      ok: true,
      reportId: logEntry.reportId,
      sentCount: prepared.length,
      skippedInvalidCount: skippedInvalid,
      estimatedCredits: totalCredits,
      log: logEntry,
    });
  });

  // 6) Query delivery report by reportId
  router.post('/report', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;
    const cfg = getVatanSmsConfig();
    if (!cfg.configured) {
      res.status(503).json({
        ok: false,
        configured: false,
        missingKeys: cfg.missingKeys,
        error: 'VatanSMS sunucu bilgileri henüz tanımlanmamış.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const reportId = typeof body.reportId === 'string' ? body.reportId.trim() : '';
    if (!reportId || !/^[A-Za-z0-9_-]{1,64}$/.test(reportId)) {
      res.status(400).json({ ok: false, error: 'Geçerli bir rapor numarası (ID) girin.' });
      return;
    }

    const result = await callVatanSmsApi(cfg, '/api/v1/report/single', {
      api_id: cfg.apiId,
      api_key: cfg.apiKey,
      report_id: reportId,
    });

    if (!result.ok) {
      res.status(result.status >= 400 && result.status < 600 ? result.status : 502).json({
        ok: false,
        error: result.error || 'Rapor bilgisi sorgulanamadı.',
      });
      return;
    }

    res.json({
      ok: true,
      reportId,
      report: result.data.data ?? result.data,
    });
  });

  return router;
}
