import { useEffect } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { ServiceItem } from '../data/tallsoftData';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onApply: (packageName: string) => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onApply,
}: ServiceDetailModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0b0a19]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 sm:pb-5 border-b border-[#e2e0ff]">
          <div>
            <p className="text-xs font-medium text-[#564fcc]">{service.kicker}</p>
            <h3
              id="service-modal-title"
              className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#161433]"
            >
              {service.number} {service.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="inline-flex items-center justify-center w-10 h-10 text-slate-500 hover:text-[#161433] hover:bg-[#f0efff] rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-5 text-sm sm:text-[15px] leading-[1.7] text-slate-600">
          {service.detailDescription}
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#e2e0ff]">
          <div>
            <h4 className="text-sm font-semibold text-[#161433]">Hizmet Kapsamı</h4>
            <ul className="mt-3 space-y-2.5">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#161433]">Başvuru İçin Gerekenler</h4>
            <ul className="mt-3 space-y-2.5">
              {service.requirements.map((req) => (
                <li key={req} className="text-sm text-slate-700 flex items-start gap-2">
                  <span className="font-mono text-xs text-[#564fcc] mt-0.5" aria-hidden="true">
                    —
                  </span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 pt-4 border-t border-[#e2e0ff]">
              <p className="text-xs font-semibold text-[#161433]">Teslimat ve Kurulum</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{service.deliveryNote}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 sm:mt-7 pt-5 border-t border-[#e2e0ff] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#201e4c] hover:text-[#161433] border border-[#c4c1ff] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap"
          >
            Kapat
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApply(service.defaultPackageName);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Başvuru Formuna Aktar</span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
