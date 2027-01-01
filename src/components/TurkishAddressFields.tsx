import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import {
  fetchDistrictStreets,
  fetchProvinceMeta,
  fetchProvinces,
  normalizeTurkish,
  type TrAddressOption,
  type TrDistrictStreets,
  type TrProvinceMeta,
} from '../utils/trAddressData';

export interface AddressFieldsValue {
  city: string;
  district: string;
  neighborhood: string;
  street: string;
  doorNo: string;
  detail: string;
}

interface TurkishAddressFieldsProps {
  idPrefix: string;
  value: AddressFieldsValue;
  onChange: (next: AddressFieldsValue) => void;
  disabled?: boolean;
}

interface SearchableComboProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  searchPlaceholder: string;
  options: string[];
  disabled?: boolean;
  loading?: boolean;
  emptyMessage: string;
  allowCustomValue?: boolean;
  onSelect: (nextValue: string) => void;
}

const MAX_RENDERED_OPTIONS = 120;

function SearchableCombo({
  id,
  label,
  value,
  placeholder,
  searchPlaceholder,
  options,
  disabled = false,
  loading = false,
  emptyMessage,
  allowCustomValue = false,
  onSelect,
}: SearchableComboProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const trimmed = normalizeTurkish(query);
    if (!trimmed) return options;
    return options.filter((item) => normalizeTurkish(item).includes(trimmed));
  }, [options, query]);

  const visibleOptions = filtered.slice(0, MAX_RENDERED_OPTIONS);
  const hasMore = filtered.length > MAX_RENDERED_OPTIONS;
  const trimmedQuery = query.trim();
  const hasExactMatch = useMemo(() => {
    if (!trimmedQuery) return false;
    const norm = normalizeTurkish(trimmedQuery);
    return options.some((item) => normalizeTurkish(item) === norm);
  }, [options, trimmedQuery]);

  const isTriggerDisabled = disabled || loading;

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="block text-xs font-semibold text-[#161433] mb-1.5">
        {label}
      </label>

      <button
        id={id}
        type="button"
        disabled={isTriggerDisabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg flex items-center justify-between gap-2 text-left transition-colors focus:outline-none ${
          disabled
            ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
            : loading
              ? 'bg-[#f8f7ff] text-slate-500 border-[#d3d0ff] cursor-wait'
              : open
                ? 'bg-white text-[#161433] border-[#564fcc] ring-2 ring-[#6c63ff]/20'
                : 'bg-white text-[#161433] border-[#c4c1ff] hover:border-[#564fcc]'
        }`}
      >
        <span className={`truncate ${value ? '' : 'text-slate-400'}`}>
          {loading ? 'Yükleniyor...' : value || placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {loading ? (
            <Loader2 className="w-4 h-4 text-[#564fcc] animate-spin" aria-hidden="true" />
          ) : (
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180 text-[#564fcc]' : ''}`}
              aria-hidden="true"
            />
          )}
        </span>
      </button>

      {open && !isTriggerDisabled && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute z-40 left-0 right-0 mt-1.5 bg-white border border-[#c4c1ff] rounded-xl shadow-lg shadow-[#161433]/10 overflow-hidden"
        >
          <div className="p-2 border-b border-[#e2e0ff] bg-[#f8f7ff] flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#564fcc] shrink-0" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full text-xs text-[#161433] bg-transparent focus:outline-none placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Aramayı temizle"
                className="text-slate-400 hover:text-[#161433]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            {visibleOptions.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-slate-500">{emptyMessage}</div>
            ) : (
              visibleOptions.map((option) => {
                const selected = option === value;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onSelect(option);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-colors ${
                      selected
                        ? 'bg-[#f0efff] text-[#4c45b3] font-semibold'
                        : 'text-[#161433] hover:bg-[#f8f7ff]'
                    }`}
                  >
                    <span className="truncate">{option}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#564fcc] shrink-0" />}
                  </button>
                );
              })
            )}

            {hasMore && (
              <p className="px-3 py-1.5 text-[11px] text-slate-500 border-t border-[#f0efff]">
                {filtered.length} sonuçtan ilk {MAX_RENDERED_OPTIONS} tanesi gösteriliyor. Daraltmak
                için yazmaya devam edin.
              </p>
            )}

            {allowCustomValue && trimmedQuery && !hasExactMatch && (
              <button
                type="button"
                onClick={() => {
                  onSelect(trimmedQuery);
                  setOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-[#564fcc] hover:bg-[#f0efff] border-t border-[#e2e0ff]"
              >
                “{trimmedQuery}” olarak kullan
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TurkishAddressFields({
  idPrefix,
  value,
  onChange,
  disabled = false,
}: TurkishAddressFieldsProps) {
  const [provinces, setProvinces] = useState<TrAddressOption[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);

  const [provinceMeta, setProvinceMeta] = useState<TrProvinceMeta | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

  const [districtStreets, setDistrictStreets] = useState<TrDistrictStreets | null>(null);
  const [loadingStreets, setLoadingStreets] = useState(false);

  // Load 81 provinces once when editable
  useEffect(() => {
    if (disabled) return;
    let active = true;
    setLoadingProvinces(true);
    fetchProvinces()
      .then((list) => {
        if (active) setProvinces(list);
      })
      .catch(() => {
        if (active) setProvinces([]);
      })
      .finally(() => {
        if (active) setLoadingProvinces(false);
      });
    return () => {
      active = false;
    };
  }, [disabled]);

  const selectedProvince = useMemo(() => {
    if (!value.city || provinces.length === 0) return null;
    const norm = normalizeTurkish(value.city);
    return provinces.find((item) => normalizeTurkish(item.name) === norm) ?? null;
  }, [provinces, value.city]);

  // Load districts + neighborhoods when selected province changes
  useEffect(() => {
    if (disabled || !selectedProvince) {
      setProvinceMeta(null);
      return;
    }
    let active = true;
    setLoadingMeta(true);
    fetchProvinceMeta(selectedProvince.id)
      .then((meta) => {
        if (active) setProvinceMeta(meta);
      })
      .catch(() => {
        if (active) setProvinceMeta(null);
      })
      .finally(() => {
        if (active) setLoadingMeta(false);
      });
    return () => {
      active = false;
    };
  }, [disabled, selectedProvince]);

  const districts = useMemo(() => provinceMeta?.ilceler ?? [], [provinceMeta]);

  const selectedDistrict = useMemo(() => {
    if (!value.district || districts.length === 0) return null;
    const norm = normalizeTurkish(value.district);
    return districts.find((item) => normalizeTurkish(item.name) === norm) ?? null;
  }, [districts, value.district]);

  const neighborhoods = useMemo(() => {
    if (!provinceMeta || !selectedDistrict) return [];
    return provinceMeta.mahalleler[String(selectedDistrict.id)] ?? [];
  }, [provinceMeta, selectedDistrict]);

  const selectedNeighborhood = useMemo(() => {
    if (!value.neighborhood || neighborhoods.length === 0) return null;
    const norm = normalizeTurkish(value.neighborhood);
    return neighborhoods.find((item) => normalizeTurkish(item.name) === norm) ?? null;
  }, [neighborhoods, value.neighborhood]);

  // Load streets for selected district on demand
  useEffect(() => {
    if (disabled || !selectedProvince || !selectedDistrict) {
      setDistrictStreets(null);
      return;
    }
    let active = true;
    setLoadingStreets(true);
    fetchDistrictStreets(selectedProvince.id, selectedDistrict.id)
      .then((map) => {
        if (active) setDistrictStreets(map);
      })
      .catch(() => {
        if (active) setDistrictStreets(null);
      })
      .finally(() => {
        if (active) setLoadingStreets(false);
      });
    return () => {
      active = false;
    };
  }, [disabled, selectedProvince, selectedDistrict]);

  const streets = useMemo(() => {
    if (!districtStreets || !selectedNeighborhood) return [];
    return districtStreets[String(selectedNeighborhood.id)] ?? [];
  }, [districtStreets, selectedNeighborhood]);

  const provinceNames = useMemo(() => provinces.map((p) => p.name), [provinces]);
  const districtNames = useMemo(() => districts.map((d) => d.name), [districts]);
  const neighborhoodNames = useMemo(() => neighborhoods.map((m) => m.name), [neighborhoods]);

  const inputClass = disabled
    ? 'bg-[#f8f7ff] text-slate-500 border-[#e2e0ff] cursor-not-allowed'
    : 'bg-white text-[#161433] border-[#c4c1ff] focus:border-[#564fcc]';

  return (
    <div className="pt-3 border-t border-[#e2e0ff]/80 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <SearchableCombo
        id={`${idPrefix}-city`}
        label="İl"
        value={value.city}
        placeholder="İl seçin"
        searchPlaceholder="İl ara (81 il)..."
        options={provinceNames}
        disabled={disabled}
        loading={!disabled && loadingProvinces && provinceNames.length === 0}
        emptyMessage="İl bulunamadı."
        onSelect={(nextCity) =>
          onChange({
            ...value,
            city: nextCity,
            district: '',
            neighborhood: '',
            street: '',
          })
        }
      />

      <SearchableCombo
        id={`${idPrefix}-district`}
        label="İlçe"
        value={value.district}
        placeholder={selectedProvince ? 'İlçe seçin' : 'Önce il seçin'}
        searchPlaceholder="İlçe ara..."
        options={districtNames}
        disabled={disabled || !selectedProvince}
        loading={!disabled && loadingMeta}
        emptyMessage="İlçe bulunamadı."
        onSelect={(nextDistrict) =>
          onChange({
            ...value,
            district: nextDistrict,
            neighborhood: '',
            street: '',
          })
        }
      />

      <SearchableCombo
        id={`${idPrefix}-neighborhood`}
        label="Mahalle"
        value={value.neighborhood}
        placeholder={selectedDistrict ? 'Mahalle seçin' : 'Önce ilçe seçin'}
        searchPlaceholder="Mahalle ara..."
        options={neighborhoodNames}
        disabled={disabled || !selectedDistrict}
        loading={!disabled && loadingMeta}
        emptyMessage="Mahalle bulunamadı."
        onSelect={(nextNeighborhood) =>
          onChange({
            ...value,
            neighborhood: nextNeighborhood,
            street: '',
          })
        }
      />

      <SearchableCombo
        id={`${idPrefix}-street`}
        label="Sokak / Cadde"
        value={value.street}
        placeholder={selectedNeighborhood ? 'Sokak veya cadde seçin' : 'Önce mahalle seçin'}
        searchPlaceholder="Sokak / cadde ara veya yazın..."
        options={streets}
        disabled={disabled || !selectedNeighborhood}
        loading={!disabled && loadingStreets}
        emptyMessage="Bu mahallede eşleşen sokak bulunamadı."
        allowCustomValue
        onSelect={(nextStreet) =>
          onChange({
            ...value,
            street: nextStreet,
          })
        }
      />

      <div>
        <label
          htmlFor={`${idPrefix}-door`}
          className="block text-xs font-semibold text-[#161433] mb-1.5"
        >
          Kapı Numarası
        </label>
        <input
          id={`${idPrefix}-door`}
          type="text"
          disabled={disabled}
          value={value.doorNo}
          onChange={(e) => onChange({ ...value, doorNo: e.target.value })}
          placeholder="Örn. 14/A"
          className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${inputClass}`}
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-detail`}
          className="block text-xs font-semibold text-[#161433] mb-1.5"
        >
          Daire / Kat / Tarif (Opsiyonel)
        </label>
        <input
          id={`${idPrefix}-detail`}
          type="text"
          disabled={disabled}
          value={value.detail}
          onChange={(e) => onChange({ ...value, detail: e.target.value })}
          placeholder="Örn. Kat: 3, Daire: 12"
          className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm border rounded-lg focus:outline-none ${inputClass}`}
        />
      </div>
    </div>
  );
}
