import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Phone, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/tallsoftData';

export type PortalType = 'efatura' | 'erp' | 'mali-musavir';

interface PortalLoginModalProps {
  isOpen: boolean;
  portalType?: PortalType;
  onSelectPortalType?: (type: PortalType) => void;
  onClose: () => void;
}

const PORTAL_CONFIG: Record<
  PortalType,
  {
    tabLabel: string;
    kicker: string;
    title: string;
    idLabel: string;
    idPlaceholder: string;
    idError: string;
    successMessage: string;
  }
> = {
  efatura: {
    tabLabel: 'e-Fatura',
    kicker: 'TALLSOFT · GİB Uyumlu Panel',
    title: 'e-Fatura Portalına Giriş',
    idLabel: 'VKN / TCKN veya Kullanıcı Adı',
    idPlaceholder: 'Örn. 1234567890',
    idError: 'Lütfen geçerli bir VKN / TCKN veya kullanıcı adı girin.',
    successMessage:
      'e-Fatura / e-Arşiv portal doğrulama talebiniz alındı. Kurumsal hesap aktivasyonunuz veya şifre sıfırlama işlemleri için destek hattımızdan anında yardım alabilirsiniz.',
  },
  erp: {
    tabLabel: 'Erp Giriş',
    kicker: 'TALLSOFT · Kurumsal ERP Paneli',
    title: 'Erp Giriş',
    idLabel: 'Firma Kodu veya Kullanıcı Adı',
    idPlaceholder: 'Örn. TALL-001 veya kullanici@firma.com',
    idError: 'Lütfen geçerli bir firma kodu veya kullanıcı adı girin.',
    successMessage:
      'ERP panel doğrulama talebiniz alındı. Kurumsal ERP hesap yetkilendirme veya şifre sıfırlama işlemleri için destek hattımızdan anında yardım alabilirsiniz.',
  },
  'mali-musavir': {
    tabLabel: 'Mali Müşavir Giriş',
    kicker: 'TALLSOFT · SMMM & Müşavir Portalı',
    title: 'Mali Müşavir Giriş',
    idLabel: 'VKN / TCKN veya SMMM Kullanıcı Adı',
    idPlaceholder: 'Örn. 1234567890',
    idError: 'Lütfen geçerli bir VKN / TCKN veya SMMM kullanıcı adı girin.',
    successMessage:
      'Mali Müşavir portal doğrulama talebiniz alındı. Mükellef yetkilendirme veya şifre sıfırlama işlemleri için destek hattımızdan anında yardım alabilirsiniz.',
  },
};

export function PortalLoginModal({
  isOpen,
  portalType = 'efatura',
  onSelectPortalType,
  onClose,
}: PortalLoginModalProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activeConfig = PORTAL_CONFIG[portalType];

  useEffect(() => {
    setError(null);
    setStatusMessage(null);
  }, [portalType, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);

    const cleanedId = identifier.trim();
    if (cleanedId.length < 4) {
      setError(activeConfig.idError);
      return;
    }
    if (password.trim().length < 4) {
      setError('Lütfen portal şifrenizi girin.');
      return;
    }

    setError(null);
    setStatusMessage(activeConfig.successMessage);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0b0a19]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e2e0ff]">
          <div>
            <p className="text-xs font-medium text-[#564fcc]">{activeConfig.kicker}</p>
            <h3 id="portal-modal-title" className="mt-1 font-display text-lg sm:text-xl font-bold text-[#161433]">
              {activeConfig.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex items-center justify-center w-10 h-10 text-slate-500 hover:text-[#161433] hover:bg-[#f0efff] rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {onSelectPortalType && (
          <div
            role="tablist"
            aria-label="Portal seçimi"
            className="mt-4 grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#f0efff] border border-[#d3d0ff]"
          >
            <a
              href="https://fatura.tallsoft.com.tr/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors leading-tight text-center bg-[#201e4c] text-white shadow-xs hover:bg-[#161433] flex items-center justify-center"
            >
              {PORTAL_CONFIG.efatura.tabLabel}
            </a>
            <a
              href="https://musavir.tallsoft.com.tr/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors leading-tight text-center text-[#2b2866] hover:bg-white/70 flex items-center justify-center"
            >
              Mali Müşavir Giriş
            </a>
            <a
              href="https://erp.tallsoft.com.tr/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors leading-tight text-center text-[#2b2866] hover:bg-white/70 flex items-center justify-center"
            >
              Erp Giriş
            </a>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="portal-id"
              className="block text-sm font-medium text-[#161433] mb-1.5"
            >
              {activeConfig.idLabel}
            </label>
            <input
              id="portal-id"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (error) setError(null);
              }}
              placeholder={activeConfig.idPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#161433] bg-white border border-[#c4c1ff] rounded-lg focus:border-[#6c63ff] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="block text-sm font-medium text-[#161433] mb-1.5"
            >
              Parola
            </label>
            <div className="relative">
              <input
                id="portal-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm text-[#161433] bg-white border border-[#c4c1ff] rounded-lg focus:border-[#6c63ff] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
                className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 text-slate-500 hover:text-[#161433] rounded-md"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          {statusMessage && (
            <p className="flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{statusMessage}</span>
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
          >
            <Lock className="w-4 h-4 text-[#c4c1ff] shrink-0" aria-hidden="true" />
            <span>Güvenli Giriş Yap</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#e2e0ff] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Şifre veya erişim desteği:</span>
          <a
            href={COMPANY_INFO.phoneHref}
            className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium text-[#161433] hover:text-[#564fcc] transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
            <span>{COMPANY_INFO.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
