import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { formatDateTimeTR, useAdminStore } from '../../context/AdminStoreContext';

type SmsMode = 'single' | 'bulk-1ton' | 'bulk-nton';
type BulkSource = 'aktif-musteriler' | 'kurumsal-musteriler' | 'odeme-bekleyenler' | 'manuel';
type MessageType = 'turkce' | 'normal';
type ContentType = 'bilgi' | 'ticari';

interface VatanSmsConfigState {
  loaded: boolean;
  configured: boolean;
  defaultSender: string;
  missingKeys: string[];
  maxBatchRecipients: number;
  maxMessageLength: number;
}

interface VatanSmsAccountInfo {
  credit: string | number | null;
  packageName: string;
  accountName: string;
}

interface DispatchLogItem {
  id: string;
  reportId: string;
  mode: '1toN' | 'NtoN';
  sender: string;
  messageType: MessageType;
  messageContentType: ContentType;
  recipientCount: number;
  maskedRecipients: string[];
  smsPartsPerMessage: number;
  messagePreview: string;
  scheduledAt?: string;
  createdAtIso: string;
  status: 'gonderildi' | 'planlandi' | 'hatali';
  providerMessage?: string;
}

interface SmsTemplate {
  id: string;
  label: string;
  body: string;
}

const VATANSMS_TEMPLATES: SmsTemplate[] = [
  {
    id: 'siparis-onay',
    label: 'Sipariş Alındı',
    body: 'Sayın {{musteri}}, {{siparisNo}} nolu siparişiniz alınmıştır. Bilgi için: 0538 929 12 37 - TALLSOFT',
  },
  {
    id: 'eimza-kargo',
    label: 'e-İmza Kargo Takip',
    body: 'Sayın {{musteri}}, {{siparisNo}} nolu e-İmza paketiniz kargoya verilmiştir. Kurulum için teslimde bizi arayabilirsiniz: 0538 929 12 37 - TALLSOFT',
  },
  {
    id: 'havale-hatirlatma',
    label: 'Havale Hatırlatma',
    body: 'Sayın {{musteri}}, {{siparisNo}} nolu siparişiniz için ödeme onayı beklenmektedir. Destek: 0538 929 12 37 - TALLSOFT',
  },
  {
    id: 'kurulum-davet',
    label: 'Uzaktan Kurulum',
    body: 'Sayın {{musteri}}, ücretsiz uzaktan kurulum ve aktivasyon desteği için hazır olduğunuzda 0538 929 12 37 hattımızdan ulaşabilirsiniz. - TALLSOFT',
  },
  {
    id: 'ofis-teslim',
    label: 'Konya Ofisten Teslim',
    body: 'Sayın {{musteri}}, {{siparisNo}} nolu e-İmzanız Hazım Uluşahin İş Mrk. A Blok No:3E Selçuklu ofisimizde teslime hazırdır. - TALLSOFT',
  },
  {
    id: 'yenileme',
    label: 'e-İmza Yenileme',
    body: 'Sayın {{musteri}}, e-İmza sertifika süreniz yaklaşmaktadır. Kesintisiz işlem için yenileme başvurusu: tallsoft.com.tr - 0538 929 12 37',
  },
];

function normalizeGsmClient(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  let normalized = digits;
  if (normalized.startsWith('0090') && normalized.length === 14) normalized = normalized.slice(4);
  else if (normalized.startsWith('90') && normalized.length === 12) normalized = normalized.slice(2);
  else if (normalized.startsWith('0') && normalized.length === 11) normalized = normalized.slice(1);
  return /^5\d{9}$/.test(normalized) ? normalized : null;
}

function calculateParts(text: string, type: MessageType): number {
  const len = text.length;
  if (len === 0) return 0;
  if (type === 'turkce') return len <= 155 ? 1 : Math.ceil(len / 149);
  return len <= 160 ? 1 : Math.ceil(len / 153);
}

function applyVars(template: string, name: string, orderRef: string): string {
  return template
    .replace(/\{\{musteri\}\}/g, name.trim() || 'Değerli Müşterimiz')
    .replace(/\{\{siparisNo\}\}/g, orderRef.trim() || 'TS-2026-XXXX');
}

