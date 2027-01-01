import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Mail,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import {
  formatDateTimeTR,
  MESSAGE_TEMPLATES,
  useAdminStore,
  type CommunicationChannel,
  type CustomerMessageLog,
  type MessageComposerPrefill,
} from '../../context/AdminStoreContext';

interface AdminCommunicationTabProps {
  prefill: MessageComposerPrefill | null;
  onClearPrefill: () => void;
  onOpenVatanSms?: () => void;
}

type RecipientMode = 'single' | 'bulk';
type BulkAudienceId = 'aktif-musteriler' | 'kurumsal-musteriler' | 'odeme-bekleyenler';

interface DirectoryContact {
  key: string;
  name: string;
  subtitle: string;
  email: string;
  phone: string;
  orderRef?: string;
}

const CHANNEL_META: Record<
  CommunicationChannel,
  { label: string; shortLabel: string; textClass: string; contactLabel: string; placeholder: string }
> = {
  email: {
    label: 'E-Posta',
    shortLabel: 'E-Posta',
    textClass: 'text-[#4c45b3]',
    contactLabel: 'Alıcı E-Posta Adresi',
    placeholder: 'ornek@firma.com.tr',
  },
  whatsapp: {
    label: 'WhatsApp Mesajı',
    shortLabel: 'WhatsApp',
    textClass: 'text-emerald-700',
    contactLabel: 'Alıcı Telefon / WhatsApp',
    placeholder: '05XX XXX XX XX',
  },
  sms: {
    label: 'SMS Mesajı',
    shortLabel: 'SMS',
    textClass: 'text-sky-700',
    contactLabel: 'Alıcı GSM Numarası',
    placeholder: '05XX XXX XX XX',
  },
};

function normalizeTrWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('90') && digits.length >= 12) return digits;
  if (digits.startsWith('0') && digits.length >= 11) return `9${digits}`;
  if (digits.length === 10) return `90${digits}`;
  return digits;
}

function applyTemplateVariables(
  rawText: string,
  customerName: string,
  orderRef: string,
): string {
  const safeName = customerName.trim() || 'Değerli Müşterimiz';
  const safeOrder = orderRef.trim() || 'TS-2026-XXXX';
  return rawText
    .replace(/\{\{musteri\}\}/g, safeName)
    .replace(/\{\{siparisNo\}\}/g, safeOrder);
}

