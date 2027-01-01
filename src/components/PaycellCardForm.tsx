import { useEffect } from 'react';
import { CreditCard, Lock, ShieldCheck, AlertCircle, X } from 'lucide-react';
import { formatPriceTL } from '../context/CartContext';

export interface PaycellCardDraft {
  cardHolderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface PaycellServerConfig {
  configured: boolean;
  env: 'test' | 'production';
  missingKeys: string[];
}

export interface PaycellChallengeState {
  referenceNumber: string;
  orderRef: string;
  amountTL: number;
  maskedCard: string;
  cardBrand: string;
  redirectUrl?: string;
  htmlContent?: string;
}

interface PaycellCardFormProps {
  card: PaycellCardDraft;
  onChange: (patch: Partial<PaycellCardDraft>) => void;
  config: PaycellServerConfig | null;
  payableTotal: number;
  disabled?: boolean;
  error?: string;
  challenge: PaycellChallengeState | null;
  completing: boolean;
  onCloseChallenge: () => void;
  onCompleteChallenge: (referenceNumber: string) => void;
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectCardBrandLabel(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  if (/^9792/.test(digits) || /^65/.test(digits)) return 'TROY';
  if (/^4/.test(digits)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
  if (/^3[47]/.test(digits)) return 'AMEX';
  return null;
}

export function PaycellCardForm({
  card,
  onChange,
  config,
  payableTotal,
  disabled = false,
  error,
  challenge,
  completing,
  onCloseChallenge,
  onCompleteChallenge,
}: PaycellCardFormProps) {
  const brand = detectCardBrandLabel(card.cardNumber);

  useEffect(() => {
    if (!challenge) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        type?: string;
        referenceNumber?: string;
        status?: string;
      } | null;
      if (!data || data.type !== 'PAYCELL_3DS_RESULT') return;
      if (data.referenceNumber !== challenge.referenceNumber) return;
      if (data.status === 'verified') {
        onCompleteChallenge(challenge.referenceNumber);
      } else {
        onCloseChallenge();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [challenge, onCloseChallenge, onCompleteChallenge]);

  return (
    <>
      <div className="rounded-xl border border-[#564fcc] bg-white p-4 sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e2e0ff]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#f0efff] border border-[#d3d0ff] text-[#564fcc] shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                Paycell 3D Secure Kart ile Ödeme
              </h4>
              <p className="text-[11px] text-slate-500">
                Tek çekim · {formatPriceTL(payableTotal)} (KDV Dahil)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#161433]">
            <span className="px-2.5 py-1 rounded-md bg-[#f8f7ff] border border-[#d3d0ff] text-[#4c45b3]">
              Paycell
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#f8f7ff] border border-[#e2e0ff] text-slate-600">
              3D Secure
            </span>
          </div>
        </div>

        {/* Configuration Notice (only when server secrets are missing) */}
        {config && !config.configured && (
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-semibold">Paycell üye işyeri API bilgileri bekleniyor</p>
              <p>
                Kart ile canlı tahsilatın aktif olması için sunucu ortam ayarlarına Paycell
                bilgilerinizi (<span className="font-mono">PAYCELL_MERCHANT_CODE</span>,{' '}
                <span className="font-mono">PAYCELL_TERMINAL_CODE</span>,{' '}
                <span className="font-mono">PAYCELL_SECURE_CODE</span>,{' '}
                <span className="font-mono">PAYCELL_APPLICATION_NAME</span>,{' '}
                <span className="font-mono">PAYCELL_APPLICATION_PASSWORD</span>) eklemeniz
                yeterlidir. Şu an sipariş talebinizi havale/EFT veya ofiste ödeme ile hemen
                tamamlayabilirsiniz.
              </p>
            </div>
          </div>
        )}

        {/* Card Form Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label
              htmlFor="paycell-card-holder"
              className="block text-xs font-semibold text-[#161433] mb-1.5"
            >
              Kart Üzerindeki Ad Soyad
            </label>
            <input
              id="paycell-card-holder"
              type="text"
              autoComplete="cc-name"
              disabled={disabled}
              value={card.cardHolderName}
              onChange={(e) => onChange({ cardHolderName: e.target.value })}
              placeholder="Örn. ABDURRAHMAN ŞİMŞEK"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg uppercase placeholder:normal-case disabled:bg-slate-50"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="paycell-card-number"
              className="block text-xs font-semibold text-[#161433] mb-1.5"
            >
              Kart Numarası
            </label>
            <div className="relative">
              <CreditCard
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="paycell-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                disabled={disabled}
                value={card.cardNumber}
                onChange={(e) =>
                  onChange({ cardNumber: formatCardNumberInput(e.target.value) })
                }
                placeholder="0000 0000 0000 0000"
                className="w-full pl-10 pr-24 py-2.5 min-h-[44px] text-sm font-mono tabular-nums tracking-wider text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg disabled:bg-slate-50"
              />
              {brand && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold tracking-wide text-[#4c45b3]">
                  {brand}
                </span>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="paycell-card-expiry"
              className="block text-xs font-semibold text-[#161433] mb-1.5"
            >
              Son Kullanma Tarihi (AA/YY)
            </label>
            <input
              id="paycell-card-expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              disabled={disabled}
              value={card.expiry}
              onChange={(e) => onChange({ expiry: formatExpiryInput(e.target.value) })}
              placeholder="AA/YY"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="paycell-card-cvv"
              className="block text-xs font-semibold text-[#161433] mb-1.5"
            >
              Güvenlik Kodu (CVV)
            </label>
            <input
              id="paycell-card-cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              disabled={disabled}
              value={card.cvv}
              onChange={(e) =>
                onChange({ cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })
              }
              placeholder="•••"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums text-[#161433] bg-white border border-[#c4c1ff] focus:border-[#564fcc] focus:outline-none rounded-lg disabled:bg-slate-50"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e0ff] text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#564fcc] shrink-0" aria-hidden="true" />
            <span>
              Kart bilgileriniz sunucularımızda saklanmaz; Paycell 3D Secure ile şifreli olarak
              bankanıza iletilir.
            </span>
          </span>
          {config?.configured && (
            <span className="font-semibold text-emerald-700">
              {config.env === 'production' ? 'Paycell Canlı Ortam' : 'Paycell Test Ortamı'}
            </span>
          )}
        </div>
      </div>

      {/* Paycell 3D Secure Verification Modal (uses sandboxed iframe, never raw HTML injection) */}
      {challenge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="paycell-3ds-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0a19]/65 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden shadow-xl">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#e2e0ff] bg-[#f8f7ff]">
              <div>
                <h3
                  id="paycell-3ds-title"
                  className="font-display text-base font-bold text-[#161433]"
                >
                  Paycell 3D Secure Doğrulaması
                </h3>
                <p className="text-xs text-slate-600 font-mono tabular-nums">
                  {challenge.cardBrand} {challenge.maskedCard} ·{' '}
                  {formatPriceTL(challenge.amountTL)}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseChallenge}
                aria-label="3D Secure ekranını kapat"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#161433]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {challenge.htmlContent ? (
                <iframe
                  title="Paycell 3D Secure Banka Doğrulama"
                  srcDoc={challenge.htmlContent}
                  sandbox="allow-forms allow-scripts allow-same-origin"
                  className="w-full h-[380px] rounded-xl border border-[#e2e0ff] bg-white"
                />
              ) : challenge.redirectUrl ? (
                <div className="space-y-3 text-center py-6">
                  <p className="text-sm text-slate-700">
                    3D Secure SMS doğrulamasını tamamlamak için bankanızın güvenli doğrulama
                    sayfasına devam edin.
                  </p>
                  <a
                    href={challenge.redirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Banka Doğrulama Sayfasını Aç</span>
                  </a>
                  <div>
                    <button
                      type="button"
                      disabled={completing}
                      onClick={() => onCompleteChallenge(challenge.referenceNumber)}
                      className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-lg border border-[#d3d0ff] text-xs font-semibold text-[#4c45b3] hover:bg-[#f0efff] disabled:opacity-60"
                    >
                      {completing ? 'Doğrulanıyor...' : 'Doğrulamayı Tamamladım, Ödemeyi Onayla'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 space-y-3">
                  <p className="text-sm text-slate-700">
                    3D Secure oturumu başlatıldı. Referans:{' '}
                    <span className="font-mono font-semibold text-[#161433]">
                      {challenge.referenceNumber}
                    </span>
                  </p>
                  <button
                    type="button"
                    disabled={completing}
                    onClick={() => onCompleteChallenge(challenge.referenceNumber)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {completing ? 'Onaylanıyor...' : '3D Doğrulamayı Kontrol Et'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