function formatScheduledSendTime(datetimeLocal: string): string {
  if (!datetimeLocal) return '';
  const cleaned = datetimeLocal.trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(cleaned)) return '';
  return `${cleaned.replace('T', ' ')}:00`;
}

export function VatanSMSPanel() {
  const { users, orders, sendCustomerMessage } = useAdminStore();

  const [config, setConfig] = useState<VatanSmsConfigState>({
    loaded: false,
    configured: false,
    defaultSender: '',
    missingKeys: [],
    maxBatchRecipients: 500,
    maxMessageLength: 918,
  });

  const [accountInfo, setAccountInfo] = useState<VatanSmsAccountInfo | null>(null);
  const [senders, setSenders] = useState<string[]>([]);
  const [selectedSender, setSelectedSender] = useState('');
  const [refreshingAccount, setRefreshingAccount] = useState(false);
  const [accountError, setAccountError] = useState('');

  // Composer state
  const [mode, setMode] = useState<SmsMode>('single');
  const [bulkSource, setBulkSource] = useState<BulkSource>('aktif-musteriler');
  const [selectedContactKey, setSelectedContactKey] = useState('manual');
  const [singleName, setSingleName] = useState('');
  const [singlePhone, setSinglePhone] = useState('');
  const [singleOrderRef, setSingleOrderRef] = useState('');
  const [manualPhonesRaw, setManualPhonesRaw] = useState('');

  const [messageType, setMessageType] = useState<MessageType>('turkce');
  const [contentType, setContentType] = useState<ContentType>('bilgi');
  const [message, setMessage] = useState('');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleValue, setScheduleValue] = useState('');

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sendFeedback, setSendFeedback] = useState('');

  // Dispatch logs & report lookup
  const [logs, setLogs] = useState<DispatchLogItem[]>([]);
  const [reportIdInput, setReportIdInput] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportResult, setReportResult] = useState<{
    reportId: string;
    data: Record<string, unknown>;
  } | null>(null);

  const directoryContacts = useMemo(() => {
    const list: { key: string; name: string; subtitle: string; phone: string; orderRef?: string }[] = [];
    for (const user of users) {
      if (user.role === 'yonetici' || user.role === 'destek') continue;
      if (!user.phone.trim()) continue;
      const latestOrder = orders.find(
        (o) =>
          o.customerPhone &&
          o.customerPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''),
      );
      list.push({
        key: `user:${user.id}`,
        name: user.fullName,
        subtitle: user.companyName || user.city,
        phone: user.phone,
        orderRef: latestOrder?.refCode,
      });
    }
    for (const order of orders) {
      if (!order.customerPhone.trim()) continue;
      const clean = order.customerPhone.replace(/\D/g, '');
      if (list.some((c) => c.phone.replace(/\D/g, '') === clean)) continue;
      list.push({
        key: `order:${order.id}`,
        name: order.customerName,
        subtitle: `${order.refCode} · ${order.city}`,
        phone: order.customerPhone,
        orderRef: order.refCode,
      });
    }
    return list;
  }, [orders, users]);

  const segmentRecipients = useMemo(() => {
    if (bulkSource === 'aktif-musteriler') {
      return users
        .filter(
          (u) =>
            u.status === 'aktif' &&
            (u.role === 'kurumsal-musteri' || u.role === 'bireysel-musteri') &&
            Boolean(normalizeGsmClient(u.phone)),
        )
        .map((u) => {
          const ord = orders.find(
            (o) => o.customerPhone.replace(/\D/g, '') === u.phone.replace(/\D/g, ''),
          );
          return {
            name: u.fullName,
            phone: normalizeGsmClient(u.phone) as string,
            orderRef: ord?.refCode || '',
          };
        });
    }
    if (bulkSource === 'kurumsal-musteriler') {
      return users
        .filter(
          (u) =>
            u.status === 'aktif' &&
            u.role === 'kurumsal-musteri' &&
            Boolean(normalizeGsmClient(u.phone)),
        )
        .map((u) => ({
          name: u.companyName ? `${u.fullName} (${u.companyName})` : u.fullName,
          phone: normalizeGsmClient(u.phone) as string,
          orderRef: '',
        }));
    }
    if (bulkSource === 'odeme-bekleyenler') {
      return orders
        .filter(
          (o) =>
            (o.status === 'odeme-bekliyor' || o.paymentStatus === 'bekliyor') &&
            Boolean(normalizeGsmClient(o.customerPhone)),
        )
        .map((o) => ({
          name: o.customerName,
          phone: normalizeGsmClient(o.customerPhone) as string,
          orderRef: o.refCode,
        }));
    }
    return [];
  }, [bulkSource, orders, users]);

  const manualPhoneStats = useMemo(() => {
    const tokens = manualPhonesRaw
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const valid: string[] = [];
    const seen = new Set<string>();
    let invalidCount = 0;
    for (const token of tokens) {
      const gsm = normalizeGsmClient(token);
      if (!gsm) {
        invalidCount += 1;
        continue;
      }
      if (!seen.has(gsm)) {
        seen.add(gsm);
        valid.push(gsm);
      }
    }
    return { valid, invalidCount };
  }, [manualPhonesRaw]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/sms/vatansms/logs');
      const data = await res.json();
      if (data.ok && Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
    } catch {
      // ignore transient log load failure
    }
  }, []);

  const refreshAccountAndSenders = useCallback(async () => {
    setRefreshingAccount(true);
    setAccountError('');
    try {
      const [infoRes, sendersRes] = await Promise.all([
        fetch('/api/sms/vatansms/user-info', { method: 'POST' }),
        fetch('/api/sms/vatansms/senders', { method: 'POST' }),
      ]);
      const infoJson = await infoRes.json();
      const sendersJson = await sendersRes.json();

      if (infoJson.ok && infoJson.info) {
        setAccountInfo(infoJson.info);
      } else if (infoJson.error) {
        setAccountError(infoJson.error);
      }

      if (Array.isArray(sendersJson.senders) && sendersJson.senders.length > 0) {
        setSenders(sendersJson.senders);
        setSelectedSender((prev) => prev || sendersJson.senders[0]);
      }
    } catch {
      setAccountError('VatanSMS hesap bilgilerine şu anda ulaşılamadı.');
    } finally {
      setRefreshingAccount(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/sms/vatansms/config');
        const data = await res.json();
        if (!active || !data.ok) return;
        setConfig({
          loaded: true,
          configured: Boolean(data.configured),
          defaultSender: data.defaultSender || '',
          missingKeys: Array.isArray(data.missingKeys) ? data.missingKeys : [],
          maxBatchRecipients: Number(data.maxBatchRecipients || 500),
          maxMessageLength: Number(data.maxMessageLength || 918),
        });
        if (data.defaultSender) {
          setSenders((prev) => (prev.length > 0 ? prev : [data.defaultSender]));
          setSelectedSender((prev) => prev || data.defaultSender);
        }
        if (data.configured) {
          refreshAccountAndSenders();
        }
      } catch {
        if (active) {
          setConfig((prev) => ({ ...prev, loaded: true }));
        }
      }
    })();
    fetchLogs();
    return () => {
      active = false;
    };
  }, [fetchLogs, refreshAccountAndSenders]);

  const smsParts = calculateParts(message, messageType);
  const recipientCount =
    mode === 'single'
      ? normalizeGsmClient(singlePhone)
        ? 1
        : 0
      : mode === 'bulk-1ton' && bulkSource === 'manuel'
        ? manualPhoneStats.valid.length
        : segmentRecipients.length;
  const estimatedCredits = recipientCount * Math.max(1, smsParts);

  const previewText = useMemo(() => {
    if (!message.trim()) return '';
    if (mode === 'single') {
      return applyVars(message, singleName, singleOrderRef);
    }
    if (mode === 'bulk-nton' && segmentRecipients.length > 0) {
      return applyVars(message, segmentRecipients[0].name, segmentRecipients[0].orderRef);
    }
    return message;
  }, [message, mode, segmentRecipients, singleName, singleOrderRef]);

  const handleSelectContact = (key: string) => {
    setSelectedContactKey(key);
    setSendError('');
    if (key === 'manual') return;
    const hit = directoryContacts.find((c) => c.key === key);
    if (!hit) return;
    setSingleName(hit.name);
    setSinglePhone(hit.phone);
    setSingleOrderRef(hit.orderRef || '');
  };

  const handleApplyTemplate = (tpl: SmsTemplate) => {
    if (mode === 'single') {
      setMessage(applyVars(tpl.body, singleName, singleOrderRef));
    } else if (mode === 'bulk-nton') {
      setMessage(tpl.body);
    } else {
      setMessage(
        tpl.body
          .replace(/Sayın \{\{musteri\}\},\s*/g, 'Değerli Müşterimiz, ')
          .replace(/\{\{siparisNo\}\} nolu /g, ''),
      );
    }
    setSendError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSendError('');
    setSendFeedback('');

    if (!config.configured) {
      setSendError(
        'VatanSMS API bilgileri sunucu ortamında henüz tanımlı değil. Lütfen Settings → Secrets bölümünden VATANSMS_API_ID, VATANSMS_API_KEY ve VATANSMS_SENDER değerlerini ekleyin.',
      );
      return;
    }

    const cleanMessage = message.trim();
    if (!cleanMessage) {
      setSendError('SMS mesaj metni boş olamaz.');
      return;
    }
    if (cleanMessage.length > config.maxMessageLength) {
      setSendError(`Mesaj en fazla ${config.maxMessageLength} karakter olabilir.`);
      return;
    }

    const sendTime = scheduleEnabled ? formatScheduledSendTime(scheduleValue) : '';
    if (scheduleEnabled && !sendTime) {
      setSendError('İleri tarihli gönderim için geçerli bir tarih ve saat seçin.');
      return;
    }

    const senderToUse = (selectedSender || config.defaultSender).trim();
    if (!senderToUse) {
      setSendError('Lütfen onaylı bir gönderici başlığı seçin veya VATANSMS_SENDER tanımlayın.');
      return;
    }

    let requestBody: Record<string, unknown>;
    if (mode === 'single') {
      const gsm = normalizeGsmClient(singlePhone);
      if (!gsm) {
        setSendError('Lütfen geçerli bir Türkiye GSM numarası (5XX XXX XX XX) girin.');
        return;
      }
      requestBody = {
        mode: '1toN',
        sender: senderToUse,
        messageType,
        messageContentType: contentType,
        message: applyVars(cleanMessage, singleName, singleOrderRef),
        phones: [gsm],
        sendTime: sendTime || undefined,
      };
    } else if (mode === 'bulk-1ton') {
      const phones =
        bulkSource === 'manuel'
          ? manualPhoneStats.valid
          : segmentRecipients.map((r) => r.phone);
      if (phones.length === 0) {
        setSendError('Gönderim listesinde geçerli GSM numarası bulunamadı.');
        return;
      }
      requestBody = {
        mode: '1toN',
        sender: senderToUse,
        messageType,
        messageContentType: contentType,
        message: cleanMessage,
        phones,
        sendTime: sendTime || undefined,
      };
    } else {
      if (segmentRecipients.length === 0) {
        setSendError('Kişiselleştirilmiş gönderim için uygun alıcı bulunamadı.');
        return;
      }
      requestBody = {
        mode: 'NtoN',
        sender: senderToUse,
        messageType,
        messageContentType: contentType,
        messages: segmentRecipients.map((r) => ({
          phone: r.phone,
          message: applyVars(cleanMessage, r.name, r.orderRef),
        })),
        sendTime: sendTime || undefined,
      };
    }

    setSending(true);
    try {
      const res = await fetch('/api/sms/vatansms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      const data = await res.json();

      if (!data.ok) {
        setSendError(data.error || 'SMS gönderimi sırasında hata oluştu.');
        await fetchLogs();
        return;
      }

      // Mirror successful send into AdminStoreContext message history
      if (mode === 'single') {
        sendCustomerMessage({
          channel: 'sms',
          recipientName: singleName.trim() || 'SMS Alıcısı',
          recipientContact: singlePhone.trim(),
          orderRef: singleOrderRef.trim() || undefined,
          body: applyVars(cleanMessage, singleName, singleOrderRef),
        });
      } else if (mode === 'bulk-nton') {
        for (const r of segmentRecipients) {
          sendCustomerMessage({
            channel: 'sms',
            recipientName: r.name,
            recipientContact: `0${r.phone}`,
            orderRef: r.orderRef || undefined,
            body: applyVars(cleanMessage, r.name, r.orderRef),
          });
        }
      }

      setSendFeedback(
        `${data.sentCount} alıcı için VatanSMS ${sendTime ? 'ileri tarihli gönderimi planlandı' : 'gönderimi kuyruğa alındı'}. Rapor ID: ${data.reportId || '—'} · Tahmini kredi: ${data.estimatedCredits}`,
      );
      if (data.reportId && data.reportId !== '—') {
        setReportIdInput(String(data.reportId));
      }
      await fetchLogs();
      refreshAccountAndSenders();
    } catch {
      setSendError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setSending(false);
    }
  };

  const handleCheckReport = async (idOverride?: string) => {
    const idToCheck = (idOverride ?? reportIdInput).trim();
    setReportError('');
    setReportResult(null);
    if (!idToCheck) {
      setReportError('Sorgulanacak rapor numarasını (ID) girin.');
      return;
    }
    setReportIdInput(idToCheck);
    setReportLoading(true);
    try {
      const res = await fetch('/api/sms/vatansms/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId: idToCheck }),
      });
      const data = await res.json();
      if (!data.ok) {
        setReportError(data.error || 'Rapor bilgisi alınamadı.');
        return;
      }
      setReportResult({
        reportId: idToCheck,
        data: data.report && typeof data.report === 'object' ? data.report : { sonuc: data.report },
      });
    } catch {
      setReportError('Rapor sorgulanırken bağlantı hatası oluştu.');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            VatanSMS Mesaj Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            VatanSMS API v1 altyapısı üzerinden tekli, toplu (1toN) ve kişiselleştirilmiş (NtoN)
            SMS gönderin; bakiye ve teslim raporlarını takip edin.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAccountAndSenders}
          disabled={!config.configured || refreshingAccount}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#564fcc] ${refreshingAccount ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Bakiye ve Başlıkları Yenile</span>
        </button>
      </div>

      {/* Status & Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">API Bağlantı Durumu</p>
          <p className="mt-1.5 text-sm font-bold text-[#161433] flex items-center gap-1.5">
            {config.configured ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="text-emerald-700">Sunucu Bağlı</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span className="text-amber-700">Ayar Bekleniyor</span>
              </>
            )}
          </p>
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Kalan SMS Kredisi</p>
          <p className="mt-1.5 font-mono tabular-nums text-lg font-bold text-[#161433]">
            {accountInfo?.credit !== undefined && accountInfo?.credit !== null
              ? String(accountInfo.credit)
              : '—'}
          </p>
          {accountInfo?.packageName && (
            <p className="mt-0.5 text-[11px] text-slate-500 truncate">{accountInfo.packageName}</p>
          )}
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Aktif Gönderici Başlığı</p>
          <p className="mt-1.5 text-sm font-bold text-[#161433] truncate">
            {selectedSender || config.defaultSender || 'Tanımlanmadı'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {senders.length > 0 ? `${senders.length} başlık mevcut` : 'VatanSMS onaylı başlık'}
          </p>
        </div>

        <div className="bg-white border border-[#e2e0ff] rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Tahmini Gönderim</p>
          <p className="mt-1.5 font-mono tabular-nums text-lg font-bold text-[#564fcc]">
            {recipientCount} kişi · {estimatedCredits} kredi
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {Math.max(1, smsParts)} SMS / alıcı ({messageType === 'turkce' ? 'Türkçe' : 'Standart'})
          </p>
        </div>
      </div>

      {/* Secure Setup Notice when env vars missing (no API key input in browser) */}
      {config.loaded && !config.configured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 sm:p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-amber-950 space-y-1">
            <p className="font-bold">VatanSMS sunucu bilgileri henüz tanımlanmadı</p>
            <p className="leading-relaxed">
              Güvenlik gereği API anahtarları tarayıcıdan girilmez. AI Studio{' '}
              <strong>Settings → Secrets</strong> bölümünden aşağıdaki ortam değişkenlerini
              tanımladığınızda panel otomatik olarak canlı VatanSMS hesabınıza bağlanır:
            </p>
            <p className="font-mono text-xs pt-1 text-amber-900">
              {config.missingKeys.length > 0
                ? config.missingKeys.join(', ')
                : 'VATANSMS_API_ID, VATANSMS_API_KEY, VATANSMS_SENDER'}
            </p>
          </div>
        </div>
      )}

      {accountError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
          {accountError}
        </div>
      )}

      {/* Main Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-5"
        >
          {/* Mode Switcher */}
          <div>
            <p className="text-xs font-semibold text-[#161433] mb-2">Gönderim Modu</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'single' as SmsMode, label: 'Tekli SMS', sub: '1 alıcı' },
                { id: 'bulk-1ton' as SmsMode, label: 'Toplu SMS (1toN)', sub: 'Aynı mesaj' },
                { id: 'bulk-nton' as SmsMode, label: 'Kişisel (NtoN)', sub: 'İsim & sipariş' },
              ].map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMode(opt.id);
                      if (opt.id === 'bulk-nton' && bulkSource === 'manuel') {
                        setBulkSource('aktif-musteriler');
                      }
                      setSendError('');
                    }}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-[#161433] text-white border-[#161433]'
                        : 'bg-white text-[#161433] border-[#d3d0ff] hover:bg-[#f0efff]'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-semibold">{opt.label}</p>
                    <p className={`text-[11px] ${active ? 'text-[#c4c1ff]' : 'text-slate-500'}`}>
                      {opt.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sender + Options Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#f0efff]">
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Gönderici Başlığı
              </label>
              {senders.length > 0 ? (
                <select
                  value={selectedSender}
                  onChange={(e) => setSelectedSender(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                >
                  {senders.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={selectedSender}
                  onChange={(e) => setSelectedSender(e.target.value)}
                  placeholder="Örn: TALLSOFT"
                  maxLength={15}
                  className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                Karakter Seti
              </label>
              <select
                value={messageType}
                onChange={(e) => setMessageType(e.target.value as MessageType)}
                className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              >
                <option value="turkce">Türkçe (155 kr/SMS)</option>
                <option value="normal">Standart (160 kr/SMS)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                İleti Türü
              </label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value as ContentType)}
                className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              >
                <option value="bilgi">Bilgilendirme</option>
                <option value="ticari">Ticari (İYS)</option>
              </select>
            </div>
          </div>

          {/* Recipient Inputs */}
          {mode === 'single' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Kayıtlı Müşteriden Hızlı Seç
                </label>
                <select
                  value={selectedContactKey}
                  onChange={(e) => handleSelectContact(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                >
                  <option value="manual">— Manuel numara girişi —</option>
                  {directoryContacts.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.name} ({c.subtitle}) — {c.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Alıcı Adı
                  </label>
                  <input
                    type="text"
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="Örn: Ahmet Kaya"
                    className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    GSM Numarası *
                  </label>
                  <input
                    type="tel"
                    value={singlePhone}
                    onChange={(e) => setSinglePhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono tabular-nums text-[#161433] focus:outline-none focus:border-[#564fcc]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Sipariş Kodu
                  </label>
                  <input
                    type="text"
                    value={singleOrderRef}
                    onChange={(e) => setSingleOrderRef(e.target.value)}
                    placeholder="TS-2026-XXXX"
                    className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono tabular-nums text-[#161433] focus:outline-none focus:border-[#564fcc]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Hedef Kitle
                </label>
                <select
                  value={bulkSource}
                  onChange={(e) => setBulkSource(e.target.value as BulkSource)}
                  className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                >
                  <option value="aktif-musteriler">Tüm Aktif Müşteriler</option>
                  <option value="kurumsal-musteriler">Aktif Kurumsal Müşteriler</option>
                  <option value="odeme-bekleyenler">Ödeme / Havale Bekleyen Siparişler</option>
                  {mode === 'bulk-1ton' && (
                    <option value="manuel">Manuel GSM Numarası Listesi</option>
                  )}
                </select>
              </div>

              {mode === 'bulk-1ton' && bulkSource === 'manuel' ? (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-xs font-semibold text-[#161433]">
                      GSM Numaraları (satır satır veya virgülle)
                    </label>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      <strong className="text-emerald-700">{manualPhoneStats.valid.length}</strong> geçerli
                      {manualPhoneStats.invalidCount > 0 ? (
                        <span className="text-red-600"> · {manualPhoneStats.invalidCount} hatalı</span>
                      ) : null}
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={manualPhonesRaw}
                    onChange={(e) => setManualPhonesRaw(e.target.value)}
                    placeholder={'0532 111 22 33\n5334445566\n+90 544 777 88 99'}
                    className="w-full px-3.5 py-2.5 border border-[#d3d0ff] rounded-lg text-xs font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
                  />
                </div>
              ) : (
                <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                  <span>
                    Bu segmentte geçerli GSM numarası olan{' '}
                    <strong className="font-mono tabular-nums text-[#161433]">
                      {segmentRecipients.length}
                    </strong>{' '}
                    müşteri seçili.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Message Body */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold text-[#161433]">SMS Metni *</label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500">
                {message.length} / {config.maxMessageLength} kr · {Math.max(1, smsParts)} SMS
              </span>
            </div>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={config.maxMessageLength}
              placeholder="Gönderilecek SMS içeriğini yazın veya sağdaki hazır şablonlardan seçin..."
              className="w-full px-3.5 py-2.5 border border-[#d3d0ff] rounded-lg text-sm text-[#161433] leading-relaxed focus:outline-none focus:border-[#564fcc]"
            />
            {mode === 'bulk-nton' && (
              <p className="mt-1 text-[11px] text-slate-500">
                <span className="font-mono text-[#564fcc]">{'{{musteri}}'}</span> ve{' '}
                <span className="font-mono text-[#564fcc]">{'{{siparisNo}}'}</span> değişkenleri her
                alıcı için otomatik doldurulur.
              </p>
            )}
          </div>

          {/* Live preview */}
          {previewText && (
            <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3.5">
              <p className="text-[11px] font-semibold text-[#564fcc] mb-1">
                {mode === 'bulk-nton' ? 'İlk Alıcı İçin Önizleme' : 'SMS Önizleme'}
              </p>
              <p className="text-xs text-[#161433] leading-relaxed whitespace-pre-line">
                {previewText}
              </p>
            </div>
          )}

          {/* Scheduled Sending */}
          <div className="pt-1 border-t border-[#f0efff] space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#161433] cursor-pointer">
              <input
                type="checkbox"
                checked={scheduleEnabled}
                onChange={(e) => setScheduleEnabled(e.target.checked)}
                className="rounded border-[#d3d0ff] text-[#564fcc] focus:ring-[#564fcc]"
              />
              <CalendarClock className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
              <span>İleri Tarihli Gönderim Planla</span>
            </label>
            {scheduleEnabled && (
              <input
                type="datetime-local"
                value={scheduleValue}
                onChange={(e) => setScheduleValue(e.target.value)}
                className="w-full sm:w-64 px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-xs font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            )}
          </div>

          {sendError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {sendError}
            </div>
          )}

          {sendFeedback && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{sendFeedback}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f0efff]">
            <button
              type="button"
              onClick={() => {
                setMessage('');
                setSendError('');
                setSendFeedback('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-slate-600 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Temizle</span>
            </button>

            <button
              type="submit"
              disabled={sending || !config.configured}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>
                {sending
                  ? 'Gönderiliyor...'
                  : scheduleEnabled
                    ? `SMS Planla (${recipientCount})`
                    : `VatanSMS ile Gönder (${recipientCount})`}
              </span>
            </button>
          </div>
        </form>

        {/* Right Column: Templates + Report Lookup */}
        <div className="lg:col-span-5 space-y-6">
          <aside className="bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6">
            <div className="pb-3 border-b border-[#e2e0ff]">
              <h2 className="font-display text-base font-bold text-[#161433] flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>Hazır SMS Şablonları</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Kısa ve net bildirim şablonlarını tek tıkla editöre aktarın.
              </p>
            </div>
            <div className="mt-3 divide-y divide-[#f0efff]">
              {VATANSMS_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#161433]">{tpl.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">{tpl.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#564fcc] shrink-0 transition-colors"
                  >
                    Uygula
                  </button>
                </div>
              ))}
            </div>
          </aside>

          {/* Delivery Report Lookup */}
          <section className="bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-[#161433] flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>Teslim Raporu Sorgula</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                VatanSMS rapor ID numarası ile iletim durumunu anlık kontrol edin.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={reportIdInput}
                onChange={(e) => setReportIdInput(e.target.value)}
                placeholder="Örn: 12345678"
                className="flex-1 min-w-0 px-3 py-2 min-h-[40px] border border-[#d3d0ff] rounded-lg text-xs font-mono text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
              <button
                type="button"
                onClick={() => handleCheckReport()}
                disabled={reportLoading || !config.configured}
                className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold disabled:opacity-50 transition-colors shrink-0"
              >
                {reportLoading ? 'Sorgulanıyor...' : 'Sorgula'}
              </button>
            </div>

            {reportError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {reportError}
              </p>
            )}

            {reportResult && (
              <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3 text-xs space-y-1.5">
                <p className="font-semibold text-[#161433]">
                  Rapor ID: <span className="font-mono text-[#564fcc]">{reportResult.reportId}</span>
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1">
                  {Object.entries(reportResult.data)
                    .slice(0, 10)
                    .map(([k, v]) => (
                      <div key={k} className="truncate">
                        <span className="text-slate-500">{k}: </span>
                        <span className="font-mono text-[#161433]">
                          {typeof v === 'object' ? JSON.stringify(v) : String(v ?? '—')}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Server Dispatch Logs */}
      <section className="bg-white border border-[#e2e0ff] rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e2e0ff] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#161433]">
              VatanSMS Gönderim Kayıtları
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Son gönderilen SMS rapor numaraları ve maskelenmiş alıcı özetleri.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchLogs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
            <span>Yenile</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-[#e2e0ff] bg-[#f8f7ff] text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">Rapor ID</th>
                <th className="py-3 px-4">Başlık / Mod</th>
                <th className="py-3 px-4">Alıcı</th>
                <th className="py-3 px-4">Mesaj Özeti</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4 text-right">Rapor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efff] text-xs sm:text-sm">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-sm text-slate-500">
                    Henüz sunucu üzerinden gerçekleştirilmiş bir VatanSMS gönderimi bulunmuyor.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#f8f7ff]/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {formatDateTimeTR(log.createdAtIso)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#564fcc] font-semibold whitespace-nowrap">
                      {log.reportId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-[#161433]">{log.sender}</span>
                      <span className="block text-[11px] text-slate-500">{log.mode}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono tabular-nums font-semibold text-[#161433]">
                        {log.recipientCount} kişi
                      </span>
                      <span className="block text-[11px] font-mono text-slate-500">
                        {log.maskedRecipients[0] || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-xs text-slate-600">
                      {log.messagePreview}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          log.status === 'gonderildi'
                            ? 'text-emerald-700'
                            : log.status === 'planlandi'
                              ? 'text-[#4c45b3]'
                              : 'text-red-700'
                        }`}
                      >
                        {log.status === 'gonderildi'
                          ? 'Gönderildi'
                          : log.status === 'planlandi'
                            ? 'Planlandı'
                            : 'Hatalı'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!config.configured || !log.reportId || log.reportId === '—'}
                        onClick={() => handleCheckReport(log.reportId)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] disabled:opacity-40 transition-colors"
                      >
                        Sorgula
                      </button>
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