export function AdminCommunicationTab({
  prefill,
  onClearPrefill,
  onOpenVatanSms,
}: AdminCommunicationTabProps) {
  const { users, orders, messages, sendCustomerMessage } = useAdminStore();

  const [channel, setChannel] = useState<CommunicationChannel>('email');
  const [recipientMode, setRecipientMode] = useState<RecipientMode>('single');
  const [bulkAudience, setBulkAudience] = useState<BulkAudienceId>('aktif-musteriler');

  const [selectedContactKey, setSelectedContactKey] = useState<string>('manual');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  // History state
  const [historySearch, setHistorySearch] = useState('');
  const [historyChannelFilter, setHistoryChannelFilter] = useState<'all' | CommunicationChannel>('all');
  const [previewMessage, setPreviewMessage] = useState<CustomerMessageLog | null>(null);

  // Build unified directory from users + recent orders
  const directoryContacts = useMemo<DirectoryContact[]>(() => {
    const list: DirectoryContact[] = [];
    const seenKeys = new Set<string>();

    for (const user of users) {
      if (user.role === 'yonetici' || user.role === 'destek') continue;
      const key = `user:${user.id}`;
      seenKeys.add(key);
      const latestOrder = orders.find(
        (o) =>
          (user.email && o.customerEmail.toLowerCase() === user.email.toLowerCase()) ||
          (user.phone &&
            o.customerPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, '')),
      );
      list.push({
        key,
        name: user.fullName,
        subtitle: user.companyName || user.city,
        email: user.email,
        phone: user.phone,
        orderRef: latestOrder?.refCode,
      });
    }

    for (const order of orders) {
      const cleanPhone = order.customerPhone.replace(/\D/g, '');
      const exists = list.some(
        (c) =>
          (order.customerEmail &&
            c.email &&
            c.email.toLowerCase() === order.customerEmail.toLowerCase()) ||
          (cleanPhone && c.phone.replace(/\D/g, '') === cleanPhone),
      );
      if (exists) continue;
      const key = `order:${order.id}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      list.push({
        key,
        name: order.customerName,
        subtitle: `${order.refCode} · ${order.city}`,
        email: order.customerEmail,
        phone: order.customerPhone,
        orderRef: order.refCode,
      });
    }

    return list;
  }, [orders, users]);

  // Apply prefill when redirected from Orders or Users tab
  useEffect(() => {
    if (!prefill) return;
    setChannel(prefill.channel);
    setRecipientMode('single');
    setSelectedContactKey('manual');
    setRecipientName(prefill.recipientName || '');
    setRecipientEmail(prefill.recipientEmail || '');
    setRecipientPhone(prefill.recipientPhone || '');
    setOrderRef(prefill.orderRef || '');
    if (prefill.subject !== undefined) setSubject(prefill.subject);
    if (prefill.body !== undefined) setBody(prefill.body);
    setFormError('');
    setFeedback('');
    onClearPrefill();
  }, [onClearPrefill, prefill]);

  const handleSelectDirectoryContact = (key: string) => {
    setSelectedContactKey(key);
    setFormError('');
    if (key === 'manual') return;
    const hit = directoryContacts.find((c) => c.key === key);
    if (!hit) return;
    setRecipientName(hit.name);
    setRecipientEmail(hit.email);
    setRecipientPhone(hit.phone);
    setOrderRef(hit.orderRef || '');
  };

  // Bulk audience targets filtered for the selected channel's contact requirement
  const bulkTargets = useMemo(() => {
    let rawTargets: { name: string; email: string; phone: string; orderRef?: string }[] = [];

    if (bulkAudience === 'aktif-musteriler') {
      rawTargets = users
        .filter(
          (u) =>
            u.status === 'aktif' &&
            (u.role === 'kurumsal-musteri' || u.role === 'bireysel-musteri'),
        )
        .map((u) => ({ name: u.fullName, email: u.email, phone: u.phone }));
    } else if (bulkAudience === 'kurumsal-musteriler') {
      rawTargets = users
        .filter((u) => u.status === 'aktif' && u.role === 'kurumsal-musteri')
        .map((u) => ({
          name: u.companyName ? `${u.fullName} (${u.companyName})` : u.fullName,
          email: u.email,
          phone: u.phone,
        }));
    } else {
      rawTargets = orders
        .filter((o) => o.status === 'odeme-bekliyor' || o.paymentStatus === 'bekliyor')
        .map((o) => ({
          name: o.customerName,
          email: o.customerEmail,
          phone: o.customerPhone,
          orderRef: o.refCode,
        }));
    }

    return rawTargets.filter((t) =>
      channel === 'email' ? Boolean(t.email.trim()) : Boolean(t.phone.trim()),
    );
  }, [bulkAudience, channel, orders, users]);

  const handleApplyTemplate = (templateId: string) => {
    const tpl = MESSAGE_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const targetName =
      recipientMode === 'single' ? recipientName : '{{musteri}}';
    const targetOrder =
      recipientMode === 'single' ? orderRef : '{{siparisNo}}';

    if (channel === 'email') {
      setSubject(tpl.subject);
    }
    setBody(
      recipientMode === 'single'
        ? applyTemplateVariables(tpl.body, targetName, targetOrder)
        : tpl.body,
    );
    setFormError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    setFeedback('');

    const cleanBody = body.trim();
    if (!cleanBody) {
      setFormError('Gönderilecek mesaj içeriği boş olamaz.');
      return;
    }

    if (channel === 'email' && !subject.trim()) {
      setFormError('E-posta gönderimi için konu başlığı zorunludur.');
      return;
    }

    if (recipientMode === 'single') {
      const cleanName = recipientName.trim();
      const contactValue =
        channel === 'email' ? recipientEmail.trim() : recipientPhone.trim();

      if (!cleanName) {
        setFormError('Lütfen alıcı adını girin veya listeden müşteri seçin.');
        return;
      }
      if (!contactValue) {
        setFormError(
          channel === 'email'
            ? 'Alıcının geçerli bir e-posta adresi bulunmalıdır.'
            : 'Alıcının geçerli bir telefon numarası bulunmalıdır.',
        );
        return;
      }
      if (channel === 'email' && !contactValue.includes('@')) {
        setFormError('Lütfen geçerli bir e-posta adresi girin.');
        return;
      }

      const resolvedBody = applyTemplateVariables(cleanBody, cleanName, orderRef);
      sendCustomerMessage({
        channel,
        recipientName: cleanName,
        recipientContact: contactValue,
        orderRef: orderRef.trim() || undefined,
        subject: channel === 'email' ? subject.trim() : undefined,
        body: resolvedBody,
      });

      setFeedback(
        `${cleanName} adına ${CHANNEL_META[channel].label.toLocaleLowerCase('tr-TR')} gönderildi ve iletişim geçmişine kaydedildi.`,
      );
      return;
    }

    // Bulk mode
    if (bulkTargets.length === 0) {
      setFormError(
        `Seçili hedef kitlede ${CHANNEL_META[channel].shortLabel} iletişim bilgisi tanımlı müşteri bulunamadı.`,
      );
      return;
    }

    for (const target of bulkTargets) {
      const resolvedBody = applyTemplateVariables(
        cleanBody,
        target.name,
        target.orderRef || orderRef,
      );
      sendCustomerMessage({
        channel,
        recipientName: target.name,
        recipientContact: channel === 'email' ? target.email : target.phone,
        orderRef: target.orderRef || (orderRef.trim() || undefined),
        subject: channel === 'email' ? subject.trim() : undefined,
        body: resolvedBody,
      });
    }

    setFeedback(
      `${bulkTargets.length} müşteriye toplu ${CHANNEL_META[channel].shortLabel} gönderimi tamamlandı ve geçmişe işlendi.`,
    );
  };

  // External direct handoff link (semantic anchor, no window.open)
  const directExternalHref = useMemo(() => {
    if (recipientMode !== 'single') return null;
    const resolvedBody = applyTemplateVariables(body.trim(), recipientName, orderRef);
    if (!resolvedBody) return null;

    if (channel === 'email') {
      const email = recipientEmail.trim();
      if (!email || !email.includes('@')) return null;
      const params = new URLSearchParams();
      if (subject.trim()) params.set('subject', subject.trim());
      params.set('body', resolvedBody);
      return {
        href: `mailto:${email}?${params.toString()}`,
        label: 'E-Posta İstemcisinde Aç',
        external: false,
      };
    }

    if (channel === 'whatsapp') {
      const waNum = normalizeTrWhatsAppNumber(recipientPhone);
      if (!waNum) return null;
      return {
        href: `https://wa.me/${waNum}?text=${encodeURIComponent(resolvedBody)}`,
        label: 'WhatsApp ile Hemen Gönder',
        external: true,
      };
    }

    const smsNum = recipientPhone.replace(/[^\d+]/g, '');
    if (!smsNum) return null;
    return {
      href: `sms:${smsNum}?body=${encodeURIComponent(resolvedBody)}`,
      label: 'SMS Uygulamasında Aç',
      external: false,
    };
  }, [body, channel, orderRef, recipientEmail, recipientMode, recipientName, recipientPhone, subject]);

  const channelCounts = useMemo(() => {
    return {
      all: messages.length,
      email: messages.filter((m) => m.channel === 'email').length,
      whatsapp: messages.filter((m) => m.channel === 'whatsapp').length,
      sms: messages.filter((m) => m.channel === 'sms').length,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = historySearch.trim().toLocaleLowerCase('tr-TR');
    return messages.filter((m) => {
      if (historyChannelFilter !== 'all' && m.channel !== historyChannelFilter) return false;
      if (!q) return true;
      return (
        m.recipientName.toLocaleLowerCase('tr-TR').includes(q) ||
        m.recipientContact.toLocaleLowerCase('tr-TR').includes(q) ||
        (m.orderRef || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (m.subject || '').toLocaleLowerCase('tr-TR').includes(q) ||
        m.body.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [historyChannelFilter, historySearch, messages]);

  const handleReuseMessage = (msg: CustomerMessageLog) => {
    setChannel(msg.channel);
    setRecipientMode('single');
    setSelectedContactKey('manual');
    setRecipientName(msg.recipientName);
    if (msg.channel === 'email') {
      setRecipientEmail(msg.recipientContact);
      setSubject(msg.subject || '');
    } else {
      setRecipientPhone(msg.recipientContact);
    }
    setOrderRef(msg.orderRef || '');
    setBody(msg.body);
    setPreviewMessage(null);
    setFormError('');
    setFeedback('');
  };

  const smsPartCount = Math.max(1, Math.ceil(body.length / 155));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
            Müşteri Mail &amp; Mesaj Merkezi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Müşterilerinize tekli veya toplu E-Posta, WhatsApp ve SMS bildirimleri gönderin, tüm
            iletişim geçmişini takip edin.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>
            E-Posta:{' '}
            <strong className="font-mono tabular-nums text-[#161433]">{channelCounts.email}</strong>
          </span>
          <span>
            WhatsApp:{' '}
            <strong className="font-mono tabular-nums text-[#161433]">
              {channelCounts.whatsapp}
            </strong>
          </span>
          <span>
            SMS:{' '}
            <strong className="font-mono tabular-nums text-[#161433]">{channelCounts.sms}</strong>
          </span>
        </div>
      </div>

      {/* Main Two-Column Grid: Composer (left 7) + Templates & Quick Info (right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6 space-y-5"
        >
          {/* Channel Switcher */}
          <div>
            <p className="text-xs font-semibold text-[#161433] mb-2">İletişim Kanalı</p>
            <div className="grid grid-cols-3 gap-2">
              {(['email', 'whatsapp', 'sms'] as CommunicationChannel[]).map((ch) => {
                const active = channel === ch;
                const Icon =
                  ch === 'email' ? Mail : ch === 'whatsapp' ? MessageSquare : Smartphone;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setChannel(ch);
                      setFormError('');
                    }}
                    className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#161433] text-white border-[#161433]'
                        : 'bg-white text-[#161433] border-[#d3d0ff] hover:bg-[#f0efff]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{CHANNEL_META[ch].shortLabel}</span>
                  </button>
                );
              })}
            </div>
            {channel === 'sms' && onOpenVatanSms && (
              <div className="mt-2.5 rounded-lg bg-[#f8f7ff] border border-[#d3d0ff] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#161433]">
                  Bakiye, gönderici başlığı, toplu <strong>1toN / NtoN</strong> ve teslim raporu
                  için VatanSMS panelini kullanın.
                </span>
                <button
                  type="button"
                  onClick={onOpenVatanSms}
                  className="font-semibold text-[#564fcc] hover:text-[#161433] whitespace-nowrap transition-colors"
                >
                  VatanSMS Panelini Aç →
                </button>
              </div>
            )}
          </div>

          {/* Recipient Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#f0efff]">
            <div className="inline-flex items-center p-1 bg-[#f0efff] border border-[#e2e0ff] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setRecipientMode('single');
                  setFormError('');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  recipientMode === 'single'
                    ? 'bg-white text-[#161433] shadow-xs'
                    : 'text-[#2b2866]/80 hover:text-[#161433]'
                }`}
              >
                Tekil Müşteri
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecipientMode('bulk');
                  setFormError('');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  recipientMode === 'bulk'
                    ? 'bg-white text-[#161433] shadow-xs'
                    : 'text-[#2b2866]/80 hover:text-[#161433]'
                }`}
              >
                Toplu Hedef Kitle
              </button>
            </div>

            {recipientMode === 'bulk' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#564fcc]">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono tabular-nums font-bold">{bulkTargets.length}</span>{' '}
                uygun alıcı
              </span>
            )}
          </div>

          {/* Recipient Fields */}
          {recipientMode === 'single' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Kayıtlı Müşteriden Hızlı Seç
                </label>
                <select
                  value={selectedContactKey}
                  onChange={(e) => handleSelectDirectoryContact(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                >
                  <option value="manual">— Manuel bilgi girişi —</option>
                  {directoryContacts.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.name} ({c.subtitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    Alıcı Adı / Firma *
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Örn: Ahmet Kaya"
                    className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#161433] mb-1">
                    {CHANNEL_META[channel].contactLabel} *
                  </label>
                  {channel === 'email' ? (
                    <input
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder={CHANNEL_META.email.placeholder}
                      className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                    />
                  ) : (
                    <input
                      type="tel"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder={CHANNEL_META[channel].placeholder}
                      className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono tabular-nums text-[#161433] focus:outline-none focus:border-[#564fcc]"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  İlgili Sipariş Kodu (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value)}
                  placeholder="Örn: TS-2026-8412"
                  className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm font-mono tabular-nums text-[#161433] focus:outline-none focus:border-[#564fcc]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#161433] mb-1">
                  Hedef Müşteri Segmenti
                </label>
                <select
                  value={bulkAudience}
                  onChange={(e) => setBulkAudience(e.target.value as BulkAudienceId)}
                  className="w-full px-3 py-2.5 min-h-[42px] bg-white border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
                >
                  <option value="aktif-musteriler">Tüm Aktif Müşteriler</option>
                  <option value="kurumsal-musteriler">Aktif Kurumsal Müşteriler</option>
                  <option value="odeme-bekleyenler">Ödeme / Havale Bekleyen Siparişler</option>
                </select>
              </div>
              <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] px-3.5 py-2.5 text-xs text-slate-600">
                <p className="font-semibold text-[#161433]">
                  Gönderim listesinde{' '}
                  <span className="font-mono tabular-nums text-[#564fcc]">
                    {bulkTargets.length}
                  </span>{' '}
                  kişi yer alıyor
                </p>
                {bulkTargets.length > 0 ? (
                  <p className="mt-1 truncate text-slate-500">
                    {bulkTargets
                      .slice(0, 4)
                      .map((t) => t.name)
                      .join(', ')}
                    {bulkTargets.length > 4 ? ` ve +${bulkTargets.length - 4} kişi daha` : ''}
                  </p>
                ) : (
                  <p className="mt-1 text-amber-700">
                    Bu segmentte seçili kanal için iletişim adresi kayıtlı müşteri yok.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Subject (Email only) */}
          {channel === 'email' && (
            <div>
              <label className="block text-xs font-semibold text-[#161433] mb-1">
                E-Posta Konusu *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Örn: TALLSOFT Sipariş Onayı ve Kurulum Bilgileri"
                className="w-full px-3 py-2.5 min-h-[42px] border border-[#d3d0ff] rounded-lg text-sm text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
          )}

          {/* Message Body */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold text-[#161433]">Mesaj İçeriği *</label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500">
                {body.length} karakter
                {channel === 'sms' ? ` · ${smsPartCount} SMS` : ''}
              </span>
            </div>
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Müşterinize iletilecek mesajı yazın veya sağdaki hazır şablonlardan birini seçin..."
              className="w-full px-3.5 py-2.5 border border-[#d3d0ff] rounded-lg text-sm text-[#161433] leading-relaxed focus:outline-none focus:border-[#564fcc]"
            />
            {recipientMode === 'bulk' && (
              <p className="mt-1 text-[11px] text-slate-500">
                Toplu gönderimde <span className="font-mono text-[#564fcc]">{'{{musteri}}'}</span>{' '}
                ve <span className="font-mono text-[#564fcc]">{'{{siparisNo}}'}</span> alanları her
                alıcı için otomatik doldurulur.
              </p>
            )}
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          {feedback && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f0efff]">
            <button
              type="button"
              onClick={() => {
                setSubject('');
                setBody('');
                setFormError('');
                setFeedback('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-slate-600 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Temizle</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {directExternalHref && (
                <a
                  href={directExternalHref.href}
                  target={directExternalHref.external ? '_blank' : undefined}
                  rel={directExternalHref.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg border border-[#c4c1ff] bg-[#f8f7ff] hover:bg-[#f0efff] text-xs font-semibold text-[#4c45b3] transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{directExternalHref.label}</span>
                </a>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 min-h-[42px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {recipientMode === 'bulk'
                    ? `${bulkTargets.length} Kişiye Gönder`
                    : `${CHANNEL_META[channel].shortLabel} Gönder`}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Ready Templates */}
        <aside className="lg:col-span-5 bg-white border border-[#e2e0ff] rounded-xl p-5 sm:p-6">
          <div className="pb-3 border-b border-[#e2e0ff]">
            <h2 className="font-display text-base font-bold text-[#161433]">
              Hazır Türkçe Mesaj Şablonları
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Tek tıkla forma doldurun; müşteri adı ve sipariş numarası otomatik yerleştirilir.
            </p>
          </div>

          <div className="mt-4 divide-y divide-[#f0efff]">
            {MESSAGE_TEMPLATES.map((tpl) => (
              <div key={tpl.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#161433]">{tpl.label}</p>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {tpl.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyTemplate(tpl.id)}
                    className="px-3 py-1.5 min-h-[34px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#564fcc] transition-colors whitespace-nowrap shrink-0"
                  >
                    Uygula
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Sent Messages History Table */}
      <section className="bg-white border border-[#e2e0ff] rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e2e0ff] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#161433]">
              Gönderilen Mail ve Mesaj Geçmişi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Toplam <span className="font-mono tabular-nums font-semibold">{messages.length}</span>{' '}
              iletişim kaydı saklanıyor.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="inline-flex items-center p-1 bg-[#f0efff] border border-[#e2e0ff] rounded-lg">
              {(['all', 'email', 'whatsapp', 'sms'] as const).map((tab) => {
                const active = historyChannelFilter === tab;
                const label =
                  tab === 'all' ? 'Tümü' : CHANNEL_META[tab].shortLabel;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setHistoryChannelFilter(tab)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#161433] shadow-xs'
                        : 'text-[#2b2866]/80 hover:text-[#161433]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Alıcı, sipariş kodu veya metin ara..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 min-h-[38px] border border-[#d3d0ff] rounded-lg text-xs text-[#161433] focus:outline-none focus:border-[#564fcc]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#e2e0ff] bg-[#f8f7ff] text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-3 px-4">Tarih / Saat</th>
                <th className="py-3 px-4">Kanal</th>
                <th className="py-3 px-4">Alıcı</th>
                <th className="py-3 px-4">Sipariş No</th>
                <th className="py-3 px-4">Konu / Mesaj Özeti</th>
                <th className="py-3 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efff] text-sm">
              {filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-sm text-slate-500">
                    Arama kriterlerine uygun gönderilmiş mesaj bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredMessages.map((msg) => {
                  const meta = CHANNEL_META[msg.channel];
                  return (
                    <tr key={msg.id} className="hover:bg-[#f8f7ff]/70 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {formatDateTimeTR(msg.sentAtIso)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${meta.textClass}`}>
                          {meta.shortLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#161433] leading-tight">
                          {msg.recipientName}
                        </p>
                        <p className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
                          {msg.recipientContact}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {msg.orderRef || '—'}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        {msg.subject && (
                          <p className="text-xs font-semibold text-[#161433] truncate">
                            {msg.subject}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 truncate">{msg.body}</p>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setPreviewMessage(msg)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
                          <span>İncele</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Message Detail Modal */}
      {previewMessage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mesaj Detayı"
          onClick={() => setPreviewMessage(null)}
          className="fixed inset-0 z-50 bg-[#0b0a19]/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#d3d0ff] rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#f8f7ff] border-b border-[#e2e0ff] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#161433]">
                  {CHANNEL_META[previewMessage.channel].label} Detayı
                </h3>
                <p className="text-xs font-mono tabular-nums text-slate-500">
                  {formatDateTimeTR(previewMessage.sentAtIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMessage(null)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] inline-flex items-center justify-center text-[#161433]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#f0efff] text-xs">
                <div>
                  <span className="block text-slate-500">Alıcı</span>
                  <strong className="text-[#161433]">{previewMessage.recipientName}</strong>
                </div>
                <div>
                  <span className="block text-slate-500">İletişim Adresi</span>
                  <strong className="font-mono tabular-nums text-[#161433]">
                    {previewMessage.recipientContact}
                  </strong>
                </div>
                {previewMessage.orderRef && (
                  <div>
                    <span className="block text-slate-500">Sipariş Kodu</span>
                    <strong className="font-mono tabular-nums text-[#564fcc]">
                      {previewMessage.orderRef}
                    </strong>
                  </div>
                )}
                <div>
                  <span className="block text-slate-500">Durum</span>
                  <strong className="text-emerald-700">Gönderildi</strong>
                </div>
              </div>

              {previewMessage.subject && (
                <div>
                  <span className="block text-xs font-semibold text-slate-500 mb-1">Konu</span>
                  <p className="text-sm font-semibold text-[#161433]">{previewMessage.subject}</p>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-1">
                  Mesaj İçeriği
                </span>
                <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] p-3.5 text-sm text-[#161433] whitespace-pre-line leading-relaxed">
                  {previewMessage.body}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f0efff]">
                <button
                  type="button"
                  onClick={() => handleReuseMessage(previewMessage)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#564fcc] transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tekrar Gönderim İçin Kullan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMessage(null)}
                  className="px-4 py-2 min-h-[40px] rounded-lg bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
